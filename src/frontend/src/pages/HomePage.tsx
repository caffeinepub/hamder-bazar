import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Search } from "lucide-react";
import { useState } from "react";
import { Category, type ProductListing } from "../backend.d";
import AdBanner from "../components/AdBanner";
import ProductCard from "../components/ProductCard";
import {
  useGetAllActiveProducts,
  useGetProductsByCategory,
  useSearchProducts,
} from "../hooks/useQueries";

const CATEGORIES: { label: string; value: Category | "all" }[] = [
  { label: "All", value: "all" },
  { label: "Mobile", value: Category.mobile },
  { label: "Bike", value: Category.bike },
  { label: "Clothes", value: Category.clothes },
  { label: "Electronics", value: Category.electronics },
  { label: "Furniture", value: Category.furniture },
];

const SKELETON_KEYS = ["sk-1", "sk-2", "sk-3", "sk-4", "sk-5", "sk-6"];

function useProducts(category: Category | "all", searchQuery: string) {
  const allProducts = useGetAllActiveProducts();
  const byCategory = useGetProductsByCategory(
    category !== "all" ? category : null,
  );
  const searchResults = useSearchProducts(searchQuery);

  if (searchQuery.trim()) {
    return { data: searchResults.data, isLoading: searchResults.isLoading };
  }
  if (category !== "all") {
    return { data: byCategory.data, isLoading: byCategory.isLoading };
  }
  return { data: allProducts.data, isLoading: allProducts.isLoading };
}

export default function HomePage() {
  const [activeCategory, setActiveCategory] = useState<Category | "all">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");

  const handleSearch = (val: string) => {
    setSearchQuery(val);
    clearTimeout((window as any).__searchTimer);
    (window as any).__searchTimer = setTimeout(
      () => setDebouncedQuery(val),
      400,
    );
  };

  const { data: products, isLoading } = useProducts(
    activeCategory,
    debouncedQuery,
  );

  return (
    <div className="max-w-2xl mx-auto">
      {/* Search Bar */}
      <div className="bg-primary px-4 pb-4 pt-2">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search products..."
            value={searchQuery}
            onChange={(e) => handleSearch(e.target.value)}
            data-ocid="home.search_input"
            className="pl-9 h-10 bg-white border-0 shadow-sm"
          />
        </div>
      </div>

      {/* Category Pills */}
      <div className="bg-white border-b border-border sticky top-[60px] z-40 px-4 py-2 overflow-x-auto">
        <div className="flex gap-2 min-w-max">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.value}
              type="button"
              onClick={() => setActiveCategory(cat.value)}
              data-ocid="home.tab"
              className={[
                "px-3.5 py-1.5 rounded-full text-sm font-medium transition-colors whitespace-nowrap",
                activeCategory === cat.value
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground hover:bg-accent",
              ].join(" ")}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      <div className="px-4 py-4 space-y-4">
        {/* Ad Banner */}
        <AdBanner />

        {/* Products Grid */}
        <div data-ocid="home.list">
          {isLoading ? (
            <div className="grid grid-cols-2 gap-3">
              {SKELETON_KEYS.map((k) => (
                <div key={k} className="rounded-lg overflow-hidden">
                  <Skeleton className="aspect-square w-full" />
                  <div className="p-2.5 space-y-1.5">
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-4 w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          ) : products && products.length > 0 ? (
            <div className="grid grid-cols-2 gap-3">
              {(products as ProductListing[]).map((product, idx) => (
                <ProductCard
                  key={product.id.toString()}
                  product={product}
                  index={idx + 1}
                />
              ))}
            </div>
          ) : (
            <div data-ocid="home.empty_state" className="text-center py-16">
              <p className="text-muted-foreground text-sm">
                {debouncedQuery
                  ? `No results for "${debouncedQuery}"`
                  : "No products yet. Be the first to sell!"}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
