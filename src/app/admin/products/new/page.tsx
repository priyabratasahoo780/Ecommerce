import Link from "next/link";
import { requireAdmin } from "@/lib/auth-helpers";
import ProductForm from "@/components/admin/product-form";

export const dynamic = "force-dynamic";

export default async function NewProductPage() {
  await requireAdmin("/admin/products/new");
  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/admin/products"
          className="text-xs font-semibold text-indigo-600 hover:underline"
        >
          ← Back to Products
        </Link>
        <h1 className="text-2xl font-bold text-slate-900 mt-1">Add Product</h1>
        <p className="text-sm text-slate-500">
          Create a new product in the MongoDB catalog.
        </p>
      </div>

      <ProductForm />
    </div>
  );
}
