import { z } from "zod";

export const cartSyncSchema = z.object({
  mode: z.enum(["merge", "replace"]).default("merge"),
  items: z
    .array(
      z.object({
        productId: z.string().trim().min(1, "Product ID is required."),
        variant: z.string().trim().optional().default("Standard"),
        quantity: z.coerce.number().int().min(1).max(100),
      })
    )
    .default([]),
});
