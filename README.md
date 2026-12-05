# NovaMart — Full-Stack Next.js E-Commerce Web App

A full-stack, mobile-responsive e-commerce storefront and admin control center built inside a single **Next.js 16 (App Router)** project with **TypeScript**, **Tailwind CSS v4**, **MongoDB + Mongoose**, **Auth.js (NextAuth v5)**, **Zustand**, **React Hook Form**, and **Zod**.

---

## Features

### Storefront (User Side)
- **Home & Merchandising (`/`)**: Editorial hero search banner, value pillars strip, department showcase, Featured Picks spotlight, and New Arrivals.
- **Catalog Filtering & Search (`/products`)**: URL-synced sidebar filters (keyword search, category, subcategory, brand, min/max price), instant sort selector, removable active filter chips, and numbered server-side pagination.
- **Departments Directory (`/categories`, `/categories/[...slug]`)**: Live department/subcategory filter directory and nested category browsing with quick subcategory tabs.
- **360° & Multi-Angle Product Viewer (`/products/[id]`)**: Amazon/Flipkart-style vertical angle thumbnail rail, interactive `360° View` drag/slider/auto-spin turntable, hover zoom pan, fullscreen lightbox modal, variant & quantity selector, Wishlist toggle, Suspense-streamed verified buyer reviews, and related products.
- **Persistent Cart & Wishlist (`/cart`, `/wishlist`)**: Zustand `persist` middleware stores guest carts and wishlists in `localStorage` with hydration guards, free-shipping progress bar (`$50` threshold), and sticky summary.
- **Automatic Cart Sync on Login**: Signing in merges guest `localStorage` cart items with the user's MongoDB cart via `PUT /api/cart` (`mode: "merge"`), caps at live stock, keeps MongoDB as the authenticated source of truth, and clears local cache on sign-out.
- **Cash on Delivery Checkout (`/checkout`)**: Built with React Hook Form + Zod; server action reads DB cart items, validates active status and live stock, calculates server-side totals, creates a `PENDING` order, decrements stock atomically, clears the cart, and redirects to `/orders/[id]/success`.
- **Order Tracking, Cancellation & Returns (`/orders`, `/orders/[id]`)**: Filter tabs (`All`, `Active`, `Delivered`, `Cancelled`, `Returns`), `statusHistory` timeline, user cancellation for `PENDING`/`CONFIRMED` orders (with reason), and 7-day return requests for `DELIVERED` orders.
- **Verified Buyer Reviews**: Restricted to users with a `DELIVERED` order containing the product; supports creating, editing, and deleting one review per user per product with automatic rating recalculation.

### Admin Panel (`/admin`)
- **Responsive Admin Workspace**: Collapsible mobile drawer navigation + sticky dark desktop sidebar (`Dashboard`, `Orders`, `Products`, `Users`, `Reviews`), visually separated from the storefront and protected by `ADMIN` role checks in layout, actions, and API handlers.
- **Dashboard Analytics (`/admin`)**: MongoDB aggregation stats for orders by status, `RevenueEntry` ledger cards (**Today**, **Yesterday**, **This Week**, **Last Week**, **This Month**, **Total**), recent orders table, low-stock alerts (`stock <= 5`), and total products/customers.
- **Order Management (`/admin/orders`, `/admin/orders/[id]`)**: Defaults to `PENDING` orders, status filter tabs, search by order number or customer email, pagination, and transition-enforced action controls.
- **Product CRUD (`/admin/products`, `/admin/products/new`, `/admin/products/[id]/edit`)**: React Hook Form + Zod product creation/editing, category/keyword filtering, soft archive (`isActive: false`) when referenced by existing orders, and on-demand `revalidatePath()` updates.
- **Users & Reviews (`/admin/users`, `/admin/reviews`)**: Customer directory with order counts and review moderation with automatic product rating recalculation.

---

## Tech Stack

| Area           | Technology                                                        |
| -------------- | ----------------------------------------------------------------- |
| Framework      | Next.js 16.3.8 (App Router), React 19, TypeScript, Tailwind CSS v4 |
| Database       | MongoDB with Mongoose                                             |
| Authentication | Auth.js (`next-auth@beta`) — Email & Password Credentials (`bcryptjs` + JWT) |
| Client State   | Zustand (`persist` middleware for `localStorage`)                 |
| Forms          | React Hook Form + `@hookform/resolvers/zod`, Native forms, Zod    |
| Backend        | Next.js Server Actions + App Router Route Handlers (`src/app/api`) |

---

## Project Folder Structure

All frontend and backend code lives inside this single Next.js repository (no separate external `backend/` folder):

