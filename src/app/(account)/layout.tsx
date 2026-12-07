import React from "react";
import { redirect } from "next/navigation";
import { getRequestPathname, getSessionUser } from "@/lib/auth-helpers";
import { AccountNav } from "@/components/account/account-nav";

export default async function AccountLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getSessionUser();
  if (!user) {
    const currentPath = await getRequestPathname();
    if (currentPath) {
      redirect(`/login?callbackUrl=${encodeURIComponent(currentPath)}`);
    }
    return <>{children}</>;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <aside className="lg:col-span-3 lg:sticky lg:top-24 rounded-2xl border border-coffee-200/80 bg-white p-4 shadow-xs space-y-4">
          <div className="flex items-center gap-3 pb-3 border-b border-coffee-100">
            <div className="w-10 h-10 rounded-full bg-coffee-700 text-white font-bold flex items-center justify-center shrink-0">
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-bold text-coffee-950 truncate">
                {user.name}
              </p>
              <p className="text-xs text-stone-500 truncate">{user.email}</p>
            </div>
          </div>

          <AccountNav isAdmin={user.role === "ADMIN"} />
        </aside>

        <div className="lg:col-span-9 min-w-0">{children}</div>
      </div>
    </div>
  );
}
