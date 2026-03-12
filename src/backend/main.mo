import Map "mo:core/Map";
import Nat "mo:core/Nat";
import Int "mo:core/Int";
import List "mo:core/List";
import Time "mo:core/Time";
import Text "mo:core/Text";
import Array "mo:core/Array";
import Order "mo:core/Order";
import Filter "mo:core/Iter";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import Storage "blob-storage/Storage";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";
import MixinStorage "blob-storage/Mixin";

actor {
  // Persistent data types
  type Category = {
    #mobile;
    #bike;
    #clothes;
    #electronics;
    #furniture;
  };

  type ProductStatus = {
    #active;
    #pending;
    #rejected;
  };

  type ProductListing = {
    id : Nat;
    title : Text;
    description : Text;
    price : Nat;
    category : Category;
    sellerPhone : Text;
    sellerLocation : Text;
    image : Storage.ExternalBlob;
    timestamp : Int;
    seller : Principal;
    status : ProductStatus;
  };

  type UserProfile = {
    displayName : Text;
    phoneNumber : Text;
    location : Text;
  };

  // Global state
  var nextProductId = 0;

  let products = Map.empty<Nat, ProductListing>();
  let userProfiles = Map.empty<Principal, UserProfile>();

  // Authorization & Storage
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);
  include MixinStorage();

  module ProductListing {
    public func compareByTimestamp(a : ProductListing, b : ProductListing) : Order.Order {
      Int.compare(a.timestamp, b.timestamp);
    };
  };

  // Profile management
  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access profiles");
    };
    userProfiles.get(caller);
  };

  // Product CRUD
  public shared ({ caller }) func createProduct(
    title : Text,
    description : Text,
    price : Nat,
    category : Category,
    sellerPhone : Text,
    sellerLocation : Text,
    image : Storage.ExternalBlob,
  ) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create products");
    };
    let product : ProductListing = {
      id = nextProductId;
      title;
      description;
      price;
      category;
      sellerPhone;
      sellerLocation;
      image;
      timestamp = Time.now();
      seller = caller;
      status = #pending;
    };
    products.add(nextProductId, product);
    nextProductId += 1;
    nextProductId - 1;
  };

  public query ({ caller }) func getProduct(id : Nat) : async ?ProductListing {
    let product = loadProduct(id);
    // Non-admins can only see active products or their own products
    if (product.status != #active and product.seller != caller and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Product not accessible");
    };
    products.get(id);
  };

  public query ({ caller }) func getAllActiveProducts() : async [ProductListing] {
    products.values().filter(func(p) { p.status == #active }).toArray();
  };

  public query ({ caller }) func getProductsByCategory(category : Category) : async [ProductListing] {
    let isAdmin = AccessControl.isAdmin(accessControlState, caller);
    products.values().filter(
      func(p) {
        p.category == category and (isAdmin or p.status == #active)
      }
    ).toArray();
  };

  public query ({ caller }) func getProductsBySeller(seller : Principal) : async [ProductListing] {
    let isAdmin = AccessControl.isAdmin(accessControlState, caller);
    let isSelf = caller == seller;
    products.values().filter(
      func(p) {
        p.seller == seller and (isAdmin or isSelf or p.status == #active)
      }
    ).toArray();
  };

  public query ({ caller }) func searchProducts(keyword : Text) : async [ProductListing] {
    let isAdmin = AccessControl.isAdmin(accessControlState, caller);
    products.values().filter(
      func(p) {
        let matchesKeyword = p.title.toLower().contains(#text(keyword.toLower()));
        matchesKeyword and (isAdmin or p.status == #active)
      }
    ).toArray();
  };

  // Admin functions
  public query ({ caller }) func getAllProducts() : async [ProductListing] {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can view all products");
    };
    products.values().toArray();
  };

  public shared ({ caller }) func approveProduct(id : Nat) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can approve products");
    };
    let product = loadProduct(id);
    let updatedProduct = {
      id = product.id;
      title = product.title;
      description = product.description;
      price = product.price;
      category = product.category;
      sellerPhone = product.sellerPhone;
      sellerLocation = product.sellerLocation;
      image = product.image;
      timestamp = product.timestamp;
      seller = product.seller;
      status = #active;
    };
    products.add(id, updatedProduct);
  };

  public shared ({ caller }) func rejectProduct(id : Nat) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can reject products");
    };
    let product = loadProduct(id);
    let updatedProduct = {
      id = product.id;
      title = product.title;
      description = product.description;
      price = product.price;
      category = product.category;
      sellerPhone = product.sellerPhone;
      sellerLocation = product.sellerLocation;
      image = product.image;
      timestamp = product.timestamp;
      seller = product.seller;
      status = #rejected;
    };
    products.add(id, updatedProduct);
  };

  public shared ({ caller }) func deleteProduct(id : Nat) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can delete products");
    };
    products.remove(id);
  };

  // Helper
  func loadProduct(id : Nat) : ProductListing {
    switch (products.get(id)) {
      case (?product) { product };
      case (null) { Runtime.trap("Product not found") };
    };
  };
};
