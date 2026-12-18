"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import ProductImage from "@/components/ProductImage";
import { useToast } from "@/components/providers/ToastProvider";

const emptySettings = { upiQrImage: "", upiId: "", instructions: "" };

export default function PaymentSettingsPage() {
  const { notify } = useToast();
  const [settings, setSettings] = useState(emptySettings);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/payment-settings")
      .then(async (response) => ({ response, data: await response.json() }))
      .then(({ response, data }) => { if (response.ok) setSettings({ ...emptySettings, ...data }); else setError(data.error || "Could not load payment settings."); })
      .catch(() => setError("Could not load payment settings."))
      .finally(() => setLoading(false));
  }, []);

  const update = (event) => setSettings({ ...settings, [event.target.name]: event.target.value });
  const upload = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/") || file.size > 3 * 1024 * 1024) { setError("Choose an image that is 3 MB or smaller."); event.target.value = ""; return; }
    const reader = new FileReader();
    reader.onload = () => setSettings((current) => ({ ...current, upiQrImage: String(reader.result) }));
    reader.readAsDataURL(file);
  };
  const submit = async (event) => {
    event.preventDefault(); setSaving(true); setError("");
    const response = await fetch("/api/payment-settings", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(settings) });
    const data = await response.json(); setSaving(false);
    if (!response.ok) { setError(data.error || "Could not save payment settings."); return; }
    setSettings({ ...emptySettings, ...data }); notify("QR payment settings saved.");
  };

  const inputClass = "w-full rounded-xl border border-zinc-700 bg-zinc-900 p-3 outline-none focus:border-orange-500";
  return <div className="min-h-screen bg-black px-4 pb-20 pt-28 text-white sm:px-6"><div className="mx-auto max-w-4xl"><Link href="/admin" className="text-sm text-orange-300 hover:text-orange-200">← Back to dashboard</Link><p className="mt-5 text-sm font-semibold uppercase tracking-widest text-orange-300">Payment settings</p><h1 className="mt-2 text-4xl font-bold">QR and UPI payment</h1><p className="mt-2 max-w-2xl text-zinc-400">Upload the QR customers will scan at checkout. Customers can optionally attach a payment slip and transaction reference; you can verify them from Admin Orders.</p><form onSubmit={submit} className="mt-8 grid gap-5 rounded-3xl border border-zinc-800 bg-zinc-950 p-5 sm:p-7">{loading ? <div className="h-96 animate-pulse rounded-2xl bg-zinc-900" /> : <>{error && <p role="alert" className="rounded-xl border border-red-500/30 bg-red-950/50 p-3 text-sm text-red-200">{error}</p>}<label className="grid gap-2 text-sm font-medium">UPI ID <span className="font-normal text-zinc-500">(optional)</span><input name="upiId" value={settings.upiId} onChange={update} placeholder="name@bank" className={inputClass} /></label><label className="grid gap-2 text-sm font-medium">QR image URL<input name="upiQrImage" value={settings.upiQrImage.startsWith("data:") ? "Local QR image selected" : settings.upiQrImage} onChange={update} placeholder="https://example.com/store-upi-qr.png" className={inputClass} /></label><label className="grid gap-2 text-sm font-medium">Or upload QR image <span className="font-normal text-zinc-500">(PNG, JPEG, WebP or GIF; max 3 MB)</span><input type="file" accept="image/png,image/jpeg,image/webp,image/gif" onChange={upload} className="text-sm text-zinc-400 file:mr-3 file:rounded-lg file:border-0 file:bg-orange-500 file:px-3 file:py-2 file:text-white" /></label><ProductImage src={settings.upiQrImage} alt="UPI QR preview" className="h-72 w-full rounded-2xl border border-zinc-800 bg-white p-4" /><label className="grid gap-2 text-sm font-medium">Customer instructions <span className="font-normal text-zinc-500">(optional)</span><textarea name="instructions" value={settings.instructions} onChange={update} rows="4" placeholder="Scan the QR, complete the payment, then add your transaction reference or receipt slip." className={inputClass} /></label><button disabled={saving} className="rounded-xl bg-orange-500 py-3 font-semibold hover:bg-orange-600 disabled:opacity-60">{saving ? "Saving…" : "Save payment settings"}</button></>}</form></div></div>;
}
