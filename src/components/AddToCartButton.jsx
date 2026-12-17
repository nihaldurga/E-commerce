"use client";

import { useCart } from "@/components/providers/CartProvider";

export default function AddToCartButton({ product, className = "" }) {
  const { addItem } = useCart();
  const outOfStock = product.isAvailable === false || Number(product.stock) < 1;
  return <button type="button" disabled={outOfStock} onClick={() => addItem(product)} className={`rounded-xl px-4 py-3 font-semibold transition disabled:cursor-not-allowed disabled:bg-zinc-800 disabled:text-zinc-500 ${className}`}>{outOfStock ? "Out of stock" : "Add to cart"}</button>;
}
