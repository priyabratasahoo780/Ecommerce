import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import Product, { type IProductDocument } from "@/models/Product";
import Order from "@/models/Order";

export interface ProductDTO {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  stock: number;
  category: string;
  subCategory: string;
  brand: string;
  images: string[];
  variants: string[];
  rating: number;
  numReviews: number;
  isFeatured: boolean;
  isActive: boolean;
  createdAt?: string;
}

export function serializeProduct(doc: IProductDocument | (Record<string, unknown> & { _id: mongoose.Types.ObjectId })): ProductDTO {
  return {
    id: String(doc._id),
    name: String(doc.name ?? ""),
    slug: String(doc.slug ?? ""),
    description: String(doc.description ?? ""),
    price: Number(doc.price ?? 0),
    stock: Number(doc.stock ?? 0),
    category: String(doc.category ?? ""),
    subCategory: String(doc.subCategory ?? "general"),
    brand: String(doc.brand ?? "NovaMart"),
    images: Array.isArray(doc.images) ? doc.images.map(String) : [],
    variants: Array.isArray(doc.variants) && doc.variants.length > 0 ? doc.variants.map(String) : ["Standard"],
    rating: Number(doc.rating ?? 0),
    numReviews: Number(doc.numReviews ?? 0),
    isFeatured: Boolean(doc.isFeatured),
    isActive: doc.isActive !== false,
    createdAt: doc.createdAt ? new Date(doc.createdAt as string | Date).toISOString() : undefined,
  };
}

export interface ProductQueryOptions {
  search?: string;
  category?: string;
  subCategory?: string;
  brand?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: string;
  page?: number;
  limit?: number;
  includeInactive?: boolean;
  featuredOnly?: boolean;
}

export async function listProducts(options: ProductQueryOptions = {}) {
  await connectToDatabase();

  const page = Math.max(1, options.page ?? 1);
  const limit = Math.min(Math.max(1, options.limit ?? 12), 50);
  const skip = (page - 1) * limit;

  const filter: Record<string, unknown> = {};
  if (!options.includeInactive) {
    filter.isActive = true;
  }
  if (options.featuredOnly) {
    filter.isFeatured = true;
  }
  if (options.category?.trim()) {
    filter.category = new RegExp(`^${escapeRegex(options.category.trim())}$`, "i");
  }
  if (options.subCategory?.trim()) {
    filter.subCategory = new RegExp(`^${escapeRegex(options.subCategory.trim())}$`, "i");
  }
  if (options.brand?.trim()) {
    filter.brand = new RegExp(`^${escapeRegex(options.brand.trim())}$`, "i");
  }
  if (options.minPrice !== undefined || options.maxPrice !== undefined) {
    const priceFilter: Record<string, number> = {};
    if (options.minPrice !== undefined && !Number.isNaN(options.minPrice)) {
      priceFilter.$gte = options.minPrice;
    }
    if (options.maxPrice !== undefined && !Number.isNaN(options.maxPrice)) {
      priceFilter.$lte = options.maxPrice;
    }
    if (Object.keys(priceFilter).length > 0) {
      filter.price = priceFilter;
    }
  }
  if (options.search?.trim()) {
    const rx = new RegExp(escapeRegex(options.search.trim()), "i");
    filter.$or = [{ name: rx }, { description: rx }, { brand: rx }, { category: rx }];
  }

  let sortObj: Record<string, 1 | -1> = { createdAt: -1 };
  switch (options.sort) {
    case "price_asc":
      sortObj = { price: 1 };
      break;
    case "price_desc":
      sortObj = { price: -1 };
      break;
    case "rating_desc":
      sortObj = { rating: -1, numReviews: -1 };
      break;
    case "newest":
      sortObj = { createdAt: -1 };
      break;
    case "name":
      sortObj = { name: 1 };
      break;
  }

  const [docs, total] = await Promise.all([
    Product.find(filter).sort(sortObj).skip(skip).limit(limit).lean(),
    Product.countDocuments(filter),
  ]);

  return {
    products: docs.map((d) => serializeProduct(d as unknown as IProductDocument)),
    total,
    page,
    limit,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  };
}

