"use client";

import { useMemo, useState } from "react";
import ProductCard from "@/components/ProductCard";
import { PRODUCT_CATEGORIES } from "@/lib/constants";

export default function ProductCatalog({ products, initialCategory = "" }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState(PRODUCT_CATEGORIES.includes(initialCategory) ? initialCategory : "");
  const filtered = useMemo(() => products.filter((product) => {
    const matchesQuery = `${product.name} ${product.brand || ""} ${product.description || ""}`.toLowerCase().includes(query.toLowerCase());
    return matchesQuery && (!category || product.category === category);
  }), [products, query, category]);

  return <>
    <div className="mb-8 grid gap-3 md:grid-cols-[1fr_auto]"><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search paint, fittings, wires…" className="rounded-xl border border-zinc-700 bg-zinc-900 p-3 text-white outline-none focus:border-orange-500" /><div className="flex flex-wrap gap-2">{["", ...PRODUCT_CATEGORIES].map((item) => <button key={item || "all"} onClick={() => setCategory(item)} className={`rounded-full border px-3 py-2 text-sm ${category === item ? "border-orange-500 bg-orange-500 text-white" : "border-zinc-700 text-zinc-300 hover:border-zinc-500"}`}>{item || "All"}</button>)}</div></div>
    {!filtered.length ? <div className="rounded-3xl border border-dashed border-zinc-700 px-6 py-20 text-center"><h2 className="text-xl font-semibold">No products found</h2><p className="mt-2 text-zinc-400">Try a different search or category.</p></div> : <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{filtered.map((product) => <ProductCard key={product._id} product={product} />)}</div>}
  </>;
}
