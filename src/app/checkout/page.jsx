"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/providers/AuthProvider";
import { useCart } from "@/components/providers/CartProvider";
import { useToast } from "@/components/providers/ToastProvider";
import { cartTotals, formatCurrency } from "@/lib/cart";

const initialForm = { name: "", phone: "", street: "", city: "", pincode: "", notes: "" };

export default function CheckoutPage() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const { items, clearCart, hasHydrated } = useCart();
  const { notify } = useToast();
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState("");
  const [placing, setPlacing] = useState(false);
  const totals = cartTotals(items);
  useEffect(() => { if (!loading && !user) router.replace("/login?next=/checkout"); }, [loading, user, router]);
  useEffect(() => { if (hasHydrated && !items.length) router.replace("/cart"); }, [hasHydrated, items.length, router]);
  const update = (event) => setForm({ ...form, [event.target.name]: event.target.value });
  const submit = async (event) => { event.preventDefault(); setPlacing(true); setError(""); const orderItems = items.map(({ productId, quantity }) => ({ productId, quantity })); const response = await fetch("/api/orders", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ shipping: { ...form, name: form.name || user.name }, items: orderItems }) }); const data = await response.json(); setPlacing(false); if (!response.ok) { setError(data.error || "Could not place your order."); return; } clearCart(); notify("Order placed successfully."); router.push(`/order-success/${data.order.orderNumber}`); router.refresh(); };
  if (loading || !user || !hasHydrated) return <div className="min-h-screen bg-black px-6 pb-20 pt-28"><div className="mx-auto h-96 max-w-5xl animate-pulse rounded-3xl bg-zinc-900" /></div>;
  const inputClass = "w-full rounded-xl border border-zinc-700 bg-zinc-900 p-3 outline-none focus:border-orange-500";
  return <div className="min-h-screen bg-black px-4 pb-20 pt-28 text-white sm:px-6"><div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[1fr_360px]"><form onSubmit={submit} className="rounded-3xl border border-zinc-800 bg-zinc-950 p-6"><p className="text-sm font-semibold uppercase tracking-widest text-orange-300">Secure checkout</p><h1 className="mt-2 text-3xl font-bold">Delivery details</h1><p className="mt-2 text-sm text-zinc-400">We will use these details to confirm your order by WhatsApp or phone.</p><div className="mt-6 grid gap-4 sm:grid-cols-2"><label className="grid gap-2 text-sm sm:col-span-2">Full name<input required name="name" value={form.name || user.name || ""} onChange={update} className={inputClass} /></label><label className="grid gap-2 text-sm">Phone number<input required name="phone" inputMode="tel" value={form.phone} onChange={update} className={inputClass} /></label><label className="grid gap-2 text-sm">Pincode<input required name="pincode" inputMode="numeric" value={form.pincode} onChange={update} className={inputClass} /></label><label className="grid gap-2 text-sm sm:col-span-2">Street address<input required name="street" value={form.street} onChange={update} className={inputClass} /></label><label className="grid gap-2 text-sm sm:col-span-2">City<input required name="city" value={form.city} onChange={update} className={inputClass} /></label><label className="grid gap-2 text-sm sm:col-span-2">Delivery notes <span className="text-zinc-500">(optional)</span><textarea name="notes" rows="3" value={form.notes} onChange={update} className={inputClass} /></label></div>{error && <p role="alert" className="mt-5 rounded-xl border border-red-500/30 bg-red-950/50 p-3 text-sm text-red-200">{error}</p>}<button disabled={placing} className="mt-6 w-full rounded-xl bg-orange-500 py-3 font-semibold hover:bg-orange-600 disabled:opacity-60">{placing ? "Placing order…" : `Place order · ${formatCurrency(totals.total)}`}</button></form><aside className="h-fit rounded-3xl border border-zinc-800 bg-zinc-950 p-6"><h2 className="text-xl font-bold">Order summary</h2><div className="mt-4 space-y-3">{items.map((item) => <div key={item.productId} className="flex justify-between gap-4 text-sm"><span className="text-zinc-300">{item.name} × {item.quantity}</span><span>{formatCurrency(item.price * item.quantity)}</span></div>)}</div><div className="mt-5 space-y-2 border-t border-zinc-800 pt-4 text-sm text-zinc-300"><div className="flex justify-between"><span>Subtotal</span><span>{formatCurrency(totals.subtotal)}</span></div><div className="flex justify-between"><span>GST (18%)</span><span>{formatCurrency(totals.tax)}</span></div><div className="flex justify-between pt-2 text-lg font-bold text-white"><span>Total</span><span>{formatCurrency(totals.total)}</span></div></div></aside></div></div>;
}
