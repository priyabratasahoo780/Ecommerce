import { requireAdmin } from "@/lib/auth-helpers";
import { connectToDatabase } from "@/lib/mongodb";
import User from "@/models/User";
import Order from "@/models/Order";

export const dynamic = "force-dynamic";

export default async function AdminUsersPage() {
  await requireAdmin("/admin/users");
  await connectToDatabase();

  const [users, orderCounts] = await Promise.all([
    User.find().select("name email role createdAt").sort({ createdAt: -1 }).lean(),
    Order.aggregate<{ _id: string; count: number }>([
      { $group: { _id: { $toString: "$user" }, count: { $sum: 1 } } },
    ]),
  ]);

  const countMap = new Map(orderCounts.map((c) => [c._id, c.count]));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Users</h1>
        <p className="text-sm text-slate-500">
          Registered storefront users and administrators ({users.length}).
        </p>
      </div>

      <div className="rounded-2xl border border-orange-200/80 bg-white overflow-hidden shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] text-left text-xs">
            <thead className="bg-orange-50/70 border-b border-orange-200/80 text-stone-500 uppercase">
              <tr>
                <th className="py-3 px-4">Name</th>
                <th className="py-3 px-4">Email</th>
                <th className="py-3 px-4">Role</th>
                <th className="py-3 px-4">Orders</th>
                <th className="py-3 px-4">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map((u) => {
                const id = u._id.toString();
                return (
                  <tr key={id} className="hover:bg-orange-50/40 transition">
                    <td className="py-3 px-4 font-bold text-stone-900">
                      <div className="flex items-center gap-2.5">
                        <span className="w-7 h-7 rounded-full bg-orange-100 text-orange-700 text-[11px] font-extrabold flex items-center justify-center shrink-0">
                          {u.name.charAt(0).toUpperCase()}
                        </span>
                        <span>{u.name}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-slate-600">{u.email}</td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                          u.role === "ADMIN"
                            ? "bg-orange-50 text-orange-700 border-orange-200"
                            : "bg-stone-100 text-stone-700 border-stone-200"
                        }`}
                      >
                        {u.role}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-semibold text-slate-800">
                      {countMap.get(id) ?? 0}
                    </td>
                    <td className="py-3 px-4 text-slate-500">
                      {u.createdAt
                        ? new Date(u.createdAt).toLocaleDateString()
                        : "—"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
