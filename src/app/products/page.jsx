import { connectDB } from "@/lib/mongodb";
import Product from "@/models/Product";
import ProductCatalog from "@/components/ProductCatalog";

export const dynamic = "force-dynamic";

export default async function ProductsPage({ searchParams }) {
  const { category = "" } = await searchParams;
  await connectDB();
  const products = JSON.parse(JSON.stringify(await Product.find().sort({ createdAt: -1 }).lean()));

  return <div className="min-h-screen bg-black px-4 pb-20 pt-28 text-white sm:px-6"><div className="mx-auto max-w-7xl"><div className="mb-8"><p className="text-sm font-semibold uppercase tracking-widest text-orange-300">Construction supplies</p><h1 className="mt-2 text-4xl font-bold sm:text-5xl">Find the right material</h1><p className="mt-3 max-w-2xl text-zinc-400">Browse quality paints, sanitaryware, plumbing, electrical, and hardware supplies. Add what you need to your cart as a guest, then sign in only when you are ready to check out.</p></div><ProductCatalog products={products} initialCategory={category} /></div></div>;
}
