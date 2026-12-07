"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth-helpers";
import {
  placeOrderFromDbCart,
  transitionOrderStatus,
} from "@/lib/services/order.service";
import {
  checkoutSchema,
  type CheckoutFormValues,
} from "@/lib/validations/checkout.schema";
import { orderStatusUpdateSchema } from "@/lib/validations/order.schema";
import type { OrderStatus } from "@/lib/order-status";

export interface OrderActionResult {
  success: boolean;
  message: string;
  fieldErrors?: Record<string, string[]>;
  orderId?: string;
}

export async function placeOrderAction(
  values: CheckoutFormValues
): Promise<OrderActionResult> {
  const user = await getSessionUser();
  if (!user) {
    return { success: false, message: "Please sign in to place an order." };
  }

  const parsed = checkoutSchema.safeParse(values);
  if (!parsed.success) {
    return {
      success: false,
      message: "Please check your shipping address details.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  let createdOrderId = "";
  try {
    const paymentReference =
      parsed.data.paymentMethod === "UPI"
        ? parsed.data.upiId?.trim()
        : parsed.data.paymentMethod === "CARD"
        ? `${parsed.data.cardName?.trim()} •••• ${parsed.data.cardLast4?.trim()}`
        : undefined;

    const result = await placeOrderFromDbCart(
      user.id,
      {
        fullName: parsed.data.fullName,
        phone: parsed.data.phone,
        addressLine: parsed.data.addressLine,
        city: parsed.data.city,
        state: parsed.data.state,
        pincode: parsed.data.pincode,
      },
      {
        paymentMethod: parsed.data.paymentMethod,
        paymentReference,
      }
    );
    if (!result.ok) {
      return { success: false, message: result.error };
    }
    createdOrderId = result.order.id;

    revalidatePath("/products");
    revalidatePath("/orders");
    revalidatePath("/admin");
    revalidatePath("/admin/orders");
  } catch {
    return {
      success: false,
      message: "Unable to place order right now. Please try again.",
    };
  }

  redirect(`/orders/${createdOrderId}/success`);
}

export async function updateOrderStatusAction(params: {
  orderId: string;
  targetStatus: OrderStatus;
  note?: string;
}): Promise<OrderActionResult> {
  const user = await getSessionUser();
  if (!user) {
    return { success: false, message: "Authentication required." };
  }

  const parsed = orderStatusUpdateSchema.safeParse({
    status: params.targetStatus,
    note: params.note,
  });

  if (!parsed.success) {
    return {
      success: false,
      message: "Invalid status update payload.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    const result = await transitionOrderStatus({
      orderId: params.orderId,
      targetStatus: parsed.data.status,
      actorId: user.id,
      actorRole: user.role,
      note: parsed.data.note,
    });

    if (!result.ok) {
      return { success: false, message: result.error };
    }

    revalidatePath("/orders");
    revalidatePath(`/orders/${params.orderId}`);
    revalidatePath("/admin");
    revalidatePath("/admin/orders");
    revalidatePath(`/admin/orders/${params.orderId}`);
    revalidatePath("/products");

    return {
      success: true,
      message: `Order updated to ${result.order.status}.`,
      orderId: result.order.id,
    };
  } catch {
    return {
      success: false,
      message: "Failed to update order status. Please try again.",
    };
  }
}
