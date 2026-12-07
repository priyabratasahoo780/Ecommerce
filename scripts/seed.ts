import fs from "node:fs";
import path from "node:path";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import User from "../src/models/User";
import Product from "../src/models/Product";
import Order from "../src/models/Order";
import Review from "../src/models/Review";
import RevenueEntry from "../src/models/RevenueEntry";

function loadEnvLocal() {
  const envPath = path.join(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) return;
  const content = fs.readFileSync(envPath, "utf-8");
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIndex = trimmed.indexOf("=");
    if (eqIndex === -1) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    let value = trimmed.slice(eqIndex + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (!process.env[key]) {
      process.env[key] = value;
    }
  }
}

interface RawProductJson {
  id: number;
  name: string;
  slug: string;
  description: string;
  price: number | boolean;
  stock: number;
  category: string;
  subcategory?: string;
  brand?: string;
  image?: string;
  isFeatured?: boolean;
  isActive?: boolean;
}

interface NormalizedProductSeed {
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
  isFeatured: boolean;
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function getVariantsForCategory(category: string, subCategory: string): string[] {
  const cat = category.toLowerCase();
  const sub = subCategory.toLowerCase();
  if (cat === "electronics" && (sub.includes("mobile") || sub.includes("phone"))) {
    return ["128GB", "256GB", "512GB"];
  }
  if (cat === "electronics" || cat === "gaming") {
    return ["Black", "Silver", "Space Gray"];
  }
  if (cat === "clothing") {
    return ["S", "M", "L", "XL"];
  }
  if (cat === "footwear") {
    return ["7", "8", "9", "10", "11"];
  }
  if (cat === "beauty" || cat === "food" || cat === "health") {
    return ["Regular", "Value Pack"];
  }
  return ["Standard"];
}

function normalizePrice(rawPrice: number | boolean, id: number, category: string): number {
  if (typeof rawPrice === "number" && rawPrice > 0) {
    return Math.round(rawPrice * 100) / 100;
  }
  const cat = category.toLowerCase();
  const base =
    cat === "electronics" || cat === "furniture" || cat === "home appliances"
      ? 149
      : cat === "footwear" || cat === "clothing" || cat === "fitness"
      ? 39
      : 19;
  const computed = base + ((id * 13) % 180) + 0.99;
  return Math.round(computed * 100) / 100;
}

function mapDummyCategory(rawCat: string): { category: string; subCategory: string } {
  const c = rawCat.toLowerCase();
  if (c === "mens-shirts" || c === "womens-dresses" || c === "tops") {
    return { category: "Clothing", subCategory: c };
  }
  if (c === "mens-shoes" || c === "womens-shoes") {
    return { category: "Footwear", subCategory: c };
  }
  if (
    c === "mens-watches" ||
    c === "womens-watches" ||
    c === "womens-bags" ||
    c === "womens-jewellery" ||
    c === "sunglasses"
  ) {
    return { category: "Accessories", subCategory: c };
  }
  if (c === "smartphones") {
    return { category: "Electronics", subCategory: "mobile" };
  }
  if (c === "laptops" || c === "tablets" || c === "mobile-accessories") {
    return { category: "Electronics", subCategory: c };
  }
  if (c === "beauty" || c === "skin-care" || c === "fragrances") {
    return { category: "Beauty", subCategory: c };
  }
  if (c === "sports-accessories") {
    return { category: "Sports", subCategory: "sports-gear" };
  }
  if (c === "home-decoration" || c === "kitchen-accessories") {
    return { category: "Home", subCategory: c };
  }
  if (c === "furniture") {
    return { category: "Furniture", subCategory: "living-room" };
  }
  if (c === "motorcycle" || c === "vehicle") {
    return { category: "Automotive", subCategory: c };
  }
  if (c === "groceries") {
    return { category: "Food", subCategory: "groceries" };
  }
  return {
    category: c.charAt(0).toUpperCase() + c.slice(1),
    subCategory: c,
  };
}

function mapFakeStoreCategory(rawCat: string): { category: string; subCategory: string } {
  const c = rawCat.toLowerCase();
  if (c === "men's clothing") return { category: "Clothing", subCategory: "mens-apparel" };
  if (c === "women's clothing") return { category: "Clothing", subCategory: "womens-apparel" };
  if (c === "jewelery") return { category: "Accessories", subCategory: "jewelry" };
  if (c === "electronics") return { category: "Electronics", subCategory: "devices" };
  return { category: "General", subCategory: slugify(c) || "general" };
}

interface DummyJsonItem {
  id: number;
  title: string;
  description: string;
  price: number;
  stock?: number;
  category: string;
  brand?: string;
  images?: string[];
  thumbnail?: string;
}

async function fetchDummyJsonProducts(): Promise<NormalizedProductSeed[]> {
  try {
    const res = await fetch("https://dummyjson.com/products?limit=200", {
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return [];
    const data = (await res.json()) as { products?: DummyJsonItem[] };
    const items = data.products || [];

    return items
      .map((item) => {
        const mapped = mapDummyCategory(item.category || "general");
        const imgs = Array.from(
          new Set(
            [...(item.images || []), item.thumbnail || ""].filter(
              (u) => typeof u === "string" && u.startsWith("http")
            )
          )
        );
        if (imgs.length === 0 || !item.title) return null;

        const isFashionOrTech =
          mapped.category === "Clothing" ||
          mapped.category === "Electronics" ||
          mapped.category === "Footwear";

        return {
          name: item.title.trim(),
          slug: slugify(`${item.title}-${mapped.subCategory}-${item.id}`),
          description: item.description || item.title,
          price: Math.max(1, Math.round(Number(item.price || 19.99) * 100) / 100),
          stock: Math.max(5, Number(item.stock) || 24),
          category: mapped.category,
          subCategory: mapped.subCategory,
          brand: item.brand?.trim() || "NovaMart Select",
          images: imgs,
          variants: getVariantsForCategory(mapped.category, mapped.subCategory),
          isFeatured: isFashionOrTech && imgs.length >= 2 && item.id % 4 === 0,
        };
      })
      .filter((p): p is NormalizedProductSeed => Boolean(p));
  } catch (err) {
    console.warn("DummyJSON API fetch skipped:", err instanceof Error ? err.message : err);
    return [];
  }
}

interface FakeStoreItem {
  id: number;
  title: string;
  description: string;
  price: number;
  category: string;
  image: string;
}

async function fetchFakeStoreProducts(): Promise<NormalizedProductSeed[]> {
  try {
    const res = await fetch("https://fakestoreapi.com/products", {
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return [];
    const items = (await res.json()) as FakeStoreItem[];
    return items
      .map((item) => {
        if (!item.title || !item.image) return null;
        const mapped = mapFakeStoreCategory(item.category || "general");
        return {
          name: item.title.trim(),
          slug: slugify(`fs-${item.title}-${item.id}`),
          description: item.description || item.title,
          price: Math.max(1, Math.round(Number(item.price || 24.99) * 100) / 100),
          stock: 18 + (item.id % 25),
          category: mapped.category,
          subCategory: mapped.subCategory,
          brand: mapped.category === "Clothing" ? "UrbanThreads" : "NovaMart Studio",
          images: [item.image],
          variants: getVariantsForCategory(mapped.category, mapped.subCategory),
          isFeatured: mapped.category === "Clothing" && item.id % 3 === 0,
        };
      })
      .filter((p): p is NormalizedProductSeed => Boolean(p));
  } catch (err) {
    console.warn("FakeStore API fetch skipped:", err instanceof Error ? err.message : err);
    return [];
  }
}

async function fetchOptionalExtraApiProducts(): Promise<NormalizedProductSeed[]> {
  const customUrl = process.env.EXTRA_PRODUCTS_API_URL?.trim();
  if (!customUrl) return [];

  try {
    const headers: Record<string, string> = {};
    const apiKey = process.env.EXTERNAL_PRODUCTS_API_KEY?.trim();
    if (apiKey) {
      headers["x-api-key"] = apiKey;
      headers["Authorization"] = `Bearer ${apiKey}`;
    }

    const res = await fetch(customUrl, {
      headers,
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return [];

    const payload = (await res.json()) as
      | Array<Record<string, unknown>>
      | { products?: Array<Record<string, unknown>> };
    const list = Array.isArray(payload) ? payload : payload.products || [];

    return list
      .map((raw, idx) => {
        const title = String(raw.title || raw.name || "").trim();
        const cat = String(raw.category || "General").trim();
        const sub = slugify(String(raw.subCategory || raw.subcategory || "general"));
        const rawImgs = Array.isArray(raw.images)
          ? raw.images.map(String)
          : raw.image
          ? [String(raw.image)]
          : [];
        const imgs = Array.from(new Set(rawImgs.filter((u) => u.startsWith("http"))));
        if (!title || imgs.length === 0) return null;

        return {
          name: title,
          slug: slugify(`ext-${title}-${idx}`),
          description: String(raw.description || title),
          price: Math.max(1, Math.round(Number(raw.price || 29.99) * 100) / 100),
          stock: Math.max(5, Number(raw.stock || 20)),
          category: cat.charAt(0).toUpperCase() + cat.slice(1),
          subCategory: sub || "general",
          brand: String(raw.brand || "NovaMart Partner"),
          images: imgs,
          variants: getVariantsForCategory(cat, sub),
          isFeatured: false,
        };
      })
      .filter((p): p is NormalizedProductSeed => Boolean(p));
  } catch (err) {
    console.warn("Extra API fetch skipped:", err instanceof Error ? err.message : err);
    return [];
  }
}

async function main() {
  loadEnvLocal();
  const uri = process.env.MONGODB_URI || process.env.DB_URL;
  if (!uri) {
    throw new Error("MONGODB_URI is not set in .env.local or environment");
  }

  await mongoose.connect(uri);
  console.log("Connected to MongoDB");

  const adminPassword = await bcrypt.hash("Admin1234!", 10);
  const userPassword = await bcrypt.hash("User1234!", 10);

  const admin = await User.findOneAndUpdate(
    { email: "admin@novamart.com" },
    {
      $set: {
        name: "Store Admin",
        email: "admin@novamart.com",
        password: adminPassword,
        role: "ADMIN",
      },
    },
    { upsert: true, new: true }
  );

  const demoUser = await User.findOneAndUpdate(
    { email: "user@novamart.com" },
    {
      $set: {
        name: "Alex Rivera",
        email: "user@novamart.com",
        password: userPassword,
        role: "USER",
      },
    },
    { upsert: true, new: true }
  );

  const [dummyProducts, fakeStoreProducts, extraApiProducts] = await Promise.all([
    fetchDummyJsonProducts(),
    fetchFakeStoreProducts(),
    fetchOptionalExtraApiProducts(),
  ]);

  const jsonPath = path.join(process.cwd(), "scripts", "product.json");
  const rawItems = JSON.parse(fs.readFileSync(jsonPath, "utf-8")) as RawProductJson[];

  const jsonNormalized: NormalizedProductSeed[] = [];
  const sortedJson = [...rawItems].sort((a, b) => {
    const aPriority =
      a.category === "Clothing" || a.category === "Electronics" ? 0 : 1;
    const bPriority =
      b.category === "Clothing" || b.category === "Electronics" ? 0 : 1;
    if (aPriority !== bPriority) return aPriority - bPriority;
    return Number(Boolean(b.isActive)) - Number(Boolean(a.isActive));
  });

  const jsonPerCatCap = new Map<string, number>();
  for (const item of sortedJson) {
    if (!item.name || !item.slug || item.isActive === false || !item.image) {
      continue;
    }
    const cat = item.category || "General";
    const cap = cat === "Clothing" || cat === "Electronics" ? 12 : 6;
    const currentCount = jsonPerCatCap.get(cat) ?? 0;
    if (currentCount >= cap) continue;
    jsonPerCatCap.set(cat, currentCount + 1);

    const subCategory = item.subcategory || "general";
    jsonNormalized.push({
      name: item.name.trim(),
      slug: item.slug.toLowerCase(),
      description: item.description || item.name,
      price: normalizePrice(item.price, item.id, cat),
      stock: Math.max(3, Number(item.stock) || 15),
      category: cat,
      subCategory,
      brand: item.brand || "NovaMart",
      images: [item.image],
      variants: getVariantsForCategory(cat, subCategory),
      isFeatured: Boolean(item.isFeatured),
    });
  }

  const combinedCandidates = [
    ...dummyProducts,
    ...fakeStoreProducts,
    ...extraApiProducts,
    ...jsonNormalized,
  ];

  const deduped: NormalizedProductSeed[] = [];
  const seenSlugs = new Set<string>();
  const seenNames = new Set<string>();
  const seenPrimaryImages = new Set<string>();

  for (const candidate of combinedCandidates) {
    const cleanNameKey = candidate.name.toLowerCase().replace(/\s+/g, " ").trim();
    const cleanSlugKey = candidate.slug.toLowerCase().trim();
    const primaryImg = (candidate.images[0] || "").split("?")[0].trim();

    if (
      !cleanNameKey ||
      !cleanSlugKey ||
      !primaryImg ||
      seenSlugs.has(cleanSlugKey) ||
      seenNames.has(cleanNameKey) ||
      seenPrimaryImages.has(primaryImg)
    ) {
      continue;
    }

    seenSlugs.add(cleanSlugKey);
    seenNames.add(cleanNameKey);
    seenPrimaryImages.add(primaryImg);
    deduped.push(candidate);
  }

  async function isImageReachable(url: string): Promise<boolean> {
    try {
      const head = await fetch(url, {
        method: "HEAD",
        signal: AbortSignal.timeout(4500),
      });
      if (head.ok) return true;
      if (head.status === 405) {
        const getRes = await fetch(url, {
          headers: { Range: "bytes=0-0" },
          signal: AbortSignal.timeout(4500),
        });
        return getRes.ok;
      }
      return false;
    } catch {
      return false;
    }
  }

  const selected: NormalizedProductSeed[] = [];
  for (let i = 0; i < deduped.length; i += 25) {
    const batch = deduped.slice(i, i + 25);
    const checks = await Promise.all(
      batch.map((item) => isImageReachable(item.images[0]))
    );
    batch.forEach((item, idx) => {
      if (checks[idx]) {
        selected.push(item);
      }
    });
  }

  const hasMobile = selected.some(
    (p) =>
      p.category.toLowerCase() === "electronics" &&
      p.subCategory.toLowerCase().includes("mobile")
  );
  if (!hasMobile) {
    selected.unshift({
      name: "NovaPhone 15 Pro",
      slug: "novaphone-15-pro",
      description: "Flagship 5G smartphone with OLED display and pro camera system.",
      price: 899.99,
      stock: 25,
      category: "Electronics",
      subCategory: "mobile",
      brand: "NovaTech",
      images: [
        "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=600&h=600&fit=crop&auto=format&q=80",
      ],
      variants: ["128GB", "256GB", "512GB"],
      isFeatured: true,
    });
  }

  const [orderProductIds, reviewProductIds] = await Promise.all([
    Order.distinct("items.product"),
    Review.distinct("product"),
  ]);
  const protectedIds = new Set(
    [...orderProductIds, ...reviewProductIds].map((id) => String(id))
  );
  const selectedSlugsSet = new Set(selected.map((s) => s.slug));

  await Product.deleteMany({
    _id: { $nin: Array.from(protectedIds).map((id) => new mongoose.Types.ObjectId(id)) },
    slug: { $nin: Array.from(selectedSlugsSet) },
  });

  if (protectedIds.size > 0) {
    const fallbackImg =
      "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=400&fit=crop&auto=format&q=80";
    const protectedDocs = await Product.find({
      _id: { $in: Array.from(protectedIds).map((id) => new mongoose.Types.ObjectId(id)) },
    });
    for (const pDoc of protectedDocs) {
      const ok = pDoc.images?.[0] ? await isImageReachable(pDoc.images[0]) : false;
      if (!ok) {
        pDoc.images = [fallbackImg];
        await pDoc.save();
      }
    }
  }

  const orderedSelected = [...selected].sort(
    (a, b) => a.images.length - b.images.length
  );
  const baseTimestamp = Date.now() - orderedSelected.length * 1000;

  const bulkOps = orderedSelected.map((item, idx) => ({
    updateOne: {
      filter: { slug: item.slug },
      update: {
        $set: {
          name: item.name,
          description: item.description,
          price: item.price,
          category: item.category,
          subCategory: item.subCategory,
          brand: item.brand,
          images: item.images,
          variants: item.variants,
          isFeatured: item.isFeatured,
          isActive: true,
          createdAt: new Date(baseTimestamp + idx * 1000),
        },
        $setOnInsert: {
          slug: item.slug,
          stock: item.stock,
          rating: 0,
          numReviews: 0,
        },
      },
      upsert: true,
    },
  }));

  if (bulkOps.length > 0) {
    await Product.bulkWrite(bulkOps);
  }

  const existingOrders = await Order.countDocuments();
  if (existingOrders === 0) {
    const sampleProducts = await Product.find({ isActive: true }).limit(2);
    if (sampleProducts.length > 0) {
      const p0 = sampleProducts[0];
      const subtotal = Math.round(p0.price * 2 * 100) / 100;
      const shippingFee = subtotal >= 50 ? 0 : 5.99;
      const total = Math.round((subtotal + shippingFee) * 100) / 100;

      const deliveredOrder = await Order.create({
        orderNumber: "ORD-SEED-1001",
        user: demoUser._id,
        items: [
          {
            product: p0._id,
            name: p0.name,
            image: p0.images[0] || "",
            price: p0.price,
            variant: p0.variants[0] || "Standard",
            quantity: 2,
          },
        ],
        shippingAddress: {
          fullName: "Alex Rivera",
          phone: "9876543210",
          addressLine: "42 Market Street",
          city: "Bengaluru",
          state: "Karnataka",
          pincode: "560001",
        },
        subtotal,
        shippingFee,
        total,
        paymentMethod: "COD",
        status: "DELIVERED",
        deliveredAt: new Date(),
        statusHistory: [
          {
            status: "PENDING",
            changedBy: demoUser._id,
            role: "USER",
            note: "Order placed",
            changedAt: new Date(Date.now() - 1000 * 60 * 60 * 5),
          },
          {
            status: "CONFIRMED",
            changedBy: admin._id,
            role: "ADMIN",
            note: "Confirmed by admin",
            changedAt: new Date(Date.now() - 1000 * 60 * 60 * 4),
          },
          {
            status: "SHIPPED",
            changedBy: admin._id,
            role: "ADMIN",
            note: "Dispatched via courier",
            changedAt: new Date(Date.now() - 1000 * 60 * 60 * 2),
          },
          {
            status: "DELIVERED",
            changedBy: admin._id,
            role: "ADMIN",
            note: "Delivered to customer",
            changedAt: new Date(),
          },
        ],
      });

      await RevenueEntry.create({
        order: deliveredOrder._id,
        type: "SALE",
        amount: total,
      });

      await Review.findOneAndUpdate(
        { product: p0._id, user: demoUser._id },
        {
          $set: {
            rating: 5,
            comment: "Excellent build quality and fast delivery!",
          },
        },
        { upsert: true }
      );

      p0.rating = 5;
      p0.numReviews = 1;
      await p0.save();
    }
  }

  const clothingCount = selected.filter((p) => p.category === "Clothing").length;
  const multiAngleCount = selected.filter((p) => p.images.length >= 2).length;
  console.log(
    `Seeded ${selected.length} unique products (${clothingCount} Clothing, ${multiAngleCount} multi-angle items), Admin (admin@novamart.com / Admin1234!), and User (user@novamart.com / User1234!).`
  );
  await mongoose.disconnect();
}

main().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
