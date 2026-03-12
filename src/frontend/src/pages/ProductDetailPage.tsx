import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Link, useParams } from "@tanstack/react-router";
import { ArrowLeft, MapPin, MessageCircle, Phone } from "lucide-react";
import { Category } from "../backend.d";
import AdBanner from "../components/AdBanner";
import { useGetProduct } from "../hooks/useQueries";

const CATEGORY_LABELS: Record<string, string> = {
  [Category.mobile]: "Mobile",
  [Category.bike]: "Bike",
  [Category.clothes]: "Clothes",
  [Category.electronics]: "Electronics",
  [Category.furniture]: "Furniture",
};

export default function ProductDetailPage() {
  const { id } = useParams({ from: "/product/$id" });
  const productId = BigInt(id);
  const { data: product, isLoading } = useGetProduct(productId);

  if (isLoading) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-4 space-y-4">
        <Skeleton
          className="w-full aspect-square rounded-lg"
          data-ocid="product.loading_state"
        />
        <Skeleton className="h-6 w-3/4" />
        <Skeleton className="h-8 w-1/3" />
        <Skeleton className="h-20 w-full" />
      </div>
    );
  }

  if (!product) {
    return (
      <div
        className="max-w-2xl mx-auto px-4 py-16 text-center"
        data-ocid="product.error_state"
      >
        <p className="text-muted-foreground">Product not found.</p>
        <Link to="/">
          <Button variant="outline" className="mt-4">
            Back to Home
          </Button>
        </Link>
      </div>
    );
  }

  const imageUrl = product.image.getDirectURL();
  const whatsappUrl = `https://wa.me/${product.sellerPhone.replace(/[^0-9]/g, "")}`;
  const telUrl = `tel:${product.sellerPhone}`;

  return (
    <div className="max-w-2xl mx-auto">
      {/* Back Button */}
      <div className="px-4 py-3">
        <Link to="/">
          <button
            type="button"
            className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </button>
        </Link>
      </div>

      {/* Product Image */}
      <div className="px-4">
        <div className="aspect-square w-full rounded-xl overflow-hidden bg-muted">
          <img
            src={imageUrl}
            alt={product.title}
            className="w-full h-full object-cover"
          />
        </div>
      </div>

      {/* Product Info */}
      <div className="px-4 py-4 space-y-3">
        <div className="flex items-start justify-between gap-3">
          <h1 className="font-display font-bold text-xl text-foreground leading-tight">
            {product.title}
          </h1>
          <Badge variant="secondary" className="flex-shrink-0 mt-0.5">
            {CATEGORY_LABELS[product.category] ?? product.category}
          </Badge>
        </div>

        <p className="text-2xl font-bold text-primary font-display">
          ৳ {Number(product.price).toLocaleString()}
        </p>

        <div className="flex items-center gap-1.5 text-muted-foreground">
          <MapPin className="w-4 h-4 flex-shrink-0" />
          <span className="text-sm">{product.sellerLocation}</span>
        </div>

        <div className="bg-muted rounded-xl p-4">
          <h3 className="font-semibold text-sm mb-2">Description</h3>
          <p className="text-sm text-foreground leading-relaxed whitespace-pre-line">
            {product.description}
          </p>
        </div>

        {/* Seller Contact Buttons */}
        <div className="grid grid-cols-2 gap-3 pt-2">
          <a href={telUrl}>
            <Button
              className="w-full gap-2 h-12 font-semibold"
              data-ocid="product.button"
            >
              <Phone className="w-4 h-4" />
              Call Seller
            </Button>
          </a>
          <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
            <Button
              variant="outline"
              className="w-full gap-2 h-12 font-semibold border-primary text-primary hover:bg-primary/10"
              data-ocid="product.secondary_button"
            >
              <MessageCircle className="w-4 h-4" />
              Chat Seller
            </Button>
          </a>
        </div>

        <AdBanner className="mt-2" />
      </div>
    </div>
  );
}
