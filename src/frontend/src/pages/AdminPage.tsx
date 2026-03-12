import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Link } from "@tanstack/react-router";
import { CheckCircle, ShieldAlert, Trash2, XCircle } from "lucide-react";
import { toast } from "sonner";
import { ProductStatus } from "../backend.d";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  useApproveProduct,
  useDeleteProduct,
  useGetAllProducts,
  useIsCallerAdmin,
  useRejectProduct,
} from "../hooks/useQueries";

const LOADING_SKELETON_KEYS = ["ls-1", "ls-2", "ls-3", "ls-4", "ls-5"];
const PRODUCTS_SKELETON_KEYS = ["ps-1", "ps-2", "ps-3", "ps-4", "ps-5", "ps-6"];

const STATUS_COLORS: Record<string, string> = {
  [ProductStatus.active]: "bg-green-100 text-green-700",
  [ProductStatus.pending]: "bg-yellow-100 text-yellow-700",
  [ProductStatus.rejected]: "bg-red-100 text-red-700",
};

export default function AdminPage() {
  const { identity } = useInternetIdentity();
  const { data: isAdmin, isLoading: adminLoading } = useIsCallerAdmin();
  const { data: products, isLoading: productsLoading } = useGetAllProducts();
  const { mutateAsync: approveProduct } = useApproveProduct();
  const { mutateAsync: rejectProduct } = useRejectProduct();
  const { mutateAsync: deleteProduct } = useDeleteProduct();

  if (!identity) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <p className="text-muted-foreground mb-4">
          Please log in to access admin panel.
        </p>
        <Link to="/login">
          <Button>Login</Button>
        </Link>
      </div>
    );
  }

  if (adminLoading) {
    return (
      <div
        className="max-w-2xl mx-auto px-4 py-8 space-y-3"
        data-ocid="admin.loading_state"
      >
        {LOADING_SKELETON_KEYS.map((k) => (
          <Skeleton key={k} className="h-12 w-full" />
        ))}
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div
        className="max-w-2xl mx-auto px-4 py-16 text-center"
        data-ocid="admin.error_state"
      >
        <ShieldAlert className="w-12 h-12 text-destructive mx-auto mb-3" />
        <h2 className="font-display font-bold text-lg mb-1">Access Denied</h2>
        <p className="text-muted-foreground text-sm">
          You don&apos;t have admin privileges.
        </p>
        <Link to="/">
          <Button variant="outline" className="mt-4">
            Go Home
          </Button>
        </Link>
      </div>
    );
  }

  const handleApprove = async (id: bigint) => {
    try {
      await approveProduct(id);
      toast.success("Product approved");
    } catch {
      toast.error("Failed to approve");
    }
  };

  const handleReject = async (id: bigint) => {
    try {
      await rejectProduct(id);
      toast.success("Product rejected");
    } catch {
      toast.error("Failed to reject");
    }
  };

  const handleDelete = async (id: bigint) => {
    try {
      await deleteProduct(id);
      toast.success("Product deleted");
    } catch {
      toast.error("Failed to delete");
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-4">
      <h1 className="font-display text-xl font-bold mb-4">Admin Panel</h1>

      {productsLoading ? (
        <div className="space-y-2">
          {PRODUCTS_SKELETON_KEYS.map((k) => (
            <Skeleton key={k} className="h-12 w-full" />
          ))}
        </div>
      ) : (
        <div
          className="border border-border rounded-xl overflow-hidden"
          data-ocid="admin.table"
        >
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Product</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {products && products.length > 0 ? (
                products.map((product) => (
                  <TableRow key={product.id.toString()} data-ocid="admin.row">
                    <TableCell className="font-medium">
                      <div>
                        <p className="text-sm font-semibold line-clamp-1">
                          {product.title}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {product.sellerLocation}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell className="text-sm">
                      ৳ {Number(product.price).toLocaleString()}
                    </TableCell>
                    <TableCell>
                      <span
                        className={[
                          "text-xs px-2 py-0.5 rounded-full font-medium",
                          STATUS_COLORS[product.status] ?? "",
                        ].join(" ")}
                      >
                        {product.status}
                      </span>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-1.5 justify-end">
                        {product.status === ProductStatus.pending && (
                          <>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleApprove(product.id)}
                              data-ocid="admin.confirm_button"
                              className="h-7 px-2 text-green-600 hover:text-green-700 hover:bg-green-50"
                            >
                              <CheckCircle className="w-4 h-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleReject(product.id)}
                              className="h-7 px-2 text-yellow-600 hover:text-yellow-700 hover:bg-yellow-50"
                            >
                              <XCircle className="w-4 h-4" />
                            </Button>
                          </>
                        )}
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleDelete(product.id)}
                          data-ocid="admin.delete_button"
                          className="h-7 px-2 text-destructive hover:text-destructive hover:bg-red-50"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell
                    colSpan={4}
                    className="text-center text-muted-foreground py-8"
                  >
                    No products found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
