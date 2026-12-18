import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { currentUser } from "@/lib/auth";
import { formatCurrency } from "@/lib/cart";
import { WHATSAPP_NUMBER } from "@/lib/constants";
import { connectDB } from "@/lib/mongodb";
import Order from "@/models/Order";

export const dynamic = "force-dynamic";

export default async function OrderSuccessPage({ params }) {
  const user = await currentUser();
  if (!user) redirect("/login");
  const { orderNumber } = await params;
  await connectDB();
  const order = await Order.findOne({ orderNumber }).lean();
  if (!order || (user.role !== "admin" && String(order.user) !== String(user._id))) notFound();
  const plainOrder = JSON.parse(JSON.stringify(order));
  const items = plainOrder.items.map((item) => `• ${item.title} × ${item.quantity} — ₹${item.price * item.quantity}`).join("\n");
  const payment = plainOrder.payment || { method: "COD", status: "Cash on delivery" };
  const paymentMethod = payment.method === "QR" ? "QR / UPI" : "Cash on Delivery";
  const paymentDetails = [`Payment method: ${paymentMethod}`, `Payment status: ${payment.status}`, payment.payerName && `Payer: ${payment.payerName}`, payment.reference && `Transaction reference: ${payment.reference}`, payment.receiptImage && "Receipt slip uploaded in admin dashboard."].filter(Boolean).join("\n");
  const message = `New order ${plainOrder.orderNumber}\n\nCustomer: ${plainOrder.shipping.name}\nPhone: ${plainOrder.shipping.phone}\nAddress: ${plainOrder.shipping.street}, ${plainOrder.shipping.city} - ${plainOrder.shipping.pincode}\n\nItems:\n${items}\n\n${paymentDetails}\n\nTotal: ₹${plainOrder.total}`;
  const whatsapp = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
  return <div className="min-h-screen bg-black px-4 pb-20 pt-28 text-white sm:px-6"><div className="mx-auto max-w-2xl rounded-3xl border border-emerald-500/30 bg-zinc-950 p-6 text-center sm:p-10"><div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/20 text-3xl text-emerald-300">✓</div><p className="mt-5 text-sm font-semibold uppercase tracking-widest text-emerald-300">Order received</p><h1 className="mt-2 text-3xl font-bold">Thank you, {plainOrder.shipping.name}!</h1><p className="mt-3 text-zinc-400">Your order <span className="font-mono text-zinc-200">{plainOrder.orderNumber}</span> is pending confirmation.</p><div className="mt-7 rounded-2xl border border-zinc-800 bg-black/40 p-5 text-left"><div className="flex justify-between text-lg font-bold"><span>Total</span><span>{formatCurrency(plainOrder.total)}</span></div><p className="mt-3 text-sm text-zinc-300">Payment: <strong>{paymentMethod}</strong> · {payment.status}</p>{payment.reference && <p className="mt-1 text-sm text-zinc-400">Transaction reference: {payment.reference}</p>}<div className="mt-4 space-y-1 text-sm text-zinc-300">{plainOrder.items.map((item, index) => <p key={`${item.title}-${index}`}>{item.title} × {item.quantity}</p>)}</div></div><a href={whatsapp} target="_blank" rel="noopener noreferrer" className="mt-6 block rounded-xl bg-green-600 px-5 py-3 font-semibold hover:bg-green-500">Send payment and order details to WhatsApp</a><div className="mt-4 flex justify-center gap-4 text-sm"><Link href="/orders" className="text-orange-300 hover:text-orange-200">View my orders</Link><Link href="/products" className="text-zinc-300 hover:text-white">Keep shopping</Link></div></div></div>;
}
