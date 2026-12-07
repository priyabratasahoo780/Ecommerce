import Link from "next/link";
import { requireUser } from "@/lib/auth-helpers";

export const dynamic = "force-dynamic";

export default async function AdminAccessDeniedPage() {
  const user = await requireUser("/admin");

  return (
    <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-6">
      <div className="max-w-md w-full rounded-2xl border border-slate-800 bg-slate-900 p-8 text-center space-y-4">
        <span className="inline-block px-3 py-1 rounded-full text-xs font-bold bg-rose-500/20 text-rose-300 border border-rose-500/30">
          403 • Access Denied
        </span>
        <h1 className="text-2xl font-bold">Admin Access Required</h1>
        <p className="text-sm text-slate-400">
          Your account ({user.email}) does not have administrator privileges.
        </p>
        <div className="flex justify-center gap-3 pt-2">
          <Link
            href="/"
            className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-sm font-semibold text-white"
          >
            Return to Storefront
          </Link>
          <Link
            href="/orders"
            className="px-4 py-2 rounded-xl border border-slate-700 text-sm font-semibold text-slate-200 hover:bg-slate-800"
          >
            My Orders
          </Link>
        </div>
      </div>
    </div>
  );
}
