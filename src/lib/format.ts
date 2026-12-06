export const DEFAULT_PRODUCT_IMAGE =
  "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=400&fit=crop&auto=format&q=80";

const CATEGORY_ACCENTS = [
  "bg-coffee-900 text-coffee-50 border-coffee-800",
  "bg-coffee-700 text-coffee-50 border-coffee-600",
  "bg-coffee-100 text-coffee-800 border-coffee-300",
  "bg-amber-900 text-amber-50 border-amber-800",
  "bg-coffee-800 text-coffee-100 border-coffee-700",
  "bg-amber-100 text-amber-900 border-amber-300",
  "bg-coffee-600 text-coffee-50 border-coffee-500",
  "bg-stone-800 text-coffee-50 border-stone-700",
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
