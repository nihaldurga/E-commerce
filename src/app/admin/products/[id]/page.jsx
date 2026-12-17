"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import ProductForm from "@/components/admin/ProductForm";

export default function EditProductPage() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => { if (!id) return; fetch(`/api/products/${id}`).then(async (response) => { const data = await response.json(); if (!response.ok) setError(data.error || "Product not found."); else setProduct(data); }).catch(() => setError("Could not load this product.")); }, [id]);
  return <div className="min-h-screen bg-black px-4 pb-20 pt-28 text-white sm:px-6"><div className="mx-auto max-w-5xl"><Link href="/admin/products" className="text-sm text-orange-300 hover:text-orange-200">← Back to products</Link><h1 className="mt-4 text-4xl font-bold">Edit product</h1><div className="mt-7 rounded-3xl border border-zinc-800 bg-zinc-950 p-5 sm:p-7">{error ? <p className="text-red-200">{error}</p> : product ? <ProductForm product={product} /> : <div className="h-96 animate-pulse rounded-2xl bg-zinc-900" />}</div></div></div>;
}
