"use client";

import Link from "next/link";
import AddToCartButton from "@/components/AddToCartButton";
import ProductImage from "@/components/ProductImage";
import { formatCurrency } from "@/lib/cart";

export default function ProductCard({ product }) {
  const unavailable = product.isAvailable === false || Number(product.stock) < 1;
  return <article className="overflow-hidden rounded-3xl border border-zinc-800 bg-zinc-950 transition hover:-translate-y-1 hover:border-orange-500/70">
    <Link href={`/products/${product._id}`} className="block">
      <ProductImage src={product.imageUrl} alt={product.name} className="h-52 w-full" />
      <div className="p-5 pb-3">
        <div className="mb-3 flex items-center justify-between gap-3 text-xs"><span className="rounded-full bg-orange-500/10 px-3 py-1 font-medium text-orange-300">{product.category}</span><span className={unavailable ? "text-red-300" : "text-zinc-500"}>{unavailable ? "Out of stock" : `${product.stock} in stock`}</span></div>
        <h2 className="text-xl font-bold text-white">{product.name}</h2>
        <p className="mt-1 min-h-6 text-sm text-zinc-400">{product.brand || product.unit || "Construction supply"}</p>
        <p className="mt-4 text-2xl font-bold text-white">{formatCurrency(product.price)}</p>
      </div>
    </Link>
    <div className="p-5 pt-2"><AddToCartButton product={product} className="w-full bg-white text-black hover:bg-orange-500 hover:text-white" /></div>
  </article>;
}
