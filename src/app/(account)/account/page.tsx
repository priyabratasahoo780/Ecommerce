import Link from "next/link";
import { requireUser } from "@/lib/auth-helpers";

export const dynamic = "force-dynamic";

export default async function AccountProfilePage() {
  const user = await requireUser("/account");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-coffee-950">Account Profile</h1>
        <p className="text-sm text-stone-500">
          Manage your profile, orders, and saved items.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-2xl border border-coffee-200 bg-white">
          <p className="text-[11px] font-bold uppercase tracking-wider text-stone-400">
            Name
          </p>
          <p className="text-sm font-bold text-coffee-950 mt-1">{user.name}</p>
        </div>
        <div className="p-4 rounded-2xl border border-coffee-200 bg-white">
          <p className="text-[11px] font-bold uppercase tracking-wider text-stone-400">
            Email
          </p>
          <p className="text-sm font-bold text-coffee-950 mt-1 break-all">
            {user.email}
          </p>
        </div>
        <div className="p-4 rounded-2xl border border-coffee-200 bg-white">
          <p className="text-[11px] font-bold uppercase tracking-wider text-stone-400">
            Role
          </p>
          <p className="text-sm font-bold text-coffee-800 mt-1">{user.role}</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <Link
          href="/orders"
          className="px-4 py-2 rounded-xl bg-coffee-700 text-white text-xs font-semibold"
        >
          View My Orders
        </Link>
        <Link
          href="/wishlist"
          className="px-4 py-2 rounded-xl border border-coffee-300 bg-white text-coffee-800 text-xs font-semibold"
        >
          View Wishlist
        </Link>
      </div>
    </div>
  );
}
