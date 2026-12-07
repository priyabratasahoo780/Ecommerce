"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  createProductAction,
  updateProductAction,
  type ProductActionResult,
} from "@/actions/product.actions";
import {
  productFormSchema,
  type ProductFormValues,
} from "@/lib/validations/product.schema";
import type { ProductDTO } from "@/lib/services/product.service";

export default function ProductForm({
  initialProduct,
}: {
  initialProduct?: ProductDTO;
}) {
  const router = useRouter();
  const isEdit = Boolean(initialProduct);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(productFormSchema),
    defaultValues: {
      name: initialProduct?.name ?? "",
      description: initialProduct?.description ?? "",
      price: initialProduct?.price ?? 29.99,
      stock: initialProduct?.stock ?? 20,
      category: initialProduct?.category ?? "Electronics",
      subCategory: initialProduct?.subCategory ?? "mobile",
      brand: initialProduct?.brand ?? "NovaMart",
      imagesText:
        initialProduct?.images.join("\n") ??
        "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&h=600&fit=crop&auto=format&q=80",
      variantsText: initialProduct?.variants.join(", ") ?? "Standard",
      isFeatured: initialProduct?.isFeatured ?? false,
      isActive: initialProduct?.isActive ?? true,
    },
  });

  async function onSubmit(values: ProductFormValues) {
    setServerError(null);

    let res: ProductActionResult;
    if (isEdit && initialProduct) {
      const boundUpdate = updateProductAction.bind(null, initialProduct.id);
      res = await boundUpdate(values);
    } else {
      res = await createProductAction(values);
    }

    if (!res.success) {
      setServerError(res.message);
      return;
    }

    router.push("/admin/products");
    router.refresh();
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="max-w-2xl rounded-2xl border border-slate-200 bg-white p-6 space-y-4 shadow-2xs"
    >
      {serverError && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700"
        >
          {serverError}
        </div>
      )}

      <div>
        <label htmlFor="prod-name" className="block text-xs font-semibold text-slate-700 mb-1">
          Product Name
        </label>
        <input
          id="prod-name"
          type="text"
          aria-describedby={errors.name ? "prod-name-error" : undefined}
          {...register("name")}
          className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
        />
        {errors.name && (
          <p id="prod-name-error" role="alert" className="text-xs text-rose-600 mt-1">{errors.name.message}</p>
        )}
      </div>

      <div>
        <label htmlFor="prod-desc" className="block text-xs font-semibold text-slate-700 mb-1">
          Description
        </label>
        <textarea
          id="prod-desc"
          rows={3}
          aria-describedby={errors.description ? "prod-desc-error" : undefined}
          {...register("description")}
          className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
        />
        {errors.description && (
          <p id="prod-desc-error" role="alert" className="text-xs text-rose-600 mt-1">
            {errors.description.message}
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="prod-price" className="block text-xs font-semibold text-slate-700 mb-1">
            Price ($)
          </label>
          <input
            id="prod-price"
            type="number"
            step="0.01"
            aria-describedby={errors.price ? "prod-price-error" : undefined}
            {...register("price")}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
          />
          {errors.price && (
            <p id="prod-price-error" role="alert" className="text-xs text-rose-600 mt-1">{errors.price.message}</p>
          )}
        </div>

        <div>
          <label htmlFor="prod-stock" className="block text-xs font-semibold text-slate-700 mb-1">
            Stock Quantity
          </label>
          <input
            id="prod-stock"
            type="number"
            aria-describedby={errors.stock ? "prod-stock-error" : undefined}
            {...register("stock")}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
          />
          {errors.stock && (
            <p id="prod-stock-error" role="alert" className="text-xs text-rose-600 mt-1">{errors.stock.message}</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label htmlFor="prod-cat" className="block text-xs font-semibold text-slate-700 mb-1">
            Category
          </label>
          <input
            id="prod-cat"
            type="text"
            aria-describedby={errors.category ? "prod-cat-error" : undefined}
            {...register("category")}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
          />
          {errors.category && (
            <p id="prod-cat-error" role="alert" className="text-xs text-rose-600 mt-1">
              {errors.category.message}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="prod-subcat" className="block text-xs font-semibold text-slate-700 mb-1">
            Subcategory
          </label>
          <input
            id="prod-subcat"
            type="text"
            aria-describedby={errors.subCategory ? "prod-subcat-error" : undefined}
            {...register("subCategory")}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
          />
          {errors.subCategory && (
            <p id="prod-subcat-error" role="alert" className="text-xs text-rose-600 mt-1">
              {errors.subCategory.message}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="prod-brand" className="block text-xs font-semibold text-slate-700 mb-1">
            Brand
          </label>
          <input
            id="prod-brand"
            type="text"
            aria-describedby={errors.brand ? "prod-brand-error" : undefined}
            {...register("brand")}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
          />
          {errors.brand && (
            <p id="prod-brand-error" role="alert" className="text-xs text-rose-600 mt-1">{errors.brand.message}</p>
          )}
        </div>
      </div>

      <div>
        <label htmlFor="prod-images" className="block text-xs font-semibold text-slate-700 mb-1">
          Image URLs (one per line or comma-separated)
        </label>
        <textarea
          id="prod-images"
          rows={2}
          aria-describedby={errors.imagesText ? "prod-images-error" : undefined}
          {...register("imagesText")}
          className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-mono"
        />
        {errors.imagesText && (
          <p id="prod-images-error" role="alert" className="text-xs text-rose-600 mt-1">
            {errors.imagesText.message}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="prod-variants" className="block text-xs font-semibold text-slate-700 mb-1">
          Variants (comma-separated, e.g. S, M, L)
        </label>
        <input
          id="prod-variants"
          type="text"
          aria-describedby={errors.variantsText ? "prod-variants-error" : undefined}
          {...register("variantsText")}
          className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
        />
        {errors.variantsText && (
          <p id="prod-variants-error" role="alert" className="text-xs text-rose-600 mt-1">
            {errors.variantsText.message}
          </p>
        )}
      </div>

      <div className="flex items-center gap-6 pt-1 text-xs font-semibold text-slate-700">
        <label className="inline-flex items-center gap-2 cursor-pointer">
          <input type="checkbox" {...register("isFeatured")} />
          <span>Featured on Homepage</span>
        </label>

        <label className="inline-flex items-center gap-2 cursor-pointer">
          <input type="checkbox" {...register("isActive")} />
          <span>Active (Visible in Storefront)</span>
        </label>
      </div>

      <div className="flex gap-3 pt-2">
        <button
          type="submit"
          disabled={isSubmitting}
          className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold transition disabled:opacity-60 cursor-pointer"
        >
          {isSubmitting
            ? "Saving..."
            : isEdit
            ? "Update Product"
            : "Create Product"}
        </button>

        <button
          type="button"
          onClick={() => router.back()}
          className="px-5 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-700 text-sm font-semibold cursor-pointer"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
