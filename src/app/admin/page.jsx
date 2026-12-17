import Link from "next/link";
import ProductForm from "@/components/admin/ProductForm";

export default function AdminPage() {
  return <div className="min-h-screen bg-black px-4 pb-20 pt-28 text-white sm:px-6"><div className="mx-auto max-w-5xl"><div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="text-sm font-semibold uppercase tracking-widest text-orange-300">Admin dashboard</p><h1 className="mt-2 text-4xl font-bold">Add a product</h1><p className="mt-2 text-zinc-400">Products appear in the storefront as soon as they are saved.</p></div><div className="flex gap-3"><Link href="/admin/products" className="rounded-xl border border-zinc-700 px-4 py-3 text-sm font-medium hover:border-zinc-500">Manage products</Link><Link href="/admin/orders" className="rounded-xl bg-orange-500 px-4 py-3 text-sm font-semibold hover:bg-orange-600">View orders</Link></div></div><div className="mt-8 rounded-3xl border border-zinc-800 bg-zinc-950 p-5 sm:p-7"><ProductForm /></div></div></div>;
}
