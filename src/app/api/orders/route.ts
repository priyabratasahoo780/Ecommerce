import { getSessionUser } from "@/lib/auth-helpers";
import {
  listAdminOrders,
  listUserOrders,
} from "@/lib/services/order.service";

export async function GET(request: Request) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status") || undefined;

    if (user.role === "ADMIN") {
      const result = await listAdminOrders({
        status,
        search: searchParams.get("search") || undefined,
        page: Number(searchParams.get("page") || 1),
        limit: Number(searchParams.get("limit") || 15),
      });
      return Response.json(result);
    }

    const orders = await listUserOrders(user.id, status);
    return Response.json({ orders });
  } catch {
    return Response.json({ error: "Failed to load orders." }, { status: 500 });
  }
}
