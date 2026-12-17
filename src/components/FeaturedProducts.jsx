import Link from "next/link";

export default function FeaturedProducts() {
  return (
   <section className="py-20 bg-gray-100">
  <div className="container mx-auto px-6">

    <h2 className="text-4xl font-bold text-center mb-12">
      Our Products
    </h2>

    <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">

      {[
        "Cement",
        "Steel",
        "Paints",
        "Tiles"
      ].map((item) => (
        <div
          key={item}
          className="bg-white rounded-2xl shadow-lg overflow-hidden hover:scale-105 transition"
        >
          <div className="flex h-56 items-center justify-center bg-gradient-to-br from-orange-500/20 to-zinc-900 text-2xl font-bold text-zinc-500">
            {item}
          </div>

          <div className="p-5">
            <h3 className="text-xl font-bold">{item}</h3>
            <Link href={`/products?category=${item}`} className="mt-4 inline-block font-semibold text-orange-500">View products →</Link>
          </div>
        </div>
      ))}
    </div>
  </div>
</section>
  );
}
