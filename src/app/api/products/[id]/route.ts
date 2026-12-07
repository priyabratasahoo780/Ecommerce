import { revalidatePath } from "next/cache";
import { getSessionUser } from "@/lib/auth-helpers";
import {
  deleteOrArchiveProduct,
  getProductByIdOrSlug,
  updateProduct,
} from "@/lib/services/product.service";
import { productApiSchema } from "@/lib/validations/product.schema";

type Context = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: Context) {
  try {
    const { id } = await context.params;
    const product = await getProductByIdOrSlug(id);
    if (!product) {
      return Response.json({ error: "Product not found." }, { status: 404 });
    }
    return Response.json({ product });
  } catch {
    return Response.json(
      { error: "Failed to load product." },
      { status: 500 }
    );
  }
}

async function handleUpdate(request: Request, context: Context, partial: boolean) {
  const user = await getSessionUser();
  if (!user) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (user.role !== "ADMIN") {
    return Response.json({ error: "Forbidden" }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Malformed JSON payload." }, { status: 400 });
  }

  const schema = partial ? productApiSchema.partial() : productApiSchema;
  const parsed = schema.safeParse(body);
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
    const updated = await updateProduct(id, parsed.data);
    if (!updated) {
      return Response.json({ error: "Product not found." }, { status: 404 });
    }

    revalidatePath("/");
    revalidatePath("/products");
    revalidatePath(`/products/${id}`);
    revalidatePath("/admin/products");

    return Response.json({ product: updated });
  } catch {
    return Response.json(
      { error: "Failed to update product." },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request, context: Context) {
  return handleUpdate(request, context, false);
}

export async function PATCH(request: Request, context: Context) {
  return handleUpdate(request, context, true);
}

export async function DELETE(_request: Request, context: Context) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (user.role !== "ADMIN") {
      return Response.json({ error: "Forbidden" }, { status: 403 });
    }

    const { id } = await context.params;
    const res = await deleteOrArchiveProduct(id);
    if (res.notFound) {
      return Response.json({ error: "Product not found." }, { status: 404 });
    }

    revalidatePath("/");
    revalidatePath("/products");
    revalidatePath(`/products/${id}`);
    revalidatePath("/admin/products");

    if (res.deleted) {
      return new Response(null, { status: 204 });
    }
    return Response.json({ archived: true });
  } catch {
    return Response.json(
      { error: "Failed to delete product." },
      { status: 500 }
    );
  }
}
