import { Link } from "@tanstack/react-router";
import { MapPin } from "lucide-react";
import type { ProductListing } from "../backend.d";

interface ProductCardProps {
  product: ProductListing;
  index: number;
}

export default function ProductCard({ product, index }: ProductCardProps) {
  const imageUrl = product.image.getDirectURL();

  return (
    <Link
      to="/product/$id"
      params={{ id: product.id.toString() }}
      data-ocid={`home.item.${index}`}
      className="block"
    >
      <div className="bg-card rounded-lg overflow-hidden shadow-card border border-border hover:shadow-md transition-shadow">
        <div className="aspect-square bg-muted overflow-hidden">
          <img
            src={imageUrl}
            alt={product.title}
            className="w-full h-full object-cover"
            loading="lazy"
          />
        </div>
        <div className="p-2.5">
          <p className="font-semibold text-sm text-foreground line-clamp-2 leading-tight mb-1">
            {product.title}
          </p>
          <p className="text-primary font-bold text-base">
            ৳ {Number(product.price).toLocaleString()}
          </p>
          <div className="flex items-center gap-1 mt-1 text-muted-foreground">
            <MapPin className="w-3 h-3 flex-shrink-0" />
            <span className="text-xs truncate">{product.sellerLocation}</span>
          </div>
        </div>
      </div>
    </Link>
  );
}
