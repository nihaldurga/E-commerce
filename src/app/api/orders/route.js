import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { currentUser } from "@/lib/auth";
import { cartTotals } from "@/lib/cart";
import { WHATSAPP_NUMBER } from "@/lib/constants";
import { connectDB } from "@/lib/mongodb";
import Order from "@/models/Order";
import StoreSettings from "@/models/StoreSettings";
import Product from "@/models/Product";
import { validatePayment, validateShipping } from "@/lib/validation";

export const dynamic = "force-dynamic";

const orderNumber = () => `SDT-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;

function whatsappLink(order) {
  const items = order.items.map((item) => `• ${item.title} × ${item.quantity} — ₹${item.price * item.quantity}`).join("\n");
  const paymentMethod = order.payment.method === "COD" ? "Cash on Delivery" : "QR / UPI";
  const paymentDetails = [
    `Payment method: ${paymentMethod}`,
    `Payment status: ${order.payment.status}`,
    order.payment.payerName && `Payer: ${order.payment.payerName}`,
    order.payment.reference && `Transaction reference: ${order.payment.reference}`,
    order.payment.receiptImage && "Receipt slip uploaded in admin dashboard.",
  ].filter(Boolean).join("\n");
  const message = `New order ${order.orderNumber}\n\nCustomer: ${order.shipping.name}\nPhone: ${order.shipping.phone}\nAddress: ${order.shipping.street}, ${order.shipping.city} - ${order.shipping.pincode}\n\nItems:\n${items}\n\n${paymentDetails}\n\nTotal: ₹${order.total}`;
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export async function GET() {
  try {
    const user = await currentUser();
    if (!user) return NextResponse.json({ error: "Please sign in to view orders." }, { status: 401 });
    await connectDB();
    const orders = await Order.find({ user: user._id }).sort({ createdAt: -1 }).lean();
    return NextResponse.json(orders);
  } catch (error) {
    return NextResponse.json({ error: error.message || "Could not load orders." }, { status: 500 });
  }
}

export async function POST(request) {
  const decremented = [];
  try {
    const user = await currentUser();
    if (!user) return NextResponse.json({ error: "Please sign in before placing an order." }, { status: 401 });
    const body = await request.json();
    const { value: shipping, errors } = validateShipping(body.shipping || {});
    const { value: payment, errors: paymentErrors } = validatePayment(body.payment || {});
    Object.assign(errors, paymentErrors);
    const rawItems = Array.isArray(body.items) ? body.items : [];
    if (!rawItems.length) errors.items = "Your cart is empty.";
    if (Object.keys(errors).length) return NextResponse.json({ error: "Please correct the checkout details.", errors }, { status: 422 });

    const requested = new Map();
    for (const item of rawItems) {
      const id = String(item.productId || "");
      const quantity = Number(item.quantity);
      if (!mongoose.isValidObjectId(id) || !Number.isInteger(quantity) || quantity < 1) {
        return NextResponse.json({ error: "Your cart contains an invalid item. Refresh it and try again." }, { status: 400 });
      }
      requested.set(id, (requested.get(id) || 0) + quantity);
    }

    await connectDB();
    if (payment.method === "QR") {
      const settings = await StoreSettings.findOne({ key: "store" }).select("upiQrImage").lean();
      if (!settings?.upiQrImage) {
        return NextResponse.json({ error: "QR payment is not configured yet. Please choose Cash on Delivery or contact the store." }, { status: 422 });
      }
      payment.status = payment.reference || payment.receiptImage ? "Payment submitted" : "Awaiting payment";
    } else {
      payment.status = "Cash on delivery";
    }
    const products = await Product.find({ _id: { $in: [...requested.keys()] } }).lean();
    if (products.length !== requested.size) return NextResponse.json({ error: "One or more products are no longer available." }, { status: 409 });

    const items = products.map((product) => ({
      product: product._id,
      title: product.name,
      price: product.price,
      quantity: requested.get(String(product._id)),
      imageUrl: product.imageUrl || "",
      unit: product.unit || "piece",
    }));

    for (const item of items) {
      const updated = await Product.findOneAndUpdate(
        { _id: item.product, stock: { $gte: item.quantity }, isAvailable: { $ne: false } },
        { $inc: { stock: -item.quantity } },
        { new: true }
      );
      if (!updated) {
        await Promise.all(decremented.map((saved) => Product.findByIdAndUpdate(saved.product, { $inc: { stock: saved.quantity } })));
        return NextResponse.json({ error: `${item.title} no longer has enough stock. Your cart was not charged.` }, { status: 409 });
      }
      decremented.push(item);
    }

    const totals = cartTotals(items);
    const order = await Order.create({ orderNumber: orderNumber(), user: user._id, items, shipping, payment, ...totals });
    const plainOrder = JSON.parse(JSON.stringify(order));
    return NextResponse.json({ order: plainOrder, whatsappLink: whatsappLink(plainOrder) }, { status: 201 });
  } catch (error) {
    if (decremented.length) {
      await Promise.all(decremented.map((saved) => Product.findByIdAndUpdate(saved.product, { $inc: { stock: saved.quantity } }))).catch(() => undefined);
    }
    return NextResponse.json({ error: error.message || "Could not place the order." }, { status: 500 });
  }
}
