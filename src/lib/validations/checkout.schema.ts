import { z } from "zod";

export const checkoutSchema = z
  .object({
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
    paymentMethod: z.enum(["COD", "UPI", "CARD"]),
    upiId: z.string().trim().max(80).optional(),
    cardName: z.string().trim().max(80).optional(),
    cardLast4: z.string().trim().max(4).optional(),
  })
  .superRefine((data, ctx) => {
    if (data.paymentMethod === "UPI") {
      const val = data.upiId?.trim() || "";
      const isValidUpi =
        /^[\w.-]{2,}@[a-zA-Z]{2,}$/.test(val) || /^\d{10}$/.test(val);
      if (!isValidUpi) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["upiId"],
          message: "Enter a valid UPI ID (e.g. name@upi) or 10-digit mobile number.",
        });
      }
    } else if (data.paymentMethod === "CARD") {
      const nameVal = data.cardName?.trim() || "";
      const last4Val = data.cardLast4?.trim() || "";
      if (nameVal.length < 2) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["cardName"],
          message: "Enter the name on the card.",
        });
      }
      if (!/^\d{4}$/.test(last4Val)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["cardLast4"],
          message: "Enter the 4-digit card reference.",
        });
      }
    }
  });

export type CheckoutFormValues = z.infer<typeof checkoutSchema>;
