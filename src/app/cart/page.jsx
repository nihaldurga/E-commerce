"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import ProductImage from "@/components/ProductImage";
import { useAuth } from "@/components/providers/AuthProvider";
import { useCart } from "@/components/providers/CartProvider";
import { useToast } from "@/components/providers/ToastProvider";
import { cartTotals, formatCurrency } from "@/lib/cart";

export default function CartPage() {
  const router = useRouter();
  const { user } = useAuth();
  const { items, hasHydrated, updateQuantity, removeItem } = useCart();
  const { notify } = useToast();
  const totals = cartTotals(items);
  const proceed = () => { if (!user) { notify("Sign in or create an account to continue to checkout."); router.push("/login?next=/checkout"); } else router.push("/checkout"); };
  if (!hasHydrated) return <div className="min-h-screen bg-black px-6 pb-20 pt-28"><div className="mx-auto h-72 max-w-5xl animate-pulse rounded-3xl bg-zinc-900" /></div>;
  if (!items.length) return <div className="min-h-screen bg-black px-4 pb-20 pt-28 text-white"><div className="mx-auto max-w-xl rounded-3xl border border-dashed border-zinc-700 p-10 text-center"><h1 className="text-3xl font-bold">Your cart is empty</h1><p className="mt-3 text-zinc-400">Browse our construction supplies and add what you need.</p><Link href="/products" className="mt-6 inline-block rounded-xl bg-orange-500 px-5 py-3 font-semibold">Browse products</Link></div></div>;
  return <div className="min-h-screen bg-black px-4 pb-20 pt-28 text-white sm:px-6"><div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[1fr_360px]"><section><h1 className="text-4xl font-bold">Your cart</h1><div className="mt-6 space-y-4">{items.map((item) => <article key={item.productId} className="flex gap-4 rounded-2xl border border-zinc-800 bg-zinc-950 p-4"><ProductImage src={item.imageUrl} alt={item.name} className="h-24 w-24 shrink-0 rounded-xl" /><div className="min-w-0 flex-1"><h2 className="font-semibold">{item.name}</h2><p className="mt-1 text-sm text-zinc-400">{formatCurrency(item.price)} / {item.unit}</p><p className="mt-1 text-xs text-zinc-500">Up to {item.stock} available</p><div className="mt-4 flex flex-wrap items-center justify-between gap-3"><div className="flex items-center gap-2"><button onClick={() => updateQuantity(item.productId, item.quantity - 1)} className="h-8 w-8 rounded-lg bg-zinc-800">−</button><span className="min-w-6 text-center">{item.quantity}</span><button onClick={() => updateQuantity(item.productId, item.quantity + 1)} className="h-8 w-8 rounded-lg bg-zinc-800">+</button></div><button onClick={() => removeItem(item.productId)} className="text-sm text-red-300 hover:text-red-200">Remove</button></div></div></article>)}</div></section><aside className="h-fit rounded-3xl border border-zinc-800 bg-zinc-950 p-6"><h2 className="text-xl font-bold">Order summary</h2><div className="mt-5 space-y-3 text-zinc-300"><div className="flex justify-between"><span>Subtotal</span><span>{formatCurrency(totals.subtotal)}</span></div><div className="flex justify-between"><span>GST (18%)</span><span>{formatCurrency(totals.tax)}</span></div><div className="flex justify-between border-t border-zinc-800 pt-3 text-lg font-bold text-white"><span>Total</span><span>{formatCurrency(totals.total)}</span></div></div><button onClick={proceed} className="mt-6 w-full rounded-xl bg-orange-500 py-3 font-semibold hover:bg-orange-600">Proceed to checkout</button>{!user && <p className="mt-3 text-center text-xs text-zinc-500">You can browse as a guest. Sign-in is required only to place the order.</p>}</aside></div></div>;
}