```text
src/
├── app/
│   ├── (store)/
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   ├── products/
│   │   │   ├── layout.tsx
│   │   │   ├── page.tsx
│   │   │   ├── loading.tsx / error.tsx
│   │   │   └── [id]/ (page.tsx, loading.tsx, not-found.tsx)
│   │   ├── categories/ (page.tsx, [...slug]/page.tsx)
│   │   ├── cart/page.tsx
│   │   ├── about/page.tsx
│   │   ├── contact/page.tsx
│   │   └── terms/page.tsx
│   ├── (auth)/
│   │   ├── login/page.tsx
│   │   └── register/page.tsx
│   ├── (account)/
│   │   ├── layout.tsx
│   │   ├── loading.tsx / error.tsx
│   │   ├── account/page.tsx
│   │   ├── checkout/page.tsx
│   │   ├── orders/ (page.tsx, [id]/page.tsx, [id]/not-found.tsx, [id]/success/page.tsx)
│   │   └── wishlist/page.tsx
│   ├── admin/
│   │   ├── layout.tsx
│   │   ├── loading.tsx / error.tsx
│   │   ├── page.tsx
│   │   ├── orders/ (page.tsx, [id]/page.tsx)
│   │   ├── products/ (page.tsx, new/page.tsx, [id]/edit/page.tsx)
│   │   ├── users/page.tsx
│   │   └── reviews/page.tsx
│   ├── api/
│   │   ├── auth/[...nextauth]/route.ts
│   │   ├── products/ (route.ts, [id]/route.ts, [id]/reviews/route.ts)
│   │   ├── cart/route.ts
│   │   ├── orders/ (route.ts, [id]/route.ts)
│   │   └── admin/stats/route.ts
│   ├── globals.css
│   └── layout.tsx
├── actions/              # auth, cart, order, product, review Server Actions
├── components/           # account/, admin/, auth/, cart/, orders/, providers/, store/, ui/
├── hooks/                # use-cart-actions.ts
├── lib/
│   ├── mongodb.ts
│   ├── auth-helpers.ts
│   ├── order-status.ts
│   ├── date-ranges.ts
│   ├── cart-utils.ts
│   ├── format.ts
│   ├── services/         # business logic shared by actions & API routes
│   ├── validations/      # shared Zod schemas
│   └── stores/           # cart.store.ts, wishlist.store.ts
├── models/               # User, Product, Cart, Order, Review, RevenueEntry
├── types/
└── auth.ts
scripts/
├── product.json
└── seed.ts               # imports product.json + DummyJSON + FakeStore + test accounts
```

---

## Setup Instructions

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Configure environment variables**:
   Create `.env.local` locally (git-ignored; never expose secrets via `NEXT_PUBLIC_*`):
   ```env
   MONGODB_URI=mongodb://127.0.0.1:27017/ecommercenextjs
   AUTH_SECRET=your-random-32-char-secret
   NEXT_PUBLIC_STORE_NAME=NovaMart
   EXTRA_PRODUCTS_API_URL=
   EXTERNAL_PRODUCTS_API_KEY=
   ```

3. **Seed MongoDB**:
   Imports deduplicated multi-angle products across Clothing, Electronics, Footwear, Accessories, Beauty, Home, and more (combining `scripts/product.json`, DummyJSON, FakeStoreAPI, and optional `EXTRA_PRODUCTS_API_URL`), plus seeded Admin/User accounts and a sample delivered order + review:
   ```bash
   npm run seed
   ```

4. **Start the development server**:
   ```bash
   npm run dev
   ```

5. **Lint, type-check & production build**:
   ```bash
   npm run lint
   npx tsc --noEmit
   npm run build
   ```

---

## Test Accounts (Seeded)

| Role  | Email                | Password     |
| ----- | -------------------- | ------------ |
| Admin | `admin@novamart.com` | `Admin1234!` |
| User  | `user@novamart.com`  | `User1234!`  |

---

## Rendering Strategy & API Routes

| Route / Endpoint                                      | Rendering / Access                             |
| ----------------------------------------------------- | ---------------------------------------------- |
| `/`, `/categories`                                    | ISR (`revalidate = 60`)                        |
| `/about`, `/contact`, `/terms`, `/cart`               | Static / Client-Side Rendering (`cart`)        |
| `/products`, `/categories/[...slug]`, `/products/[id]`| Server-rendered + `generateStaticParams` / ISR |
| `/checkout`, `/orders`, `/orders/[id]`, `/wishlist`, `/account` | Dynamic (requires signed-in `USER`)   |
| `/admin/...`                                          | Dynamic (requires `ADMIN` role)                |
| `GET/POST /api/products`, `GET/PUT/PATCH/DELETE /api/products/[id]` | Public `GET`, Admin mutations   |
| `GET /api/products/[id]/reviews`                      | Public                                         |
| `GET/PUT /api/cart`                                   | Logged-in user                                 |
| `GET /api/orders`, `GET /api/orders/[id]`             | User owns order or Admin                       |
| `GET /api/admin/stats`                                | Admin only                                     |

