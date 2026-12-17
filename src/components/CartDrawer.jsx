"use client";

import Link from "next/link";
import ProductImage from "@/components/ProductImage";
import { useCart } from "@/components/providers/CartProvider";
import { cartTotals, formatCurrency } from "@/lib/cart";

export default function CartDrawer() {
  const { items, isOpen, setIsOpen, updateQuantity, removeItem } = useCart();
  const totals = cartTotals(items);
  if (!isOpen) return null;
  return <div className="fixed inset-0 z-[60]" role="dialog" aria-modal="true" aria-label="Shopping cart">
    <button aria-label="Close cart" onClick={() => setIsOpen(false)} className="absolute inset-0 bg-black/70" />
    <aside className="absolute right-0 top-0 flex h-full w-full max-w-md flex-col border-l border-zinc-800 bg-zinc-950 p-5 shadow-2xl">
      <div className="flex items-center justify-between"><h2 className="text-2xl font-bold">Your cart</h2><button onClick={() => setIsOpen(false)} className="rounded-lg px-3 py-2 text-zinc-400 hover:bg-zinc-900 hover:text-white">Close</button></div>
      <div className="mt-6 flex-1 space-y-4 overflow-y-auto">
        {!items.length ? <p className="rounded-2xl border border-dashed border-zinc-700 p-6 text-center text-zinc-400">Your cart is empty. Add supplies to begin.</p> : items.map((item) => <div key={item.productId} className="flex gap-3 rounded-2xl border border-zinc-800 p-3"><ProductImage src={item.imageUrl} alt={item.name} className="h-16 w-16 shrink-0 rounded-xl" /><div className="min-w-0 flex-1"><p className="truncate font-semibold">{item.name}</p><p className="text-sm text-zinc-400">{formatCurrency(item.price)} / {item.unit}</p><div className="mt-2 flex items-center justify-between"><div className="flex items-center gap-2"><button onClick={() => updateQuantity(item.productId, item.quantity - 1)} className="h-7 w-7 rounded bg-zinc-800">−</button><span>{item.quantity}</span><button onClick={() => updateQuantity(item.productId, item.quantity + 1)} className="h-7 w-7 rounded bg-zinc-800">+</button></div><button onClick={() => removeItem(item.productId)} className="text-sm text-red-300">Remove</button></div></div></div>)}
      </div>
      {items.length > 0 && <div className="border-t border-zinc-800 pt-4"><div className="mb-4 flex justify-between text-lg"><span>Estimated total</span><strong>{formatCurrency(totals.total)}</strong></div><Link href="/cart" onClick={() => setIsOpen(false)} className="block rounded-xl bg-orange-500 px-4 py-3 text-center font-semibold text-white hover:bg-orange-600">Review cart</Link></div>}
    </aside>
  </div>;
}
