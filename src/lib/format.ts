export const DEFAULT_PRODUCT_IMAGE =
  "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=400&fit=crop&auto=format&q=80";

const CATEGORY_ACCENTS = [
  "bg-blue-50 text-blue-600 border-blue-100",
  "bg-indigo-50 text-indigo-600 border-indigo-100",
  "bg-emerald-50 text-emerald-600 border-emerald-100",
  "bg-amber-50 text-amber-600 border-amber-100",
  "bg-rose-50 text-rose-600 border-rose-100",
  "bg-violet-50 text-violet-600 border-violet-100",
  "bg-cyan-50 text-cyan-600 border-cyan-100",
  "bg-teal-50 text-teal-600 border-teal-100",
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
