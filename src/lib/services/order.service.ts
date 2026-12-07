import { randomBytes } from "crypto";
import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import Cart from "@/models/Cart";
import Product from "@/models/Product";
import Order, {
  type IOrderDocument,
  type IShippingAddress,
  type PaymentMethod,
} from "@/models/Order";
import RevenueEntry from "@/models/RevenueEntry";
import {
  findTransitionRule,
  shouldRestoreStock,
  type ActorRole,
  type OrderStatus,
} from "@/lib/order-status";
import {
  FREE_SHIPPING_THRESHOLD,
  STANDARD_SHIPPING_FEE,
} from "@/lib/services/cart.service";

export interface SerializedOrder {
  id: string;
  orderNumber: string;
  user: { id: string; name: string; email: string } | string;
  items: Array<{
    productId: string;
    name: string;
    image: string;
    price: number;
    variant: string;
    quantity: number;
  }>;
  shippingAddress: IShippingAddress;
  subtotal: number;
  shippingFee: number;
  total: number;
  paymentMethod: PaymentMethod;
  paymentReference?: string;
  status: OrderStatus;
  statusHistory: Array<{
    status: OrderStatus;
    changedBy: string;
    role: ActorRole;
    note?: string;
    changedAt: string;
  }>;
  deliveredAt?: string;
  createdAt: string;
}

export function serializeOrder(doc: IOrderDocument | Record<string, unknown>): SerializedOrder {
  const raw = doc as Record<string, unknown>;
  const userField = raw.user as
    | { _id?: mongoose.Types.ObjectId; name?: string; email?: string }
    | mongoose.Types.ObjectId;

  const serializedUser =
    userField && typeof userField === "object" && "email" in userField
      ? {
          id: String(userField._id),
          name: String(userField.name ?? "Customer"),
          email: String(userField.email ?? ""),
        }
      : String(userField ?? "");

  const items = Array.isArray(raw.items) ? raw.items : [];
  const history = Array.isArray(raw.statusHistory) ? raw.statusHistory : [];

  return {
    id: String(raw._id),
    orderNumber: String(raw.orderNumber ?? ""),
    user: serializedUser,
    items: items.map((item: Record<string, unknown>) => ({
      productId: String(item.product),
      name: String(item.name ?? ""),
      image: String(item.image ?? ""),
      price: Number(item.price ?? 0),
      variant: String(item.variant ?? "Standard"),
      quantity: Number(item.quantity ?? 1),
    })),
    shippingAddress: raw.shippingAddress as IShippingAddress,
    subtotal: Number(raw.subtotal ?? 0),
    shippingFee: Number(raw.shippingFee ?? 0),
    total: Number(raw.total ?? 0),
    paymentMethod: (raw.paymentMethod as PaymentMethod) || "COD",
    paymentReference: raw.paymentReference ? String(raw.paymentReference) : undefined,
    status: (raw.status as OrderStatus) ?? "PENDING",
    statusHistory: history.map((h: Record<string, unknown>) => ({
      status: h.status as OrderStatus,
      changedBy: String(h.changedBy ?? ""),
      role: (h.role as ActorRole) ?? "USER",
      note: h.note ? String(h.note) : undefined,
      changedAt: new Date((h.changedAt as string | Date) ?? Date.now()).toISOString(),
    })),
    deliveredAt: raw.deliveredAt
      ? new Date(raw.deliveredAt as string | Date).toISOString()
      : undefined,
    createdAt: new Date((raw.createdAt as string | Date) ?? Date.now()).toISOString(),
  };
}

function generateOrderNumber(): string {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const suffix = randomBytes(3).toString("hex").toUpperCase();
  return `ORD-${datePart}-${suffix}`;
}

export async function placeOrderFromDbCart(
  userId: string,
  shippingAddress: IShippingAddress,
  payment?: { paymentMethod: PaymentMethod; paymentReference?: string }
): Promise<
  | { ok: true; order: SerializedOrder }
  | { ok: false; status: number; error: string }
