import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "@tanstack/react-router";
import { Edit2, Loader2, User } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import type { UserProfile } from "../backend.d";
import ProductCard from "../components/ProductCard";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  useGetCallerUserProfile,
  useGetProductsBySeller,
  useSaveUserProfile,
} from "../hooks/useQueries";

const SKELETON_KEYS = ["sk-a", "sk-b", "sk-c", "sk-d"];

export default function ProfilePage() {
  const { identity } = useInternetIdentity();
  const principal = identity?.getPrincipal().toString() ?? null;
  const { data: profile, isLoading: profileLoading } =
    useGetCallerUserProfile();
  const { data: products, isLoading: productsLoading } =
    useGetProductsBySeller(principal);
  const { mutateAsync: saveProfile, isPending: saving } = useSaveUserProfile();

  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState<UserProfile>({
    displayName: "",
    phoneNumber: "",
    location: "",
  });

  useEffect(() => {
    if (profile) {
      setForm(profile);
    }
  }, [profile]);

  if (!identity) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <p className="text-muted-foreground mb-4">
          Please log in to view your profile.
        </p>
        <Link to="/login">
          <Button>Login</Button>
        </Link>
      </div>
    );
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await saveProfile(form);
      setEditing(false);
      toast.success("Profile updated!");
    } catch {
      toast.error("Failed to update profile.");
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-4 space-y-6">
      {/* Profile Header */}
      <div className="bg-card border border-border rounded-xl p-5">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center">
              <User className="w-7 h-7 text-primary" />
            </div>
            <div>
              {profileLoading ? (
                <Skeleton className="h-5 w-32 mb-1" />
              ) : (
                <h2 className="font-display font-bold text-lg">
                  {profile?.displayName || "New User"}
                </h2>
              )}
              <p className="text-xs text-muted-foreground">
                {profile?.location || "No location set"}
              </p>
            </div>
          </div>
          {!editing && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setEditing(true)}
              data-ocid="profile.edit_button"
              className="gap-1.5"
            >
              <Edit2 className="w-3.5 h-3.5" />
              Edit
            </Button>
          )}
        </div>

        {editing && (
          <form
            onSubmit={handleSave}
            className="space-y-3 border-t border-border pt-4"
          >
            <div>
              <Label htmlFor="displayName" className="text-sm">
                Name
              </Label>
              <Input
                id="displayName"
                value={form.displayName}
                onChange={(e) =>
                  setForm((p) => ({ ...p, displayName: e.target.value }))
                }
                className="mt-1 h-10"
              />
            </div>
            <div>
              <Label htmlFor="phone" className="text-sm">
                Phone
              </Label>
              <Input
                id="phone"
                value={form.phoneNumber}
                onChange={(e) =>
                  setForm((p) => ({ ...p, phoneNumber: e.target.value }))
                }
                className="mt-1 h-10"
              />
            </div>
            <div>
              <Label htmlFor="location" className="text-sm">
                Location
              </Label>
              <Input
                id="location"
                value={form.location}
                onChange={(e) =>
                  setForm((p) => ({ ...p, location: e.target.value }))
                }
                className="mt-1 h-10"
              />
            </div>
            <div className="flex gap-2">
              <Button
                type="submit"
                disabled={saving}
                size="sm"
                data-ocid="profile.save_button"
                className="flex-1"
              >
                {saving ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin mr-1" />{" "}
                    Saving...
                  </>
                ) : (
                  "Save"
                )}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setEditing(false)}
                className="flex-1"
              >
                Cancel
              </Button>
            </div>
          </form>
        )}
      </div>

      {/* User's Products */}
      <div>
        <h3 className="font-display font-semibold text-base mb-3">
          My Listings
        </h3>
        <div data-ocid="profile.list">
          {productsLoading ? (
            <div className="grid grid-cols-2 gap-3">
              {SKELETON_KEYS.map((k) => (
                <Skeleton key={k} className="aspect-square rounded-lg" />
              ))}
            </div>
          ) : products && products.length > 0 ? (
            <div className="grid grid-cols-2 gap-3">
              {products.map((p, idx) => (
                <ProductCard
                  key={p.id.toString()}
                  product={p}
                  index={idx + 1}
                />
              ))}
            </div>
          ) : (
            <div
              data-ocid="profile.empty_state"
              className="text-center py-10 bg-muted rounded-xl"
            >
              <p className="text-muted-foreground text-sm">No listings yet.</p>
              <Link to="/sell">
                <Button variant="link" className="text-primary text-sm mt-1">
                  Start selling
                </Button>
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
