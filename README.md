# Sri Durga Traders

A full-stack e-commerce store for construction materials, paints, sanitaryware, plumbing, electrical supplies, and hardware. Built with Next.js App Router, MongoDB, and Mongoose.

Customers can browse as guests, manage a local cart, create an account only at checkout, and receive an order receipt with a ready-to-send WhatsApp confirmation. Store administrators can manage products, stock, images, and order status from a protected dashboard.

## Features

- Responsive product catalog with search and category filters
- Guest/demo browsing with a `localStorage` cart
- Secure customer registration and sign-in with scrypt password hashing and signed HTTP-only session cookies
- Checkout authentication gate that preserves the guest cart after sign-in
- Quantity controls, GST calculation, stock validation, and cart empty states
- MongoDB order persistence with item snapshots, delivery details, status, and timestamps
- WhatsApp order confirmation link for the store owner
- Manual QR/UPI payment with an admin-uploaded QR code, optional transaction reference, and optional receipt-slip upload
- Cash on Delivery (COD) with admin payment-verification controls
- Customer order history and delivery-status tracking
- Protected admin dashboard for product CRUD and order-status updates
- Product image URLs, image previews, and local image upload fallback (PNG/JPEG/WebP/GIF, maximum 3 MB)
- Responsive loading states, placeholders, toast feedback, validation, and error states

## Tech stack

- Next.js 16 (App Router)
- React 19
- MongoDB + Mongoose
- Tailwind CSS 4
- Node.js crypto for password hashing and signed sessions

## Run locally

### 1. Clone and install

```bash
git clone https://github.com/nihaldurga/E-commerce.git
cd E-commerce
npm install
```

### 2. Configure environment variables

Copy `.env.example` to `.env.local` and provide real values. Never commit `.env.local`.

```env
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>/<database>?retryWrites=true&w=majority
AUTH_SECRET=use-a-long-random-value-at-least-32-characters
ADMIN_EMAIL=owner@example.com
ADMIN_PASSWORD=use-a-strong-initial-admin-password
NEXT_PUBLIC_WHATSAPP_NUMBER=919490583898
```

`AUTH_SECRET`, `MONGODB_URI`, and `ADMIN_PASSWORD` must remain private. The WhatsApp number uses a `NEXT_PUBLIC_` prefix intentionally because it is displayed in the browser.

### 3. Start the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### 4. Create the first administrator

The account specified by `ADMIN_EMAIL` and `ADMIN_PASSWORD` is created automatically the first time those credentials are used to sign in. Change the initial password before using the application in production.

## Scripts

```bash
npm run dev      # Start the development server
npm run lint     # Run ESLint
npm run build    # Create a production build
npm run start    # Run the production server after building
```

## Routes

| Route | Purpose |
| --- | --- |
| `/` | Store homepage |
| `/products` | Searchable product catalog |
| `/products/[id]` | Product details and add-to-cart action |
| `/cart` | Guest or customer cart management |
| `/checkout` | Authenticated shipping and order placement |
| `/orders` | Signed-in customer order history |
| `/login` | Customer sign-in, registration, and demo entry |
| `/admin` | Protected product-creation dashboard |
| `/admin/products` | Protected product management |
| `/admin/orders` | Protected incoming-order management |
| `/admin/payment-settings` | Protected QR/UPI payment configuration |

## Data model

### Product

Products store a name, category, brand, price, stock quantity, unit, description, availability, and image URL/data URI.

### User

Users have a name, unique email address, scrypt password hash, and role (`user` or `admin`). Password hashes are never sent to the client.

### Order

Each order stores a unique order number, customer reference, item snapshots, delivery address, subtotal, GST, total, delivery status, and payment details. Customers can choose Cash on Delivery or QR/UPI payment. QR customers can optionally submit a payer name, transaction reference, and payment-receipt image for admin verification.

`Pending` → `Confirmed` → `Packed` → `Delivered`

Orders can also be marked `Cancelled`.

## Manual QR/UPI and COD payments

1. Sign in as an administrator and open `/admin/payment-settings`.
2. Upload the store UPI QR image (or provide its image URL), add the optional UPI ID and payment instructions, then save.
3. Customers can now choose **QR / UPI payment** or **Cash on Delivery** during checkout.
4. For QR payments, customers may add their transaction reference and payment receipt/slip before placing the order.
5. In `/admin/orders`, verify the uploaded payment details and set the payment status to `Verified` or `Rejected`.

The WhatsApp confirmation link includes order items, total, delivery details, payment method, payment status, and any customer-provided payment reference. Receipt images remain visible in the protected admin dashboard rather than being sent as WhatsApp attachments.

## Deploying to Vercel

1. Import the GitHub repository into Vercel.
2. Add the environment variables above in **Project Settings → Environment Variables**.
3. Apply `MONGODB_URI`, `AUTH_SECRET`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` to both **Production** and **Preview** environments.
4. Apply `NEXT_PUBLIC_WHATSAPP_NUMBER` as a public config value.
5. Redeploy after changing any environment variable.

For MongoDB Atlas, create a dedicated database user with a strong password and configure Atlas Network Access for your Vercel deployment. Rotate any credentials accidentally exposed in source control, logs, or chat.

## Validation

```bash
npm run lint
npm run build
```

Both commands pass for the current project.

## License

Private project for Sri Durga Traders.
