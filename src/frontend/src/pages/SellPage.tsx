import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useNavigate } from "@tanstack/react-router";
import { Link } from "@tanstack/react-router";
import { Camera, CheckCircle, Loader2 } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { ExternalBlob } from "../backend";
import { Category } from "../backend.d";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useCreateProduct } from "../hooks/useQueries";

export default function SellPage() {
  const { identity } = useInternetIdentity();
  const navigate = useNavigate();
  const { mutateAsync: createProduct, isPending } = useCreateProduct();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [success, setSuccess] = useState(false);

  const [form, setForm] = useState({
    title: "",
    price: "",
    description: "",
    category: "" as Category | "",
    location: "",
    phone: "",
  });
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);

  if (!identity) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <p className="text-muted-foreground mb-4">
          Please log in to sell products.
        </p>
        <Link to="/login">
          <Button>Login</Button>
        </Link>
      </div>
    );
  }

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    const reader = new FileReader();
    reader.onloadend = () => setImagePreview(reader.result as string);
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title || !form.price || !form.category || !imageFile) {
      toast.error("Please fill in all required fields and add a photo.");
      return;
    }

    try {
      const bytes = new Uint8Array(await imageFile.arrayBuffer());
      const blob = ExternalBlob.fromBytes(bytes).withUploadProgress((pct) =>
        setUploadProgress(pct),
      );

      await createProduct({
        title: form.title,
        description: form.description,
        price: BigInt(Math.round(Number.parseFloat(form.price))),
        category: form.category as Category,
        sellerPhone: form.phone,
        sellerLocation: form.location,
        image: blob,
      });

      setSuccess(true);
      toast.success("Product listed successfully!");
    } catch {
      toast.error("Failed to list product. Please try again.");
    }
  };

  if (success) {
    return (
      <div
        className="max-w-2xl mx-auto px-4 py-16 text-center"
        data-ocid="sell.success_state"
      >
        <CheckCircle className="w-16 h-16 text-primary mx-auto mb-4" />
        <h2 className="font-display text-2xl font-bold mb-2">
          Listed Successfully!
        </h2>
        <p className="text-muted-foreground mb-6">
          Your product has been submitted for review.
        </p>
        <div className="flex gap-3 justify-center">
          <Button
            onClick={() => {
              setSuccess(false);
              setForm({
                title: "",
                price: "",
                description: "",
                category: "",
                location: "",
                phone: "",
              });
              setImageFile(null);
              setImagePreview(null);
            }}
          >
            List Another
          </Button>
          <Button variant="outline" onClick={() => navigate({ to: "/" })}>
            Go Home
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-4">
      <h1 className="font-display text-xl font-bold mb-4">Sell a Product</h1>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Image Upload */}
        <div>
          <Label className="text-sm font-medium mb-1.5 block">
            Product Photo *
          </Label>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            data-ocid="sell.upload_button"
            className="w-full aspect-video rounded-xl border-2 border-dashed border-border bg-muted flex flex-col items-center justify-center gap-2 hover:border-primary transition-colors"
          >
            {imagePreview ? (
              <img
                src={imagePreview}
                alt="Preview"
                className="w-full h-full object-cover rounded-xl"
              />
            ) : (
              <>
                <Camera className="w-8 h-8 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">
                  Tap to add photo
                </span>
              </>
            )}
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleImageChange}
            className="hidden"
          />
          {isPending && uploadProgress > 0 && uploadProgress < 100 && (
            <div className="mt-2">
              <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                <div
                  className="h-full bg-primary transition-all"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Uploading... {uploadProgress}%
              </p>
            </div>
          )}
        </div>

        {/* Title */}
        <div>
          <Label htmlFor="title" className="text-sm font-medium">
            Product Name *
          </Label>
          <Input
            id="title"
            value={form.title}
            onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
            placeholder="e.g. Samsung Galaxy A54"
            data-ocid="sell.input"
            className="mt-1 h-11"
            required
          />
        </div>

        {/* Price */}
        <div>
          <Label htmlFor="price" className="text-sm font-medium">
            Price (৳) *
          </Label>
          <Input
            id="price"
            type="number"
            value={form.price}
            onChange={(e) => setForm((p) => ({ ...p, price: e.target.value }))}
            placeholder="e.g. 25000"
            data-ocid="sell.input"
            className="mt-1 h-11"
            required
          />
        </div>

        {/* Category */}
        <div>
          <Label className="text-sm font-medium">Category *</Label>
          <Select
            value={form.category}
            onValueChange={(val) =>
              setForm((p) => ({ ...p, category: val as Category }))
            }
          >
            <SelectTrigger className="mt-1 h-11" data-ocid="sell.select">
              <SelectValue placeholder="Select category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={Category.mobile}>Mobile</SelectItem>
              <SelectItem value={Category.bike}>Bike</SelectItem>
              <SelectItem value={Category.clothes}>Clothes</SelectItem>
              <SelectItem value={Category.electronics}>Electronics</SelectItem>
              <SelectItem value={Category.furniture}>Furniture</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Description */}
        <div>
          <Label htmlFor="description" className="text-sm font-medium">
            Description
          </Label>
          <Textarea
            id="description"
            value={form.description}
            onChange={(e) =>
              setForm((p) => ({ ...p, description: e.target.value }))
            }
            placeholder="Describe your product condition, age, features..."
            data-ocid="sell.textarea"
            className="mt-1 min-h-[100px]"
          />
        </div>

        {/* Location */}
        <div>
          <Label htmlFor="location" className="text-sm font-medium">
            Location
          </Label>
          <Input
            id="location"
            value={form.location}
            onChange={(e) =>
              setForm((p) => ({ ...p, location: e.target.value }))
            }
            placeholder="e.g. Dhaka, Mirpur"
            data-ocid="sell.input"
            className="mt-1 h-11"
          />
        </div>

        {/* Phone */}
        <div>
          <Label htmlFor="phone" className="text-sm font-medium">
            Phone Number
          </Label>
          <Input
            id="phone"
            type="tel"
            value={form.phone}
            onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
            placeholder="e.g. 01XXXXXXXXX"
            data-ocid="sell.input"
            className="mt-1 h-11"
          />
        </div>

        <Button
          type="submit"
          disabled={isPending}
          data-ocid="sell.submit_button"
          className="w-full h-12 font-semibold text-base mt-2"
        >
          {isPending ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin mr-2" /> Listing...
            </>
          ) : (
            "Post Product"
          )}
        </Button>
      </form>
    </div>
  );
}
