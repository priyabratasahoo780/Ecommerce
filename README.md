<div align="center">

# NovaMart — Full-Stack Next.js E-Commerce Web App

**A responsive, full-stack e-commerce storefront and admin control center built inside one Next.js 16 App Router codebase.**

![Next.js](https://img.shields.io/badge/Next.js-16.3.8-black?logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?logo=tailwindcss&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-47A248?logo=mongodb&logoColor=white)
![Zustand](https://img.shields.io/badge/State-Zustand-443E38)
![Auth.js](https://img.shields.io/badge/Auth.js-v5_Credentials_%2B_Google-7C3AED)

[Features](#features) · [Tech Stack](#tech-stack) · [Setup](#setup--environment-variables) · [Order Workflow](#order-status-transition-table) · [Architecture](#state-management-architecture) · [Deploy](#deployment-vercel--mongodb-atlas)

</div>

---

## Features

### 1. Storefront (User Side)

| # | Feature | Route(s) | Key Highlights |
| :-: | :--- | :--- | :--- |
| 1 | **Home & Merchandising** | `/` | Hero search banner, value strip, top categories, Featured Spotlight, and New Arrivals (ISR `60s`) |
| 2 | **Catalog Filtering & Search** | `/products` | URL-synced sidebar filters (keyword, category, subcategory, brand, price range), instant sort, removable filter chips, numbered pagination |
| 3 | **Departments Directory** | `/categories`, `/categories/[...slug]` | Live department/subcategory search filter and nested category browsing with quick subcategory tabs |
| 4 | **360° & Multi-Angle Viewer** | `/products/[id]` | Vertical angle thumbnail rail, interactive `360° View` drag/slider/auto-spin turntable, hover zoom, fullscreen lightbox, variants, Suspense reviews & related items |
| 5 | **Cart & Wishlist Persistence** | `/cart`, `/wishlist` | Zustand `persist` (`localStorage`) for guests, hydration-safe badges, `$50` free-shipping progress bar, sticky order summary |
| 6 | **Auto Cart Sync on Login** | `/login`, `/api/cart` | Merges guest `localStorage` items into MongoDB (`mode: "merge"`), caps to live stock, clears local cache on sign-out |
| 7 | **Cash on Delivery Checkout** | `/checkout` | React Hook Form + Zod; server action validates DB cart & stock, computes server totals, decrements stock atomically, redirects to `/orders/[id]/success` |
| 8 | **Order Tracking & Returns** | `/orders`, `/orders/[id]` | Status filter tabs, `statusHistory` timeline, user cancellation (`PENDING`/`CONFIRMED` with reason), 7-day return requests (`DELIVERED`) |
| 9 | **Verified Buyer Reviews** | `/products/[id]` | Only buyers with a `DELIVERED` order can create, edit, or delete their review; recalculates product rating & revalidates cache |

### 2. Admin Panel (`/admin`)

| # | Module | Route(s) | Capabilities |
| :-: | :--- | :--- | :--- |
| 1 | **Protected Admin Workspace** | `/admin/*` | Collapsible mobile drawer + sticky dark desktop sidebar, visually distinct UI, strict `ADMIN` role checks in layout, actions & APIs |
| 2 | **Dashboard & Revenue Ledger** | `/admin` | MongoDB aggregations for order status counts, `RevenueEntry` metrics (**Today**, **Yesterday**, **This Week**, **Last Week**, **This Month**, **Total**), recent orders, low-stock alerts (`stock <= 5`) |
| 3 | **Order Management** | `/admin/orders`, `/admin/orders/[id]` | Defaults to `PENDING`, status filter tabs, search by order number or customer email, pagination, state-machine-enforced transitions |
| 4 | **Product CRUD** | `/admin/products`, `new`, `[id]/edit` | React Hook Form + Zod product forms, category/search filters, soft archive (`isActive: false`) if ordered, `revalidatePath()` updates |
| 5 | **Users & Reviews Moderation** | `/admin/users`, `/admin/reviews` | User directory with order counts; moderate/delete reviews with automatic rating recalculation |

---

## Tech Stack

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Framework** | Next.js 16.3.8 (App Router), React 19 | Server Components, Streaming Suspense, Route Handlers, Server Actions, Static/ISR/Dynamic rendering |
| **Language & Styling** | TypeScript 5, Tailwind CSS v4 | End-to-end type safety and responsive mobile-first UI |
| **Database** | MongoDB + Mongoose 9 | Models (`User`, `Product`, `Cart`, `Order`, `Review`, `RevenueEntry`), indexes & aggregations |
| **Authentication** | Auth.js v5 (`next-auth@beta`) | Email & Password Credentials (`bcryptjs`) + Google OAuth (`JWT` session carrying `userId` and `role`) |
| **Client State** | Zustand 5 (`persist` middleware) | Persistent guest cart & wishlist in `localStorage` |
| **Forms & Validation** | React Hook Form + Zod | Shared client/server validation schemas in `src/lib/validations/` |

---

## Project Structure

Everything lives inside one unified Next.js codebase (no separate external `backend/` folder).

| Directory | Responsibility |
| :--- | :--- |
| `src/app/(store)/` | Public storefront pages (`/`, `/products`, `/categories`, `/cart`, `/about`, `/contact`, `/terms`) |
| `src/app/(auth)/` | Guest-only authentication pages (`/login`, `/register`) |
| `src/app/(account)/` | Protected customer routes (`/account`, `/checkout`, `/orders`, `/wishlist`) |
| `src/app/admin/` | Protected admin workspace (`/admin`, `/admin/orders`, `/admin/products`, `/admin/users`, `/admin/reviews`, `/admin/access-denied`) |
| `src/app/api/` | REST Route Handlers (`/api/auth`, `/api/products`, `/api/cart`, `/api/orders`, `/api/admin/stats`) |
| `src/actions/` | Next.js Server Actions (`auth`, `cart`, `order`, `product`, `review`) |
| `src/components/` | UI components organized by domain (`account`, `admin`, `auth`, `cart`, `orders`, `providers`, `store`, `ui`) |
| `src/lib/` | `mongodb.ts`, `auth-helpers.ts`, `order-status.ts`, `date-ranges.ts`, `cart-utils.ts`, `format.ts`, `services/`, `validations/`, `stores/` |
| `src/models/` | Mongoose schemas (`User`, `Product`, `Cart`, `Order`, `Review`, `RevenueEntry`) |
| `scripts/` | `product.json` + `seed.ts` (imports unique multi-angle catalog & creates seeded accounts) |

<details>
<summary>Expand full directory tree</summary>

```text
src/
├── app/
│   ├── (store)/        # page.tsx, layout.tsx, products/, categories/, cart/, about/, contact/, terms/
│   ├── (auth)/         # login/, register/
│   ├── (account)/      # layout.tsx, account/, checkout/, orders/, wishlist/
│   ├── admin/          # layout.tsx, page.tsx, orders/, products/, users/, reviews/
│   ├── api/            # auth/[...nextauth]/, products/, cart/, orders/, admin/stats/
│   ├── globals.css
│   └── layout.tsx
├── actions/            # auth.actions.ts, cart.actions.ts, order.actions.ts, product.actions.ts, review.actions.ts
├── components/         # account/, admin/, auth/, cart/, orders/, providers/, store/, ui/
├── hooks/              # use-cart-actions.ts
├── lib/                # mongodb.ts, auth-helpers.ts, order-status.ts, date-ranges.ts, cart-utils.ts, format.ts, services/, validations/, stores/
├── models/             # User.ts, Product.ts, Cart.ts, Order.ts, Review.ts, RevenueEntry.ts
├── types/              # index.ts, next-auth.d.ts
└── auth.ts
scripts/
├── product.json
└── seed.ts
```

</details>

---

## Setup & Environment Variables

### 1. Environment Variables (`.env.local` / Vercel Settings)

| Variable | Required | Description |
| :--- | :-: | :--- |
| `MONGODB_URI` | Yes | MongoDB local or MongoDB Atlas connection string |
| `AUTH_SECRET` | Yes | Random 32+ character secret (`openssl rand -base64 32`) |
| `AUTH_GOOGLE_ID` | For Google OAuth | Google Cloud OAuth 2.0 Client ID (refer to `.env.example`) |
| `AUTH_GOOGLE_SECRET` | For Google OAuth | Google Cloud OAuth 2.0 Client Secret (refer to `.env.example`) |
| `NEXT_PUBLIC_STORE_NAME` | No | Public storefront brand name (defaults to `NovaMart`) |
| `EXTRA_PRODUCTS_API_URL` | No | Optional extra product API URL used only by `scripts/seed.ts` |
| `EXTERNAL_PRODUCTS_API_KEY` | No | Optional API key header for `EXTRA_PRODUCTS_API_URL` |

### 2. Commands

| Step | Command | Purpose |
| :-: | :--- | :--- |
| 1 | `npm install` | Install all project dependencies |
| 2 | `npm run seed` | Seed MongoDB with deduplicated multi-angle products + test Admin/User accounts |
| 3 | `npm run dev` | Run Next.js development server (`http://localhost:3000`) |
| 4 | `npm run lint && npx tsc --noEmit` | Run ESLint and TypeScript type checking |
| 5 | `npm run build` | Build production Next.js bundle |

### 3. Test Accounts (Seeded)

| Role | Email | Password | Access |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin@novamart.com` | `Admin1234!` | Full Storefront + `/admin` Dashboard, Orders, Products, Users, Reviews |
| **Customer** | `user@novamart.com` | `User1234!` | Storefront, Cart, Wishlist, Checkout, Orders, Verified Reviews |

---

## Rendering Strategy & API Endpoints

### Page Rendering Modes

| Route(s) | Strategy | Notes |
| :--- | :--- | :--- |
| `/`, `/categories` | **ISR** (`60s`) | Cached with graceful build fallbacks & on-demand revalidation |
| `/about`, `/contact`, `/terms`, `/cart` | **Static / CSR** | Static shell; `/cart` reads hydrated Zustand state |
| `/products`, `/categories/[...slug]`, `/products/[id]` | **Dynamic / SSG + ISR** | Supports query params; `/products/[id]` uses `generateStaticParams` + Suspense |
| `/checkout`, `/orders/*`, `/wishlist`, `/account` | **Dynamic** | Protected by `getSessionUser()` in `(account)/layout.tsx` and `requireUser()` per page (`callbackUrl=<current path>`) |
| `/admin/*` | **Dynamic** | Protected by `ADMIN` checks in `admin/layout.tsx`, `requireAdmin()` per page, and `/admin/access-denied` |

### API Route Handlers

| Endpoint | Methods | Authorization |
| :--- | :--- | :--- |
| `/api/auth/[...nextauth]` | `GET`, `POST` | Auth.js Credentials & Google OAuth endpoints |
| `/api/products` | `GET`, `POST` | Public `GET` · Admin `POST` |
| `/api/products/[id]` | `GET`, `PUT`, `PATCH`, `DELETE` | Public `GET` · Admin mutations (`204` on hard delete) |
| `/api/products/[id]/reviews` | `GET` | Public product reviews |
| `/api/cart` | `GET`, `PUT` | Logged-in user only (`merge` / `replace`) |
| `/api/orders` | `GET` | User → own orders · Admin → all orders |
| `/api/orders/[id]` | `GET`, `PATCH` | `GET`: Owner or Admin · `PATCH`: State-machine validated status transitions |
| `/api/admin/stats` | `GET` | Admin only |

---

## Order Status Transition Table

All allowed state changes live in `src/lib/order-status.ts` and are enforced on both the server (returning `409` on invalid transitions) and the UI:

| From | To | Allowed Actor | Reason Required | Side Effects |
| :--- | :--- | :--- | :-: | :--- |
| `PENDING` | `CONFIRMED` | Admin | No | Appends `statusHistory` |
| `PENDING` | `REJECTED` | Admin | Yes | Restores item stock |
| `PENDING` | `CANCELLED` | User or Admin | Yes | Restores item stock |
| `CONFIRMED` | `SHIPPED` | Admin | No | Appends `statusHistory` |
| `CONFIRMED` | `REJECTED` | Admin | Yes | Restores item stock |
| `CONFIRMED` | `CANCELLED` | User or Admin | Yes | Restores item stock |
| `SHIPPED` | `DELIVERED` | Admin | No | Sets `deliveredAt`, creates `SALE` entry |
| `DELIVERED` | `RETURN_REQUESTED` | User (≤ 7 days) | Yes | Validates return window |
| `RETURN_REQUESTED` | `RETURNED` | Admin | Yes | Restores item stock, creates `REFUND` entry |
| `RETURN_REQUESTED` | `RETURN_REJECTED` | Admin | Yes | Appends `statusHistory` |

> Terminal statuses (`CANCELLED`, `REJECTED`, `RETURNED`, `RETURN_REJECTED`) permit no further transitions.

---

## Revenue Ledger Rules (`RevenueEntry`)

| Event | Ledger Type | Amount | Impact |
| :--- | :--- | :--- | :--- |
| Order marked `DELIVERED` | `SALE` | `+order.total` | Increases **Today / Week / Month / Total** revenue |
| Return marked `RETURNED` | `REFUND` | `-order.total` | Deducts refund from ledger revenue |
| `PENDING`, `CONFIRMED`, `SHIPPED`, `CANCELLED`, `REJECTED` | — | `$0.00` | Cash on Delivery orders count only after delivery |

---

## State Management Architecture

| Topic | Architectural Decision |
| :--- | :--- |
| **Why Zustand for Cart & Wishlist** | Provides instant cross-component updates across Navbar badges, Product Cards, Product Details, and `/cart`, backed by `localStorage` via `persist`. |
| **Why No Context Provider Is Needed** | Stores export module-level hooks (`useCartStore`, `useWishlistStore`); components subscribe directly to slices, avoiding provider boilerplate. Hydration mismatches are avoided using `hasHydrated`. |
| **Why Local UI State Stays Local** | Transient states (dropdowns, 360° angle/zoom, lightbox modal, quantity pickers, loading/error banners) remain isolated in `useState` / React Hook Form. |
| **Source of Truth for Prices & Stock** | MongoDB is always authoritative — `placeOrderFromDbCart` and `mergeOrSetUserCart` recompute totals and validate live stock on the server. |
| **Login Cart Sync Flow** | `CartSync` calls `PUT /api/cart` (`mode: "merge"`) on sign-in, syncs edits via `mode: "replace"` while authenticated, and clears `localStorage` on logout while preserving the DB cart. |

---

## Deployment (Vercel + MongoDB Atlas)

| Step | Action |
| :-: | :--- |
| 1 | Push repository to GitHub and import into **Vercel** (`Framework Preset: Next.js`). |
| 2 | Add `MONGODB_URI`, `AUTH_SECRET`, `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET`, and `NEXT_PUBLIC_STORE_NAME=NovaMart` in **Vercel → Settings → Environment Variables**. |
| 3 | Whitelist access in **MongoDB Atlas Network Access** and run `npm run seed` once against the Atlas URI. |
| 4 | Deploy — SSR, ISR (`60s`), Server Actions, and `/api/*` routes run natively on Vercel. |
