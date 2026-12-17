"use client";

import AddToCartButton from "@/components/AddToCartButton";
import ProductImage from "@/components/ProductImage";
import { formatCurrency } from "@/lib/cart";

export default function ProductDetails({ product }) {
  const unavailable = product.isAvailable === false || Number(product.stock) < 1;
  return <div className="mx-auto grid max-w-6xl gap-8 rounded-3xl border border-zinc-800 bg-zinc-950 p-5 md:grid-cols-2 md:p-8"><ProductImage src={product.imageUrl} alt={product.name} className="h-80 w-full rounded-2xl md:h-full md:min-h-[26rem]" /><div className="flex flex-col"><span className="w-fit rounded-full bg-orange-500/10 px-3 py-1 text-sm text-orange-300">{product.category}</span><h1 className="mt-5 text-4xl font-bold md:text-5xl">{product.name}</h1><p className="mt-2 text-lg text-zinc-400">{product.brand || product.unit}</p><p className="mt-7 text-4xl font-bold text-orange-400">{formatCurrency(product.price)} <span className="text-base font-normal text-zinc-400">/ {product.unit}</span></p><p className={`mt-4 font-medium ${unavailable ? "text-red-300" : "text-emerald-300"}`}>{unavailable ? "Currently out of stock" : `${product.stock} ${product.unit} available`}</p><div className="mt-8"><h2 className="text-lg font-semibold">Description</h2><p className="mt-3 whitespace-pre-wrap leading-7 text-zinc-300">{product.description || "Contact us for product specifications and availability."}</p></div><AddToCartButton product={product} className="mt-auto pt-4 bg-orange-500 text-white hover:bg-orange-600" /></div></div>;
}
