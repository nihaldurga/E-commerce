"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import ProductImage from "@/components/ProductImage";
import { useToast } from "@/components/providers/ToastProvider";
import { PRODUCT_CATEGORIES } from "@/lib/constants";

const emptyProduct = { name: "", category: "", brand: "", price: "", stock: "", unit: "piece", description: "", imageUrl: "", isAvailable: true };

export default function ProductForm({ product }) {
  const router = useRouter();
  const { notify } = useToast();
  const [form, setForm] = useState(product ? { ...emptyProduct, ...product, price: String(product.price ?? ""), stock: String(product.stock ?? "") } : emptyProduct);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const update = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.type === "checkbox" ? event.target.checked : event.target.value }));
  const upload = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/") || file.size > 3 * 1024 * 1024) {
      setError("Choose an image file smaller than 3 MB.");
      event.target.value = "";
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setForm((current) => ({ ...current, imageUrl: String(reader.result) }));
    reader.readAsDataURL(file);
  };

  const submit = async (event) => {
    event.preventDefault();
    setSaving(true); setError("");
    const response = await fetch(product ? `/api/products/${product._id}` : "/api/products", { method: product ? "PUT" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
    const data = await response.json();
    setSaving(false);
    if (!response.ok) { setError(data.error || "Could not save the product."); return; }
    notify(product ? "Product saved." : "Product added.");
    if (product) router.push("/admin/products");
    else { setForm(emptyProduct); router.refresh(); }
  };

  const fieldClass = "w-full rounded-xl border border-zinc-700 bg-zinc-900 p-3 text-white outline-none focus:border-orange-500";
  return <form onSubmit={submit} className="grid gap-5 md:grid-cols-2">
    {error && <p role="alert" className="md:col-span-2 rounded-xl border border-red-500/30 bg-red-950/50 p-3 text-sm text-red-200">{error}</p>}
    <label className="grid gap-2 text-sm font-medium">Product name<input required name="name" value={form.name} onChange={update} className={fieldClass} /></label>
    <label className="grid gap-2 text-sm font-medium">Category<select required name="category" value={form.category} onChange={update} className={fieldClass}><option value="">Choose a category</option>{PRODUCT_CATEGORIES.map((category) => <option key={category}>{category}</option>)}</select></label>
    <label className="grid gap-2 text-sm font-medium">Brand<input name="brand" value={form.brand} onChange={update} className={fieldClass} /></label>
    <label className="grid gap-2 text-sm font-medium">Unit<input required name="unit" value={form.unit} onChange={update} placeholder="e.g. litre, box, piece" className={fieldClass} /></label>
    <label className="grid gap-2 text-sm font-medium">Price (₹)<input required min="0" step="0.01" type="number" name="price" value={form.price} onChange={update} className={fieldClass} /></label>
    <label className="grid gap-2 text-sm font-medium">Stock quantity<input required min="0" step="1" type="number" name="stock" value={form.stock} onChange={update} className={fieldClass} /></label>
    <label className="grid gap-2 text-sm font-medium md:col-span-2">Image URL<input name="imageUrl" value={form.imageUrl.startsWith("data:") ? "Local image selected" : form.imageUrl} onChange={update} placeholder="https://example.com/product.jpg" className={fieldClass} /></label>
    <label className="grid gap-2 text-sm font-medium md:col-span-2">Or upload a local image <span className="font-normal text-zinc-400">(PNG, JPEG, WebP or GIF; max 3 MB, stored as base64 fallback)</span><input type="file" accept="image/png,image/jpeg,image/webp,image/gif" onChange={upload} className="block w-full text-sm text-zinc-400 file:mr-4 file:rounded-lg file:border-0 file:bg-orange-500 file:px-3 file:py-2 file:font-medium file:text-white" /></label>
    <div className="md:col-span-2"><ProductImage src={form.imageUrl} alt="Product preview" className="h-56 w-full rounded-2xl border border-zinc-800" /></div>
    <label className="md:col-span-2 flex items-center gap-3 rounded-xl border border-zinc-800 p-4"><input type="checkbox" name="isAvailable" checked={form.isAvailable} onChange={update} className="h-4 w-4 accent-orange-500" /> <span><strong>Available for sale</strong><span className="block text-sm text-zinc-400">Turn this off to display the item as out of stock without losing its quantity.</span></span></label>
    <label className="grid gap-2 text-sm font-medium md:col-span-2">Description<textarea name="description" value={form.description} onChange={update} rows="5" className={fieldClass} /></label>
    <button disabled={saving} className="md:col-span-2 rounded-xl bg-orange-500 px-5 py-4 font-semibold text-white hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60">{saving ? "Saving…" : product ? "Save product" : "Add product"}</button>
  </form>;
}
