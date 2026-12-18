"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import ProductImage from "@/components/ProductImage";
import { ORDER_STATUSES, PAYMENT_STATUSES } from "@/lib/constants";
import { formatCurrency } from "@/lib/cart";
import { useToast } from "@/components/providers/ToastProvider";

export default function AdminOrdersPage() {
  const { notify } = useToast();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/admin/orders")
      .then(async (response) => ({ response, data: await response.json() }))
      .then(({ response, data }) => { if (!response.ok) setError(data.error || "Could not load orders."); else setOrders(data); })
      .catch(() => setError("Could not load orders."))
      .finally(() => setLoading(false));
  }, []);

  const update = async (id, changes, message) => {
    const response = await fetch(`/api/admin/orders/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(changes) });
    const data = await response.json();
    if (!response.ok) { notify(data.error || "Could not update order.", "error"); return; }
    setOrders((current) => current.map((order) => order._id === id ? data : order));
    notify(message);
  };

  return <div className="min-h-screen bg-black px-4 pb-20 pt-28 text-white sm:px-6"><div className="mx-auto max-w-6xl"><div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-sm font-semibold uppercase tracking-widest text-orange-300">Admin dashboard</p><h1 className="mt-2 text-4xl font-bold">Incoming orders</h1></div><div className="flex gap-3"><Link href="/admin/payment-settings" className="rounded-xl border border-orange-500/50 px-4 py-3 text-sm text-orange-200 hover:bg-orange-500/10">QR payment</Link><Link href="/admin" className="rounded-xl border border-zinc-700 px-4 py-3 text-sm hover:border-zinc-500">Add product</Link></div></div>{loading ? <div className="mt-7 h-96 animate-pulse rounded-3xl bg-zinc-900" /> : error ? <p className="mt-7 rounded-xl border border-red-500/30 bg-red-950/50 p-4 text-red-200">{error}</p> : !orders.length ? <p className="mt-7 rounded-3xl border border-dashed border-zinc-700 p-12 text-center text-zinc-400">No orders have been placed yet.</p> : <div className="mt-7 space-y-5">{orders.map((order) => { const payment = order.payment || { method: "COD", status: "Cash on delivery" }; return <article key={order._id} className="rounded-3xl border border-zinc-800 bg-zinc-950 p-5"><div className="flex flex-col justify-between gap-4 md:flex-row"><div><p className="font-mono text-sm text-orange-300">{order.orderNumber}</p><h2 className="mt-1 text-xl font-bold">{order.shipping.name}</h2><p className="text-sm text-zinc-400">{order.shipping.phone} · {order.user?.email || "Customer"}</p></div><div className="flex flex-wrap items-center gap-3"><strong>{formatCurrency(order.total)}</strong><select value={order.status} onChange={(event) => update(order._id, { status: event.target.value }, "Order status updated.")} className="rounded-lg border border-zinc-700 bg-zinc-900 p-2 text-sm">{ORDER_STATUSES.map((status) => <option key={status}>{status}</option>)}</select></div></div><div className="mt-5 grid gap-5 border-t border-zinc-800 pt-5 md:grid-cols-3"><div><h3 className="font-semibold">Items</h3><ul className="mt-2 space-y-1 text-sm text-zinc-300">{order.items.map((item, index) => <li key={`${item.title}-${index}`}>{item.title} × {item.quantity} — {formatCurrency(item.price * item.quantity)}</li>)}</ul></div><div><h3 className="font-semibold">Delivery address</h3><p className="mt-2 text-sm leading-6 text-zinc-300">{order.shipping.street}<br />{order.shipping.city} - {order.shipping.pincode}{order.shipping.notes && <><br /><span className="text-zinc-500">Note: {order.shipping.notes}</span></>}</p></div><div><h3 className="font-semibold">Payment</h3><p className="mt-2 text-sm text-zinc-300">{payment.method === "QR" ? "QR / UPI" : "Cash on Delivery"}</p>{payment.payerName && <p className="mt-1 text-sm text-zinc-400">Payer: {payment.payerName}</p>}{payment.reference && <p className="mt-1 break-all text-sm text-zinc-400">Ref: {payment.reference}</p>}<select value={payment.status} onChange={(event) => update(order._id, { paymentStatus: event.target.value }, "Payment status updated.")} className="mt-3 w-full rounded-lg border border-zinc-700 bg-zinc-900 p-2 text-sm">{PAYMENT_STATUSES.map((status) => <option key={status}>{status}</option>)}</select>{payment.receiptImage && <a href={payment.receiptImage} target="_blank" rel="noreferrer" className="mt-3 block"><ProductImage src={payment.receiptImage} alt="Customer payment receipt" className="h-28 w-full rounded-xl border border-zinc-800" /></a>}</div></div></article>; })}</div>}</div></div>;
}
