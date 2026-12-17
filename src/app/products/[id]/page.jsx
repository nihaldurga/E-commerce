import mongoose from "mongoose";
import { notFound } from "next/navigation";
import ProductDetails from "@/components/ProductDetails";
import { connectDB } from "@/lib/mongodb";
import Product from "@/models/Product";

export const dynamic = "force-dynamic";

export default async function ProductPage({ params }) {
  const { id } = await params;
  if (!mongoose.isValidObjectId(id)) notFound();
  await connectDB();
  const product = await Product.findById(id).lean();
  if (!product) notFound();
  return <div className="min-h-screen bg-black px-4 pb-20 pt-28 text-white sm:px-6"><ProductDetails product={JSON.parse(JSON.stringify(product))} /></div>;
}
