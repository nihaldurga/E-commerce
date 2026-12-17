export default function ProductsLoading() {
  return <div className="min-h-screen bg-black px-6 pb-20 pt-28"><div className="mx-auto max-w-7xl animate-pulse"><div className="h-10 w-72 rounded bg-zinc-800" /><div className="mt-6 h-12 rounded-xl bg-zinc-900" /><div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{Array.from({ length: 6 }).map((_, index) => <div key={index} className="h-96 rounded-3xl bg-zinc-900" />)}</div></div></div>;
}
