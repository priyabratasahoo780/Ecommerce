import { z } from "zod";

export const checkoutSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Full name must be at least 2 characters.")
    .max(80, "Full name is too long."),
  phone: z
    .string()
    .trim()
    .regex(/^[0-9+\-\s()]{7,18}$/, "Please enter a valid phone number."),
  addressLine: z
    .string()
    .trim()
    .min(5, "Street address must be at least 5 characters.")
    .max(200, "Address is too long."),
  city: z.string().trim().min(2, "City is required.").max(80),
  state: z.string().trim().min(2, "State is required.").max(80),
  pincode: z
    .string()
    .trim()
    .regex(/^[A-Za-z0-9\-\s]{4,12}$/, "Please enter a valid pincode / ZIP."),
});

export type CheckoutFormValues = z.infer<typeof checkoutSchema>;
