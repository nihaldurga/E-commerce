"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/providers/AuthProvider";
import { useCart } from "@/components/providers/CartProvider";
import { useToast } from "@/components/providers/ToastProvider";

export default function Navbar() {
  const router = useRouter();
  const { user, loading, logout } = useAuth();
  const { count, setIsOpen } = useCart();
  const { notify } = useToast();
  const signOut = async () => { await logout(); notify("You have been signed out."); router.push("/"); router.refresh(); };

  return <nav className="fixed top-0 z-50 w-full border-b border-zinc-800 bg-black/85 backdrop-blur">
    <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
      <Link href="/" className="flex min-w-0 items-center gap-2"><Image src="/logo.png" alt="Sri Durga Traders" width={38} height={38} priority /><span className="truncate text-base font-bold text-white sm:text-xl">Sri Durga Traders</span></Link>
      <div className="hidden items-center gap-6 text-sm text-zinc-300 md:flex"><Link href="/products" className="hover:text-white">Products</Link><Link href="/orders" className="hover:text-white">My orders</Link><Link href="/#about" className="hover:text-white">About</Link><Link href="/contact" className="hover:text-white">Contact</Link>{user?.role === "admin" && <Link href="/admin" className="text-orange-300 hover:text-orange-200">Admin</Link>}</div>
      <div className="flex items-center gap-2"><button onClick={() => setIsOpen(true)} className="relative rounded-lg border border-zinc-700 px-3 py-2 text-sm font-medium hover:border-orange-400">Cart <span className="ml-1 rounded-full bg-orange-500 px-1.5 py-0.5 text-xs text-white">{count}</span></button>{loading ? null : user ? <><span className="hidden max-w-24 truncate text-sm text-zinc-400 lg:block">{user.name}</span><button onClick={signOut} className="hidden rounded-lg px-3 py-2 text-sm text-zinc-300 hover:bg-zinc-900 sm:block">Sign out</button></> : <Link href="/login" className="rounded-lg bg-white px-3 py-2 text-sm font-semibold text-black hover:bg-orange-500 hover:text-white">Sign in</Link>}</div>
    </div>
  </nav>;
}
