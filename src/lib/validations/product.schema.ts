import { z } from "zod";

export const productFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Product name must be at least 2 characters.")
    .max(120, "Product name must be 120 characters or fewer."),
  description: z
    .string()
    .trim()
    .min(10, "Description must be at least 10 characters.")
    .max(2000, "Description must be 2000 characters or fewer."),
  price: z.coerce
    .number()
    .positive("Price must be greater than 0.")
    .max(1000000, "Price is too large."),
  stock: z.coerce
    .number()
    .int("Stock must be a whole number.")
    .min(0, "Stock cannot be negative.")
    .max(100000, "Stock is too large."),
  category: z.string().trim().min(2, "Category is required."),
  subCategory: z.string().trim().min(1, "Subcategory is required."),
  brand: z.string().trim().min(1, "Brand is required."),
  imagesText: z
    .string()
    .trim()
    .min(5, "Provide at least one image URL."),
  variantsText: z
    .string()
    .trim()
    .min(1, "Provide at least one variant (comma-separated)."),
  isFeatured: z.boolean().default(false),
  isActive: z.boolean().default(true),
});

export type ProductFormValues = z.infer<typeof productFormSchema>;

export const productApiSchema = z.object({
  name: z.string().trim().min(2).max(120),
  description: z.string().trim().min(10).max(2000),
  price: z.coerce.number().positive(),
  stock: z.coerce.number().int().min(0),
  category: z.string().trim().min(2),
  subCategory: z.string().trim().min(1).default("general"),
  brand: z.string().trim().min(1).default("NovaMart"),
  images: z.array(z.string().trim().url("Each image must be a valid URL.")).min(1),
  variants: z.array(z.string().trim().min(1)).min(1).default(["Standard"]),
  isFeatured: z.boolean().optional().default(false),
  isActive: z.boolean().optional().default(true),
});