> {
  await connectToDatabase();

  const cart = await Cart.findOne({ user: userId }).lean();
  if (!cart || cart.items.length === 0) {
    return {
      ok: false,
      status: 400,
      error: "Your cart is empty. Add items before placing an order.",
    };
  }

  const productIds = cart.items.map((i) => i.product);
  const products = await Product.find({
    _id: { $in: productIds },
    isActive: true,
  });
  const productMap = new Map(products.map((p) => [p._id.toString(), p]));

  const orderItems: Array<{
    product: mongoose.Types.ObjectId;
    name: string;
    image: string;
    price: number;
    variant: string;
    quantity: number;
  }> = [];

  for (const item of cart.items) {
    const prod = productMap.get(item.product.toString());
    if (!prod) {
      return {
        ok: false,
        status: 409,
        error: "One or more products in your cart are no longer available.",
      };
    }
    if (prod.stock < item.quantity) {
      return {
        ok: false,
        status: 409,
        error: `Insufficient stock for "${prod.name}" (available: ${prod.stock}).`,
      };
    }

    orderItems.push({
      product: prod._id as mongoose.Types.ObjectId,
      name: prod.name,
      image: prod.images?.[0] || "",
      price: prod.price,
      variant: item.variant || "Standard",
      quantity: item.quantity,
    });
  }

  const decremented: Array<{ id: mongoose.Types.ObjectId; qty: number }> = [];
  for (const item of orderItems) {
    const updated = await Product.findOneAndUpdate(
      { _id: item.product, isActive: true, stock: { $gte: item.quantity } },
      { $inc: { stock: -item.quantity } }
    );
    if (!updated) {
      
      for (const prev of decremented) {
        await Product.findByIdAndUpdate(prev.id, { $inc: { stock: prev.qty } });
      }
      return {
        ok: false,
        status: 409,
        error: `Insufficient stock for "${item.name}". Please review your cart.`,
      };
    }
    decremented.push({ id: item.product, qty: item.quantity });
  }

  const subtotal =
    Math.round(
      orderItems.reduce((sum, item) => sum + item.price * item.quantity, 0) * 100
    ) / 100;
  const shippingFee =
    subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE;
  const total = Math.round((subtotal + shippingFee) * 100) / 100;

  const paymentMethod: PaymentMethod = payment?.paymentMethod ?? "COD";
  const paymentReference = payment?.paymentReference?.trim() || undefined;
  const methodLabel =
    paymentMethod === "UPI"
      ? `UPI${paymentReference ? ` (${paymentReference})` : ""}`
      : paymentMethod === "CARD"
      ? `Card${paymentReference ? ` (${paymentReference})` : ""}`
      : "Cash on Delivery";

  const order = await Order.create({
    orderNumber: generateOrderNumber(),
    user: userId,
    items: orderItems,
    shippingAddress,
    subtotal,
    shippingFee,
    total,
    paymentMethod,
    paymentReference,
    status: "PENDING",
    statusHistory: [
      {
        status: "PENDING",
        changedBy: new mongoose.Types.ObjectId(userId),
        role: "USER",
        note: `Order placed (${methodLabel})`,
        changedAt: new Date(),
      },
    ],
  });

  await Cart.findOneAndUpdate({ user: userId }, { $set: { items: [] } });

  return { ok: true, order: serializeOrder(order) };
}

export async function listUserOrders(userId: string, statusFilter?: string) {
  await connectToDatabase();
  const filter: Record<string, unknown> = { user: userId };

  if (statusFilter && statusFilter !== "ALL") {
    if (statusFilter === "ACTIVE") {
      filter.status = { $in: ["PENDING", "CONFIRMED", "SHIPPED"] };
    } else if (statusFilter === "RETURNS") {
      filter.status = {
        $in: ["RETURN_REQUESTED", "RETURNED", "RETURN_REJECTED"],
      };
    } else {
      filter.status = statusFilter;
    }
  }

  const docs = await Order.find(filter).sort({ createdAt: -1 }).lean();
  return docs.map((d) => serializeOrder(d));
}

