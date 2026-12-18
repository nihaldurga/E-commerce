import Link from "next/link";
import { redirect } from "next/navigation";
import { currentUser } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import Order from "@/models/Order";
import OrderStatusBadge from "@/components/OrderStatusBadge";
import { formatCurrency } from "@/lib/cart";

export const dynamic = "force-dynamic";

export default async function OrdersPage() {
  const user = await currentUser();
  if (!user) redirect("/login?next=/orders");
  await connectDB();
  const orders = JSON.parse(JSON.stringify(await Order.find({ user: user._id }).sort({ createdAt: -1 }).lean()));
  return <div className="min-h-screen bg-black px-4 pb-20 pt-28 text-white sm:px-6"><div className="mx-auto max-w-5xl"><p className="text-sm font-semibold uppercase tracking-widest text-orange-300">Account</p><h1 className="mt-2 text-4xl font-bold">Your orders</h1>{!orders.length ? <div className="mt-7 rounded-3xl border border-dashed border-zinc-700 p-12 text-center"><h2 className="text-xl font-semibold">No orders yet</h2><p className="mt-2 text-zinc-400">When you place an order, its delivery status will appear here.</p><Link href="/products" className="mt-6 inline-block rounded-xl bg-orange-500 px-5 py-3 font-semibold">Browse products</Link></div> : <div className="mt-7 space-y-4">{orders.map((order) => <article key={order._id} className="rounded-3xl border border-zinc-800 bg-zinc-950 p-5"><div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center"><div><p className="font-mono text-sm text-orange-300">{order.orderNumber}</p><p className="mt-1 text-sm text-zinc-400">{new Date(order.createdAt).toLocaleDateString("en-IN", { dateStyle: "medium" })}</p></div><div className="flex items-center gap-4"><strong>{formatCurrency(order.total)}</strong><OrderStatusBadge status={order.status} /></div></div><div className="mt-5 border-t border-zinc-800 pt-4 text-sm text-zinc-300"><p className="mb-2 text-zinc-400">Payment: {order.payment?.method === "QR" ? "QR / UPI" : "Cash on Delivery"} · {order.payment?.status || "Cash on delivery"}</p>{order.items.map((item, index) => <p key={`${item.title}-${index}`}>{item.title} × {item.quantity}</p>)}</div></article>)}</div>}</div></div>;
}
