import { cache } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/auth";

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: "USER" | "ADMIN";
  image?: string;
}

export const getSessionUser = cache(async (): Promise<SessionUser | null> => {
  const session = await auth();
  if (!session?.user?.id) return null;

  return {
    id: session.user.id,
    name: session.user.name || "User",
    email: session.user.email || "",
    role: session.user.role === "ADMIN" ? "ADMIN" : "USER",
    image: session.user.image || undefined,
  };
});

export async function requireUser(callbackUrl = "/account"): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) {
    redirect(`/login?callbackUrl=${encodeURIComponent(callbackUrl)}`);
  }
  return user;
}

export async function getRequestPathname(): Promise<string | null> {
  const h = await headers();
  const raw =
    h.get("x-pathname") || h.get("x-invoke-path") || h.get("next-url");
  if (raw && raw.startsWith("/") && !raw.startsWith("//")) {
    return raw;
  }
  return null;
}

export async function requireAdmin(callbackUrl = "/admin"): Promise<SessionUser> {
  const user = await requireUser(callbackUrl);
  if (user.role !== "ADMIN") {
    redirect("/admin/access-denied");
  }
  return user;
}