export async function listAdminOrders(options: {
  status?: string;
  search?: string;
  page?: number;
  limit?: number;
}) {
  await connectToDatabase();
  const page = Math.max(1, options.page ?? 1);
  const limit = Math.min(Math.max(1, options.limit ?? 15), 50);
  const skip = (page - 1) * limit;

  const filter: Record<string, unknown> = {};
  if (options.status && options.status !== "ALL") {
    filter.status = options.status;
  }

  if (options.search?.trim()) {
    const rx = new RegExp(
      options.search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
      "i"
    );
    const matchedUsers = await mongoose
      .model("User")
      .find({ $or: [{ email: rx }, { name: rx }] })
      .select("_id")
      .lean();
    const userIds = matchedUsers.map((u) => (u as { _id: mongoose.Types.ObjectId })._id);

    filter.$or = [{ orderNumber: rx }, { user: { $in: userIds } }];
  }

  const [docs, total] = await Promise.all([
    Order.find(filter)
      .populate("user", "name email")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Order.countDocuments(filter),
  ]);

  return {
    orders: docs.map((d) => serializeOrder(d)),
    total,
    page,
    limit,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  };
}

export async function getOrderForActor(
  orderId: string,
  actorId: string,
  actorRole: ActorRole
): Promise<SerializedOrder | null> {
  await connectToDatabase();
  if (!mongoose.Types.ObjectId.isValid(orderId)) return null;

  const filter: Record<string, unknown> = { _id: orderId };
  if (actorRole !== "ADMIN") {
    filter.user = actorId;
  }

  const doc = await Order.findOne(filter)
    .populate("user", "name email")
    .lean();

  return doc ? serializeOrder(doc) : null;
}

export async function transitionOrderStatus(params: {
  orderId: string;
  targetStatus: OrderStatus;
  actorId: string;
  actorRole: ActorRole;
  note?: string;
}): Promise<
  | { ok: true; order: SerializedOrder }
  | { ok: false; status: number; error: string }
> {
  await connectToDatabase();
  const { orderId, targetStatus, actorId, actorRole, note } = params;

  if (!mongoose.Types.ObjectId.isValid(orderId)) {
    return { ok: false, status: 404, error: "Order not found." };
  }

  const filter: Record<string, unknown> = { _id: orderId };
  if (actorRole !== "ADMIN") {
    filter.user = actorId;
  }

  const current = await Order.findOne(filter);
  if (!current) {
    return { ok: false, status: 404, error: "Order not found." };
  }

  const rule = findTransitionRule(
    current.status,
    targetStatus,
    actorRole,
    current.deliveredAt
  );

  if (!rule) {
    return {
      ok: false,
      status: 409,
      error: `Invalid status transition from ${current.status} to ${targetStatus}.`,
    };
  }

  const trimmedNote = note?.trim();
  if (rule.requiresReason && (!trimmedNote || trimmedNote.length < 3)) {
    return {
      ok: false,
      status: 400,
      error: "Please provide a short reason (at least 3 characters).",
    };
  }

  const updateFields: Record<string, unknown> = {
    status: targetStatus,
  };
  if (targetStatus === "DELIVERED") {
    updateFields.deliveredAt = new Date();
  }

  const updated = await Order.findOneAndUpdate(
    { _id: current._id, status: current.status },
    {
      $set: updateFields,
      $push: {
        statusHistory: {
          status: targetStatus,
          changedBy: new mongoose.Types.ObjectId(actorId),
          role: actorRole,
          note: trimmedNote || rule.label,
          changedAt: new Date(),
        },
      },
    },
    { returnDocument: "after" }
  ).populate("user", "name email");

  if (!updated) {
    return {
      ok: false,
      status: 409,
      error: "Order status changed concurrently. Please refresh and try again.",
    };
  }

  if (shouldRestoreStock(targetStatus)) {
    for (const item of updated.items) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { stock: item.quantity },
      });
    }
  }

  if (targetStatus === "DELIVERED") {
    await RevenueEntry.create({
      order: updated._id,
      type: "SALE",
      amount: updated.total,
    });
  } else if (targetStatus === "RETURNED") {
    await RevenueEntry.create({
      order: updated._id,
      type: "REFUND",
      amount: -Math.abs(updated.total),
    });
  }

  return { ok: true, order: serializeOrder(updated) };
}
