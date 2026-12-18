"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import ProductImage from "@/components/ProductImage";
import { useAuth } from "@/components/providers/AuthProvider";
import { useCart } from "@/components/providers/CartProvider";
import { useToast } from "@/components/providers/ToastProvider";
import { cartTotals, formatCurrency } from "@/lib/cart";

const initialForm = { name: "", phone: "", street: "", city: "", pincode: "", notes: "" };
const initialPayment = { method: "COD", payerName: "", reference: "", receiptImage: "" };

export default function CheckoutPage() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const { items, clearCart, hasHydrated } = useCart();
  const { notify } = useToast();
  const [form, setForm] = useState(initialForm);
  const [payment, setPayment] = useState(initialPayment);
  const [settings, setSettings] = useState({ upiQrImage: "", upiId: "", instructions: "" });
  const [error, setError] = useState("");
  const [placing, setPlacing] = useState(false);
  const totals = cartTotals(items);

  useEffect(() => { if (!loading && !user) router.replace("/login?next=/checkout"); }, [loading, user, router]);
  useEffect(() => { if (hasHydrated && !items.length) router.replace("/cart"); }, [hasHydrated, items.length, router]);
  useEffect(() => {
    fetch("/api/payment-settings")
      .then(async (response) => ({ response, data: await response.json() }))
      .then(({ response, data }) => { if (response.ok) setSettings(data); })
      .catch(() => undefined);
  }, []);

  const update = (event) => setForm({ ...form, [event.target.name]: event.target.value });
  const updatePayment = (event) => setPayment({ ...payment, [event.target.name]: event.target.value });
  const addReceipt = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/") || file.size > 3 * 1024 * 1024) {
      setError("Upload a PNG, JPEG, WebP, or GIF receipt that is 3 MB or smaller.");
      event.target.value = "";
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setPayment((current) => ({ ...current, receiptImage: String(reader.result) }));
    reader.readAsDataURL(file);
  };
  const submit = async (event) => {
    event.preventDefault();
    setPlacing(true); setError("");
    const orderItems = items.map(({ productId, quantity }) => ({ productId, quantity }));
    const response = await fetch("/api/orders", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ shipping: { ...form, name: form.name || user.name }, items: orderItems, payment }) });
    const data = await response.json();
    setPlacing(false);
    if (!response.ok) { setError(data.error || "Could not place your order."); return; }
    clearCart(); notify("Order placed successfully.");
    router.push(`/order-success/${data.order.orderNumber}`); router.refresh();
  };

  if (loading || !user || !hasHydrated) return <div className="min-h-screen bg-black px-6 pb-20 pt-28"><div className="mx-auto h-96 max-w-5xl animate-pulse rounded-3xl bg-zinc-900" /></div>;
  const inputClass = "w-full rounded-xl border border-zinc-700 bg-zinc-900 p-3 outline-none focus:border-orange-500";
  const qrAvailable = Boolean(settings.upiQrImage);

  return <div className="min-h-screen bg-black px-4 pb-20 pt-28 text-white sm:px-6"><div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[1fr_360px]">
    <form onSubmit={submit} className="rounded-3xl border border-zinc-800 bg-zinc-950 p-6">
      <p className="text-sm font-semibold uppercase tracking-widest text-orange-300">Checkout</p><h1 className="mt-2 text-3xl font-bold">Delivery and payment</h1><p className="mt-2 text-sm text-zinc-400">Choose Cash on Delivery or pay using the store QR code.</p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2"><label className="grid gap-2 text-sm sm:col-span-2">Full name<input required name="name" value={form.name || user.name || ""} onChange={update} className={inputClass} /></label><label className="grid gap-2 text-sm">Phone number<input required name="phone" inputMode="tel" value={form.phone} onChange={update} className={inputClass} /></label><label className="grid gap-2 text-sm">Pincode<input required name="pincode" inputMode="numeric" value={form.pincode} onChange={update} className={inputClass} /></label><label className="grid gap-2 text-sm sm:col-span-2">Street address<input required name="street" value={form.street} onChange={update} className={inputClass} /></label><label className="grid gap-2 text-sm sm:col-span-2">City<input required name="city" value={form.city} onChange={update} className={inputClass} /></label><label className="grid gap-2 text-sm sm:col-span-2">Delivery notes <span className="text-zinc-500">(optional)</span><textarea name="notes" rows="3" value={form.notes} onChange={update} className={inputClass} /></label></div>
      <fieldset className="mt-8"><legend className="text-lg font-semibold">Payment method</legend><div className="mt-3 grid gap-3 sm:grid-cols-2"><label className={`cursor-pointer rounded-2xl border p-4 ${payment.method === "COD" ? "border-orange-500 bg-orange-500/10" : "border-zinc-700"}`}><input className="sr-only" type="radio" name="method" value="COD" checked={payment.method === "COD"} onChange={updatePayment} /><strong>Cash on Delivery</strong><span className="mt-1 block text-sm text-zinc-400">Pay the delivery person when your order arrives.</span></label><label className={`cursor-pointer rounded-2xl border p-4 ${payment.method === "QR" ? "border-orange-500 bg-orange-500/10" : "border-zinc-700"} ${!qrAvailable ? "cursor-not-allowed opacity-50" : ""}`}><input className="sr-only" type="radio" name="method" value="QR" checked={payment.method === "QR"} disabled={!qrAvailable} onChange={updatePayment} /><strong>QR / UPI payment</strong><span className="mt-1 block text-sm text-zinc-400">Scan the store QR code and submit payment details.</span></label></div></fieldset>
      {payment.method === "QR" && <div className="mt-5 rounded-2xl border border-orange-500/30 bg-orange-500/5 p-4"><div className="grid gap-5 sm:grid-cols-[180px_1fr]"><ProductImage src={settings.upiQrImage} alt="Store UPI payment QR code" className="h-44 w-44 rounded-xl bg-white p-2" /><div><h2 className="text-lg font-semibold">Scan and pay</h2>{settings.upiId && <p className="mt-1 text-sm text-zinc-300">UPI ID: <strong>{settings.upiId}</strong></p>}<p className="mt-2 text-sm text-zinc-400">{settings.instructions || "After payment, add a transaction reference or receipt slip below. These details are optional but help the store verify payment faster."}</p><div className="mt-4 grid gap-3"><label className="grid gap-1 text-sm">Payer name <span className="text-zinc-500">(optional)</span><input name="payerName" value={payment.payerName} onChange={updatePayment} className={inputClass} /></label><label className="grid gap-1 text-sm">UPI transaction reference <span className="text-zinc-500">(optional)</span><input name="reference" value={payment.reference} onChange={updatePayment} className={inputClass} /></label><label className="grid gap-1 text-sm">Payment receipt/slip <span className="text-zinc-500">(optional, max 3 MB)</span><input type="file" accept="image/png,image/jpeg,image/webp,image/gif" onChange={addReceipt} className="text-sm text-zinc-400 file:mr-3 file:rounded-lg file:border-0 file:bg-orange-500 file:px-3 file:py-2 file:text-white" /></label>{payment.receiptImage && <p className="text-sm text-emerald-300">Receipt attached and ready to submit.</p>}</div></div></div></div>}
      {!qrAvailable && <p className="mt-4 text-sm text-zinc-500">QR payment will appear once the store admin uploads the QR image.</p>}
      {error && <p role="alert" className="mt-5 rounded-xl border border-red-500/30 bg-red-950/50 p-3 text-sm text-red-200">{error}</p>}
      <button disabled={placing} className="mt-6 w-full rounded-xl bg-orange-500 py-3 font-semibold hover:bg-orange-600 disabled:opacity-60">{placing ? "Placing order…" : `Place order · ${formatCurrency(totals.total)}`}</button>
    </form>
    <aside className="h-fit rounded-3xl border border-zinc-800 bg-zinc-950 p-6"><h2 className="text-xl font-bold">Order summary</h2><div className="mt-4 space-y-3">{items.map((item) => <div key={item.productId} className="flex justify-between gap-4 text-sm"><span className="text-zinc-300">{item.name} × {item.quantity}</span><span>{formatCurrency(item.price * item.quantity)}</span></div>)}</div><div className="mt-5 space-y-2 border-t border-zinc-800 pt-4 text-sm text-zinc-300"><div className="flex justify-between"><span>Subtotal</span><span>{formatCurrency(totals.subtotal)}</span></div><div className="flex justify-between"><span>GST (18%)</span><span>{formatCurrency(totals.tax)}</span></div><div className="flex justify-between pt-2 text-lg font-bold text-white"><span>Total</span><span>{formatCurrency(totals.total)}</span></div></div></aside>
  </div></div>;
}
