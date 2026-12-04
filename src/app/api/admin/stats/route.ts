import { getSessionUser } from "@/lib/auth-helpers";
import { getAdminStats } from "@/lib/services/stats.service";

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (user.role !== "ADMIN") {
    return Response.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const stats = await getAdminStats();
    return Response.json(stats);
  } catch {
    return Response.json(
      { error: "Failed to fetch admin statistics." },
      { status: 500 }
    );
  }
}
