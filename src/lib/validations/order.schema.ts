import { z } from "zod";
import { ORDER_STATUSES } from "@/lib/order-status";

export const orderStatusUpdateSchema = z.object({
  status: z.enum(ORDER_STATUSES),
  note: z.string().trim().max(300, "Reason must be 300 characters or fewer.").optional(),
});

export const reasonSchema = z.object({
  reason: z
    .string()
    .trim()
    .min(3, "Please provide a short reason (at least 3 characters).")
    .max(300, "Reason must be 300 characters or fewer."),
});

export const reviewSchema = z.object({
  rating: z.coerce
    .number()
    .int()
    .min(1, "Rating must be between 1 and 5.")
    .max(5, "Rating must be between 1 and 5."),
  comment: z
    .string()
    .trim()
    .min(5, "Review must be at least 5 characters.")
    .max(1000, "Review must be 1000 characters or fewer."),
});

export type ReviewInput = z.infer<typeof reviewSchema>;