---

## Order Status Transition Table

All transitions are defined once in `src/lib/order-status.ts` and enforced on both the server (status `409` on invalid transitions) and UI:

| From               | To                 | Allowed Role    | Reason Required | Stock Effect       |
| ------------------ | ------------------ | --------------- | --------------- | ------------------ |
| `PENDING`          | `CONFIRMED`        | Admin           | No              | —                  |
| `PENDING`          | `REJECTED`         | Admin           | Yes             | Restores stock     |
| `PENDING`          | `CANCELLED`        | User or Admin   | Yes             | Restores stock     |
| `CONFIRMED`        | `SHIPPED`          | Admin           | No              | —                  |
| `CONFIRMED`        | `REJECTED`         | Admin           | Yes             | Restores stock     |
| `CONFIRMED`        | `CANCELLED`        | User or Admin   | Yes             | Restores stock     |
| `SHIPPED`          | `DELIVERED`        | Admin           | No              | Sets `deliveredAt` |
| `DELIVERED`        | `RETURN_REQUESTED` | User (≤ 7 days) | Yes             | —                  |
| `RETURN_REQUESTED` | `RETURNED`         | Admin           | No              | Restores stock     |
| `RETURN_REQUESTED` | `RETURN_REJECTED`  | Admin           | Yes             | —                  |

Terminal statuses (`CANCELLED`, `REJECTED`, `RETURNED`, `RETURN_REJECTED`) permit no further transitions.

---

## Revenue Ledger Rules (`RevenueEntry`)

Because orders use Cash on Delivery, revenue is recorded as an immutable ledger in `RevenueEntry`:
- **`DELIVERED`**: Creates a `SALE` entry with `+order.total`.
- **`RETURNED`**: Creates a `REFUND` entry with `-order.total`.
- **`PENDING`, `CONFIRMED`, `SHIPPED`, `CANCELLED`, `REJECTED`**: Do **not** count toward revenue.
- Dashboard widgets (**Today**, **Yesterday**, **This Week** starting Monday `00:00`, **Last Week**, **This Month**, and **Total**) aggregate `RevenueEntry.amount` using the shared date helpers in `src/lib/date-ranges.ts`.

---

## State Management Architecture

- **Why Zustand for Cart & Wishlist**: Cart and wishlist items require instant client-side updates across the navbar badge, product cards, product detail pages, and `/cart` without forcing server round-trips for guests, while Zustand's `persist` middleware saves state in `localStorage`.
- **Why No Custom Provider Is Needed for Zustand**: Zustand stores are module-level hooks (`useCartStore`, `useWishlistStore`), so components subscribe directly to needed slices without React Context boilerplate. Hydration mismatches are prevented via the `hasHydrated` flag.
- **Why Local UI State Stays Local**: Transient state (dropdown open/closed, 360° spin angle, lightbox open, quantity selection before adding to cart, loading flags, confirmation modals) stays in local `useState` / React Hook Form.
- **Why Backend Product Data Is Not Stored as Source of Truth in Zustand**: Product prices, stock counts, active flags, and totals live in MongoDB and are always re-read and validated on the server during `placeOrderFromDbCart` and `mergeOrSetUserCart`.
- **How Cart Sync Works**: When a user signs in, `CartSync` sends guest items from Zustand to MongoDB via `PUT /api/cart` (`mode: "merge"`), stores the merged DB cart back into Zustand, persists subsequent authenticated changes to MongoDB (`mode: "replace"`), and clears local Zustand storage on sign-out while preserving the DB cart for future logins.

---

## Deployment (Vercel + MongoDB Atlas)

1. Push the repository to GitHub (`https://github.com/priyabratasahoo780/Ecommerce`).
2. Import the repository on **Vercel** (`Framework Preset: Next.js`, `Build Command: npm run build`).
3. Add the following **Environment Variables** in Vercel Project Settings:
   - `MONGODB_URI`: Your MongoDB Atlas connection string
   - `AUTH_SECRET`: A strong 32+ character random secret (`openssl rand -base64 32`)
   - `NEXT_PUBLIC_STORE_NAME`: `NovaMart`
4. Run `npm run seed` once against your MongoDB Atlas `MONGODB_URI` to populate products and test accounts (`admin@novamart.com` / `user@novamart.com`).
5. Deploy — `/api/auth/*`, SSR, ISR (`revalidate = 60`), and Server Actions run natively on Vercel.
