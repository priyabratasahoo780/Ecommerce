import { connectToDatabase } from "@/lib/mongodb";
import Order from "@/models/Order";
import Product from "@/models/Product";
import RevenueEntry from "@/models/RevenueEntry";
import User from "@/models/User";
import {
  getLastWeekRange,
  getThisMonthRange,
  getThisWeekRange,
  getTodayRange,
  getYesterdayRange,
} from "@/lib/date-ranges";
import { serializeOrder } from "@/lib/services/order.service";
import { serializeProduct } from "@/lib/services/product.service";

async function sumRevenueInRange(start: Date, end: Date): Promise<number> {
  const res = await RevenueEntry.aggregate<{ total: number }>([
    { $match: { createdAt: { $gte: start, $lt: end } } },
    { $group: { _id: null, total: { $sum: "$amount" } } },
  ]);
  return Math.round((res[0]?.total ?? 0) * 100) / 100;
}

export async function getAdminStats() {
  await connectToDatabase();

  const now = new Date();
  const today = getTodayRange(now);
  const yesterday = getYesterdayRange(now);
  const thisWeek = getThisWeekRange(now);
  const lastWeek = getLastWeekRange(now);
  const thisMonth = getThisMonthRange(now);

  const [
    statusCountsRaw,
    totalOrders,
    todayRevenue,
    yesterdayRevenue,
    thisWeekRevenue,
    lastWeekRevenue,
    thisMonthRevenue,
    totalRevenueAgg,
    recentOrdersRaw,
    lowStockRaw,
    totalProducts,
    totalCustomers,
  ] = await Promise.all([
    Order.aggregate<{ _id: string; count: number }>([
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]),
    Order.countDocuments(),
    sumRevenueInRange(today.start, today.end),
    sumRevenueInRange(yesterday.start, yesterday.end),
    sumRevenueInRange(thisWeek.start, thisWeek.end),
    sumRevenueInRange(lastWeek.start, lastWeek.end),
    sumRevenueInRange(thisMonth.start, thisMonth.end),
    RevenueEntry.aggregate<{ total: number }>([
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]),
    Order.find()
      .populate("user", "name email")
      .sort({ createdAt: -1 })
      .limit(8)
      .lean(),
    Product.find({ isActive: true, stock: { $lte: 5 } })
      .sort({ stock: 1 })
      .limit(8)
      .lean(),
    Product.countDocuments({ isActive: true }),
    User.countDocuments({ role: "USER" }),
  ]);

  const countMap = new Map(statusCountsRaw.map((s) => [s._id, s.count]));

  return {
    orders: {
      total: totalOrders,
      pending: countMap.get("PENDING") ?? 0,
      inProgress:
        (countMap.get("CONFIRMED") ?? 0) + (countMap.get("SHIPPED") ?? 0),
      delivered: countMap.get("DELIVERED") ?? 0,
      cancelledOrRejected:
        (countMap.get("CANCELLED") ?? 0) + (countMap.get("REJECTED") ?? 0),
      returnRequested: countMap.get("RETURN_REQUESTED") ?? 0,
    },
    revenue: {
      today: todayRevenue,
      yesterday: yesterdayRevenue,
      thisWeek: thisWeekRevenue,
      lastWeek: lastWeekRevenue,
      thisMonth: thisMonthRevenue,
      total: Math.round((totalRevenueAgg[0]?.total ?? 0) * 100) / 100,
    },
    counts: {
      totalProducts,
      totalCustomers,
    },
    recentOrders: recentOrdersRaw.map((o) => serializeOrder(o)),
    lowStockProducts: lowStockRaw.map((p) =>
      serializeProduct(p as unknown as Record<string, unknown> & { _id: never })
    ),
  };
}
