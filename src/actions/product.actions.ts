"use server";

import { revalidatePath } from "next/cache";
import { getSessionUser } from "@/lib/auth-helpers";
import {
  createProduct,
  deleteOrArchiveProduct,
  updateProduct,
} from "@/lib/services/product.service";
import {
  productFormSchema,
  type ProductFormValues,
} from "@/lib/validations/product.schema";

export interface ProductActionResult {
  success: boolean;
  message: string;
  fieldErrors?: Record<string, string[]>;
  productId?: string;
}

function parseList(text: string): string[] {
  return text
    .split(/[\n,]+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

export async function createProductAction(
  values: ProductFormValues
): Promise<ProductActionResult> {
  const user = await getSessionUser();
  if (!user || user.role !== "ADMIN") {
    return { success: false, message: "Admin access required." };
  }

  const parsed = productFormSchema.safeParse(values);
  if (!parsed.success) {
    return {
      success: false,
      message: "Please fix the validation errors.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const images = parseList(parsed.data.imagesText);
  const variants = parseList(parsed.data.variantsText);
  if (images.length === 0) {
    return {
      success: false,
      message: "At least one valid image URL is required.",
      fieldErrors: { imagesText: ["Provide at least one image URL."] },
    };
  }

  try {
    const created = await createProduct({
      name: parsed.data.name,
      description: parsed.data.description,
      price: parsed.data.price,
      stock: parsed.data.stock,
      category: parsed.data.category,
      subCategory: parsed.data.subCategory,
      brand: parsed.data.brand,
      images,
      variants: variants.length > 0 ? variants : ["Standard"],
      isFeatured: parsed.data.isFeatured,
      isActive: parsed.data.isActive,
    });

    revalidatePath("/");
    revalidatePath("/products");
    revalidatePath("/categories");
    revalidatePath("/admin");
    revalidatePath("/admin/products");

    return {
      success: true,
      message: "Product created successfully.",
      productId: created.id,
    };
  } catch {
    return {
      success: false,
      message: "Failed to create product. Please try again.",
    };
  }
}

export async function updateProductAction(
  id: string,
  values: ProductFormValues
): Promise<ProductActionResult> {
  const user = await getSessionUser();
  if (!user || user.role !== "ADMIN") {
    return { success: false, message: "Admin access required." };
  }

  const parsed = productFormSchema.safeParse(values);
  if (!parsed.success) {
    return {
      success: false,
      message: "Please fix the validation errors.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const images = parseList(parsed.data.imagesText);
  const variants = parseList(parsed.data.variantsText);

  try {
    const updated = await updateProduct(id, {
      name: parsed.data.name,
      description: parsed.data.description,
      price: parsed.data.price,
      stock: parsed.data.stock,
      category: parsed.data.category,
      subCategory: parsed.data.subCategory,
      brand: parsed.data.brand,
      images,
      variants: variants.length > 0 ? variants : ["Standard"],
      isFeatured: parsed.data.isFeatured,
      isActive: parsed.data.isActive,
    });

    if (!updated) {
      return { success: false, message: "Product not found." };
    }

    revalidatePath("/");
    revalidatePath("/products");
    revalidatePath(`/products/${id}`);
    revalidatePath("/categories");
    revalidatePath("/admin");
    revalidatePath("/admin/products");

    return {
      success: true,
      message: "Product updated successfully.",
      productId: updated.id,
    };
  } catch {
    return {
      success: false,
      message: "Failed to update product.",
    };
  }
}

export async function deleteProductAction(
  id: string
): Promise<ProductActionResult> {
  const user = await getSessionUser();
  if (!user || user.role !== "ADMIN") {
    return { success: false, message: "Admin access required." };
  }

  try {
    const res = await deleteOrArchiveProduct(id);
    if (res.notFound) {
      return { success: false, message: "Product not found." };
    }

    revalidatePath("/");
    revalidatePath("/products");
    revalidatePath(`/products/${id}`);
    revalidatePath("/categories");
    revalidatePath("/admin");
    revalidatePath("/admin/products");

    return {
      success: true,
      message: res.archived
        ? "Product has existing orders and was archived (hidden from storefront)."
        : "Product deleted permanently.",
    };
  } catch {
    return { success: false, message: "Failed to delete product." };
  }
}
