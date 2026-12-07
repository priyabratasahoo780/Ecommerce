import { revalidatePath } from "next/cache";
import { getSessionUser } from "@/lib/auth-helpers";
import {
  getOrderForActor,
  transitionOrderStatus,
} from "@/lib/services/order.service";
import { orderStatusUpdateSchema } from "@/lib/validations/order.schema";

type Context = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: Context) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;
    const order = await getOrderForActor(id, user.id, user.role);
    if (!order) {
      return Response.json({ error: "Order not found." }, { status: 404 });
    }

    return Response.json({ order });
  } catch {
    return Response.json({ error: "Failed to load order." }, { status: 500 });
  }
}

export async function PATCH(request: Request, context: Context) {
  const user = await getSessionUser();
  if (!user) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Malformed JSON payload." }, { status: 400 });
  }

  const parsed = orderStatusUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      {
        error: "Validation failed.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  try {
    const { id } = await context.params;
    const res = await transitionOrderStatus({
      orderId: id,
      targetStatus: parsed.data.status,
      actorId: user.id,
      actorRole: user.role,
      note: parsed.data.note,
    });

    if (!res.ok) {
      return Response.json({ error: res.error }, { status: res.status });
    }

    revalidatePath("/orders");
    revalidatePath(`/orders/${id}`);
    revalidatePath("/admin");
    revalidatePath("/admin/orders");
    revalidatePath(`/admin/orders/${id}`);

    return Response.json({ order: res.order });
  } catch {
    return Response.json(
      { error: "Failed to update order status." },
      { status: 500 }
    );
  }
}
