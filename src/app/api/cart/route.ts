import { getSessionUser } from "@/lib/auth-helpers";
import {
  calculateCartTotals,
  getUserCart,
  mergeOrSetUserCart,
} from "@/lib/services/cart.service";
import { cartSyncSchema } from "@/lib/validations/cart.schema";

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const items = await getUserCart(user.id);
    return Response.json({
      items,
      ...calculateCartTotals(items),
    });
  } catch {
    return Response.json(
      { error: "Unable to load cart." },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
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

  const parsed = cartSyncSchema.safeParse(body);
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
    const items = await mergeOrSetUserCart(
      user.id,
      parsed.data.items,
      parsed.data.mode
    );
    return Response.json({
      items,
      ...calculateCartTotals(items),
    });
  } catch {
    return Response.json(
      { error: "Unable to update cart." },
      { status: 500 }
    );
  }
}
