import { listProductReviews } from "@/lib/services/review.service";

type Context = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: Context) {
  const { id } = await context.params;
  const reviews = await listProductReviews(id);
  return Response.json({ reviews });
}
