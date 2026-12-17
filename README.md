# Sri Durga Traders

Next.js commerce storefront for construction, paint, sanitaryware, plumbing, electrical, and hardware supplies.

## Setup

1. Copy `.env.example` to `.env.local` and fill in `MONGODB_URI` and `AUTH_SECRET`.
2. Set `ADMIN_EMAIL` and `ADMIN_PASSWORD` before the first admin sign-in. The account is created automatically on its first login.
3. Run `npm run dev`.

Guests can browse and keep a cart in local storage. Registration/sign-in is required only to place an order. Product images accept a direct URL or a local image (PNG/JPEG/WebP/GIF up to 3 MB), stored as a validated base64 fallback suitable for serverless deployments without a cloud image key.

## Main routes

- `/products`, `/products/[id]` — searchable catalog and product details
- `/cart`, `/checkout`, `/orders` — purchase flow and order history
- `/admin`, `/admin/products`, `/admin/orders` — protected management area

Orders are persisted to MongoDB, decrement available inventory atomically per item, and provide a prefilled WhatsApp confirmation link for the store owner.