export async function getProductByIdOrSlug(
  idOrSlug: string,
  includeInactive = false
): Promise<ProductDTO | null> {
  await connectToDatabase();
  const baseFilter = includeInactive ? {} : { isActive: true };

  let doc = null;
  if (mongoose.Types.ObjectId.isValid(idOrSlug)) {
    doc = await Product.findOne({ _id: idOrSlug, ...baseFilter }).lean();
  }
  if (!doc) {
    doc = await Product.findOne({
      slug: idOrSlug.toLowerCase(),
      ...baseFilter,
    }).lean();
  }

  return doc ? serializeProduct(doc as unknown as IProductDocument) : null;
}

export async function getRelatedProducts(
  productId: string,
  category: string,
  limit = 4
): Promise<ProductDTO[]> {
  await connectToDatabase();
  const filter: Record<string, unknown> = {
    isActive: true,
    category: new RegExp(`^${escapeRegex(category)}$`, "i"),
  };
  if (mongoose.Types.ObjectId.isValid(productId)) {
    filter._id = { $ne: new mongoose.Types.ObjectId(productId) };
  }

  const docs = await Product.find(filter).sort({ rating: -1 }).limit(limit).lean();
  return docs.map((d) => serializeProduct(d as unknown as IProductDocument));
}

export async function getStoreFilterFacets() {
  await connectToDatabase();
  const [categories, subCategories, brands] = await Promise.all([
    Product.distinct("category", { isActive: true }),
    Product.distinct("subCategory", { isActive: true }),
    Product.distinct("brand", { isActive: true }),
  ]);

  return {
    categories: (categories as string[]).filter(Boolean).sort(),
    subCategories: (subCategories as string[]).filter(Boolean).sort(),
    brands: (brands as string[]).filter(Boolean).sort().slice(0, 30),
  };
}

export async function getCategoryTree() {
  await connectToDatabase();
  const rows = await Product.aggregate<{
    _id: string;
    count: number;
    subCategories: string[];
    image?: string;
  }>([
    { $match: { isActive: true } },
    { $sort: { createdAt: -1 } },
    {
      $group: {
        _id: "$category",
        count: { $sum: 1 },
        subCategories: { $addToSet: "$subCategory" },
        image: { $first: { $arrayElemAt: ["$images", 0] } },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  return rows.map((r) => ({
    name: r._id,
    slug: slugify(r._id),
    count: r.count,
    subCategories: r.subCategories.filter(Boolean).sort(),
    image: r.image || "",
  }));
}

export async function createProduct(input: {
  name: string;
  description: string;
  price: number;
  stock: number;
  category: string;
  subCategory: string;
  brand: string;
  images: string[];
  variants: string[];
  isFeatured?: boolean;
  isActive?: boolean;
}) {
  await connectToDatabase();
  const baseSlug = slugify(input.name);
  const existing = await Product.findOne({ slug: baseSlug }).select("_id").lean();
  const slug = existing ? `${baseSlug}-${Date.now().toString(36)}` : baseSlug;

  const doc = await Product.create({
    ...input,
    slug,
  });
  return serializeProduct(doc);
}

export async function updateProduct(
  id: string,
  input: Partial<{
    name: string;
    description: string;
    price: number;
    stock: number;
    category: string;
    subCategory: string;
    brand: string;
    images: string[];
    variants: string[];
    isFeatured: boolean;
    isActive: boolean;
  }>
) {
  await connectToDatabase();
  if (!mongoose.Types.ObjectId.isValid(id)) return null;

  const doc = await Product.findByIdAndUpdate(
    id,
    { $set: input },
    { returnDocument: "after" }
  );
  return doc ? serializeProduct(doc) : null;
}

export async function deleteOrArchiveProduct(id: string) {
  await connectToDatabase();
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return { deleted: false, archived: false, notFound: true };
  }

  const hasOrders = await Order.exists({ "items.product": id });
  if (hasOrders) {
    const updated = await Product.findByIdAndUpdate(
      id,
      { $set: { isActive: false } },
      { returnDocument: "after" }
    );
    return {
      deleted: false,
      archived: Boolean(updated),
      notFound: !updated,
    };
  }

  const deleted = await Product.findByIdAndDelete(id);
  return {
    deleted: Boolean(deleted),
    archived: false,
    notFound: !deleted,
  };
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
