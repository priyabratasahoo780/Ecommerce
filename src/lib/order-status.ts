export const ORDER_STATUSES = [
  "PENDING",
  "CONFIRMED",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
  "REJECTED",
  "RETURN_REQUESTED",
  "RETURNED",
  "RETURN_REJECTED",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];
export type ActorRole = "USER" | "ADMIN";

export const TERMINAL_STATUSES: readonly OrderStatus[] = [
  "CANCELLED",
  "REJECTED",
  "RETURNED",
  "RETURN_REJECTED",
];

export interface StatusTransitionRule {
  to: OrderStatus;
  roles: readonly ActorRole[];
  requiresReason: boolean;
  label: string;
}

export const ALLOWED_TRANSITIONS: Record<
  OrderStatus,
  readonly StatusTransitionRule[]
> = {
  PENDING: [
    {
      to: "CONFIRMED",
      roles: ["ADMIN"],
      requiresReason: false,
      label: "Confirm Order",
    },
    {
      to: "REJECTED",
      roles: ["ADMIN"],
      requiresReason: true,
      label: "Reject Order",
    },
    {
      to: "CANCELLED",
      roles: ["USER", "ADMIN"],
      requiresReason: true,
      label: "Cancel Order",
    },
  ],
  CONFIRMED: [
    {
      to: "SHIPPED",
      roles: ["ADMIN"],
      requiresReason: false,
      label: "Mark Shipped",
    },
    {
      to: "REJECTED",
      roles: ["ADMIN"],
      requiresReason: true,
      label: "Reject Order",
    },
    {
      to: "CANCELLED",
      roles: ["USER", "ADMIN"],
      requiresReason: true,
      label: "Cancel Order",
    },
  ],
  SHIPPED: [
    {
      to: "DELIVERED",
      roles: ["ADMIN"],
      requiresReason: false,
      label: "Mark Delivered",
    },
  ],
  DELIVERED: [
    {
      to: "RETURN_REQUESTED",
      roles: ["USER"],
      requiresReason: true,
      label: "Request Return",
    },
  ],
  RETURN_REQUESTED: [
    {
      to: "RETURNED",
      roles: ["ADMIN"],
      requiresReason: false,
      label: "Approve Return",
    },
    {
      to: "RETURN_REJECTED",
      roles: ["ADMIN"],
      requiresReason: true,
      label: "Reject Return",
    },
  ],
  CANCELLED: [],
  REJECTED: [],
  RETURNED: [],
  RETURN_REJECTED: [],
};

export const RETURN_WINDOW_DAYS = 7;

export function isReturnWindowValid(deliveredAt?: Date | string | null): boolean {
  if (!deliveredAt) return false;
  const deliveredMs = new Date(deliveredAt).getTime();
  if (Number.isNaN(deliveredMs)) return false;
  const diffDays = (Date.now() - deliveredMs) / (1000 * 60 * 60 * 24);
  return diffDays >= 0 && diffDays <= RETURN_WINDOW_DAYS;
}

export function getAllowedTransitions(
  currentStatus: OrderStatus,
  role: ActorRole,
  deliveredAt?: Date | string | null
): StatusTransitionRule[] {
  const rules = ALLOWED_TRANSITIONS[currentStatus] ?? [];
  return rules.filter((rule) => {
    if (!rule.roles.includes(role)) return false;
    if (rule.to === "RETURN_REQUESTED" && !isReturnWindowValid(deliveredAt)) {
      return false;
    }
    return true;
  });
}

export function findTransitionRule(
  currentStatus: OrderStatus,
  targetStatus: OrderStatus,
  role: ActorRole,
  deliveredAt?: Date | string | null
): StatusTransitionRule | null {
  return (
    getAllowedTransitions(currentStatus, role, deliveredAt).find(
      (r) => r.to === targetStatus
    ) ?? null
  );
}

export function shouldRestoreStock(targetStatus: OrderStatus): boolean {
  return (
    targetStatus === "CANCELLED" ||
    targetStatus === "REJECTED" ||
    targetStatus === "RETURNED"
  );
}

export function getStatusBadgeClasses(status: string): string {
  switch (status) {
    case "PENDING":
      return "bg-amber-50 text-amber-700 border-amber-200";
    case "CONFIRMED":
      return "bg-blue-50 text-blue-700 border-blue-200";
    case "SHIPPED":
      return "bg-indigo-50 text-indigo-700 border-indigo-200";
    case "DELIVERED":
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
    case "RETURN_REQUESTED":
      return "bg-purple-50 text-purple-700 border-purple-200";
    case "RETURNED":
      return "bg-slate-100 text-slate-700 border-slate-300";
    default:
      return "bg-rose-50 text-rose-700 border-rose-200";
  }
}
