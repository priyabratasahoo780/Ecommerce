import Link from "next/link";
import { requireAdmin } from "@/lib/auth-helpers";
import {
  getStoreFilterFacets,
  listProducts,
} from "@/lib/services/product.service";
import DeleteProductButton from "@/components/admin/delete-product-button";
import { SafeProductImage } from "@/components/ui/safe-product-image";
import { DEFAULT_PRODUCT_IMAGE } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string; category?: string; page?: string }>;
}) {
  await requireAdmin("/admin/products");
  const resolved = await searchParams;
  const search = resolved?.search?.trim() || "";
  const category = resolved?.category?.trim() || "";
  const page = Math.max(1, Number.parseInt(resolved?.page || "1", 10) || 1);

  const [{ products, total, totalPages }, { categories }] = await Promise.all([
    listProducts({
      search,
      category,
      page,
      limit: 15,
      includeInactive: true,
    }),
    getStoreFilterFacets(),
  ]);

  const buildHref = (pageNum: number) => {
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (category) params.set("category", category);
    if (pageNum > 1) params.set("page", String(pageNum));
    const qs = params.toString();
    return qs ? `/admin/products?${qs}` : "/admin/products";
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Product Management
          </h1>
          <p className="text-sm text-slate-500">
            {total} total product{total === 1 ? "" : "s"} in catalog
          </p>
        </div>

        <Link
          href="/admin/products/new"
          className="px-4 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-xs font-semibold transition shadow-2xs"
        >
          + Add Product
        </Link>
      </div>

      <form
        action="/admin/products"
        method="GET"
        className="flex flex-wrap gap-3 p-4 rounded-2xl border border-orange-200/80 bg-white shadow-2xs"
      >
        <input
          type="text"
          name="search"
          defaultValue={search}
          placeholder="Search product name or brand..."
          className="w-full sm:flex-1 sm:min-w-[200px] rounded-xl border border-slate-300 px-3.5 py-2 text-xs"
        />
        <select
          name="category"
          defaultValue={category}
          className="flex-1 sm:flex-none rounded-xl border border-slate-300 px-3 py-2 text-xs"
        >
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <button
          type="submit"
          className="px-4 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-xs font-semibold cursor-pointer transition"
        >
          Filter
        </button>
      </form>

      <div className="rounded-2xl border border-orange-200/80 bg-white overflow-hidden shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-xs">
            <thead className="bg-orange-50/70 border-b border-orange-200/80 text-stone-500 uppercase">
              <tr>
                <th className="py-3 px-4">Product</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Price</th>
                <th className="py-3 px-4">Stock</th>
                <th className="py-3 px-4">Rating</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {products.map((product) => (
                <tr key={product.id} className="hover:bg-orange-50/40 transition">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      
                      <SafeProductImage
                        src={product.images[0] || DEFAULT_PRODUCT_IMAGE}
                        alt={product.name}
                        className="w-10 h-10 rounded-lg object-cover border border-slate-200 shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="font-bold text-slate-900 truncate max-w-[200px]">
                          {product.name}
                        </p>
                        <p className="text-[11px] text-slate-400">{product.brand}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-slate-700">{product.category}</td>
                  <td className="py-3 px-4 font-bold text-slate-900">
                    ${product.price.toFixed(2)}
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`font-semibold ${
                        product.stock <= 5 ? "text-rose-600" : "text-slate-700"
                      }`}
                    >
                      {product.stock}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-amber-600 font-semibold">
                    ★ {product.rating.toFixed(1)} ({product.numReviews})
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                        product.isActive
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                          : "bg-slate-100 text-slate-500 border-slate-200"
                      }`}
                    >
                      {product.isActive ? "Active" : "Archived"}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right space-x-2">
                    <Link
                      href={`/admin/products/${product.id}/edit`}
                      className="px-2.5 py-1 rounded-lg bg-orange-50 text-orange-700 border border-orange-200/70 hover:bg-orange-500 hover:text-white text-[11px] font-semibold transition"
                    >
                      Edit
                    </Link>
                    <DeleteProductButton
                      productId={product.id}
                      productName={product.name}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between text-xs">
          <p className="text-slate-500">
            Page {page} of {totalPages}
          </p>
          <div className="flex gap-2">
            {page > 1 && (
              <Link
                href={buildHref(page - 1)}
                className="px-3 py-1.5 rounded-xl border border-slate-300 bg-white font-semibold"
              >
                ← Previous
              </Link>
            )}
            {page < totalPages && (
              <Link
                href={buildHref(page + 1)}
                className="px-3 py-1.5 rounded-xl border border-slate-300 bg-white font-semibold"
              >
                Next →
              </Link>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
