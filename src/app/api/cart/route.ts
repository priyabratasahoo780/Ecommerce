import { z } from "zod";
import { getSessionUser } from "@/lib/auth-helpers";
import {
  calculateCartTotals,
  getUserCart,
  mergeOrSetUserCart,
} from "@/lib/services/cart.service";

const cartPutSchema = z.object({
  mode: z.enum(["merge", "replace"]).default("merge"),
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        variant: z.string().optional().default("Standard"),
        quantity: z.coerce.number().int().min(1),
      })
    )
    .default([]),
});

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const items = await getUserCart(user.id);
  return Response.json({
    items,
    ...calculateCartTotals(items),
  });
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

  const parsed = cartPutSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      {
        error: "Validation failed.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const items = await mergeOrSetUserCart(
    user.id,
    parsed.data.items,
    parsed.data.mode
  );
  return Response.json({
    items,
    ...calculateCartTotals(items),
  });
}
