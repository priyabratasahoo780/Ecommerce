export const DEFAULT_PRODUCT_IMAGE =
  "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=400&fit=crop&auto=format&q=80";

const CATEGORY_ACCENTS = [
  "bg-coffee-100 text-coffee-800 border-coffee-200",
  "bg-amber-50 text-amber-800 border-amber-200",
  "bg-orange-50 text-orange-800 border-orange-200",
  "bg-stone-100 text-stone-700 border-stone-200",
  "bg-yellow-50 text-yellow-800 border-yellow-200",
  "bg-emerald-50 text-emerald-800 border-emerald-200",
  "bg-rose-50 text-rose-800 border-rose-200",
  "bg-teal-50 text-teal-800 border-teal-200",
] as const;

export function getCategoryAccent(index: number): string {
  return CATEGORY_ACCENTS[index % CATEGORY_ACCENTS.length];
}

export function formatSlugLabel(slug: string): string {
  return slug
    .split("-")
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

export function getSafeCallbackUrl(
  target: string | null | undefined,
  fallback = "/orders"
): string {
  if (!target) return fallback;
  if (!target.startsWith("/") || target.startsWith("//") || target.startsWith("/\\")) {
    return fallback;
  }
  return target;
}
