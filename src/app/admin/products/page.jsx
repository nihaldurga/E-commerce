"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import ProductImage from "@/components/ProductImage";
import { useToast } from "@/components/providers/ToastProvider";
import { PRODUCT_CATEGORIES } from "@/lib/constants";
import { formatCurrency } from "@/lib/cart";

export default function AdminProductsPage() {
  const { notify } = useToast();
  const [products, setProducts] = useState([]);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/products", { signal: controller.signal })
      .then(async (response) => ({ response, data: await response.json() }))
      .then(({ response, data }) => {
        if (!response.ok) setError(data.error || "Could not load products.");
        else setProducts(data);
      })
      .catch((fetchError) => { if (fetchError.name !== "AbortError") setError("Could not load products."); })
      .finally(() => setLoading(false));
    return () => controller.abort();
  }, []);
  const filtered = useMemo(() => products.filter((product) => product.name.toLowerCase().includes(query.toLowerCase()) && (!category || product.category === category)), [products, query, category]);
  const remove = async (id) => { if (!window.confirm("Delete this product? This cannot be undone.")) return; const response = await fetch(`/api/products/${id}`, { method: "DELETE" }); if (!response.ok) { const data = await response.json(); notify(data.error || "Could not delete product.", "error"); return; } setProducts((current) => current.filter((product) => product._id !== id)); notify("Product deleted."); };
  const toggle = async (product) => { const response = await fetch(`/api/products/${product._id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...product, isAvailable: product.isAvailable === false }) }); const data = await response.json(); if (!response.ok) { notify(data.error || "Could not update availability.", "error"); return; } setProducts((current) => current.map((item) => item._id === product._id ? data : item)); notify(data.isAvailable ? "Product marked in stock." : "Product marked out of stock."); };
  return <div className="min-h-screen bg-black px-4 pb-20 pt-28 text-white sm:px-6"><div className="mx-auto max-w-7xl"><div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="text-sm font-semibold uppercase tracking-widest text-orange-300">Admin dashboard</p><h1 className="mt-2 text-4xl font-bold">Manage products</h1></div><Link href="/admin" className="rounded-xl bg-orange-500 px-4 py-3 text-center text-sm font-semibold hover:bg-orange-600">Add product</Link></div><div className="mt-7 grid gap-3 md:grid-cols-[1fr_auto]"><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search products" className="rounded-xl border border-zinc-700 bg-zinc-900 p-3 outline-none focus:border-orange-500" /><div className="flex flex-wrap gap-2">{["", ...PRODUCT_CATEGORIES].map((item) => <button key={item || "all"} onClick={() => setCategory(item)} className={`rounded-full border px-3 py-2 text-sm ${category === item ? "border-orange-500 bg-orange-500" : "border-zinc-700 text-zinc-300"}`}>{item || "All"}</button>)}</div></div>{loading ? <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{Array.from({ length: 6 }).map((_, index) => <div key={index} className="h-80 animate-pulse rounded-3xl bg-zinc-900" />)}</div> : error ? <p className="mt-6 rounded-xl border border-red-500/30 bg-red-950/50 p-4 text-red-200">{error}</p> : !filtered.length ? <p className="mt-6 rounded-2xl border border-dashed border-zinc-700 p-10 text-center text-zinc-400">No matching products.</p> : <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{filtered.map((product) => <article key={product._id} className="overflow-hidden rounded-3xl border border-zinc-800 bg-zinc-950"><ProductImage src={product.imageUrl} alt={product.name} className="h-44 w-full" /><div className="p-5"><div className="flex justify-between gap-3"><span className="rounded-full bg-orange-500/10 px-2 py-1 text-xs text-orange-300">{product.category}</span><span className={product.isAvailable === false || !product.stock ? "text-xs text-red-300" : "text-xs text-emerald-300"}>{product.isAvailable === false || !product.stock ? "Out of stock" : `${product.stock} in stock`}</span></div><h2 className="mt-3 font-bold">{product.name}</h2><p className="mt-1 text-sm text-zinc-400">{formatCurrency(product.price)} / {product.unit}</p><div className="mt-5 grid grid-cols-3 gap-2"><Link href={`/admin/products/${product._id}`} className="rounded-lg bg-blue-600 px-2 py-2 text-center text-sm font-medium hover:bg-blue-500">Edit</Link><button onClick={() => toggle(product)} className="rounded-lg bg-zinc-800 px-2 py-2 text-sm hover:bg-zinc-700">{product.isAvailable === false ? "In stock" : "Out"}</button><button onClick={() => remove(product._id)} className="rounded-lg bg-red-900/70 px-2 py-2 text-sm text-red-100 hover:bg-red-800">Delete</button></div></div></article>)}</div>}</div></div>;
}
