export default function OrderStatusBadge({ status }) {
  const colors = { Pending: "bg-amber-500/15 text-amber-200", Confirmed: "bg-blue-500/15 text-blue-200", Packed: "bg-violet-500/15 text-violet-200", Delivered: "bg-emerald-500/15 text-emerald-200", Cancelled: "bg-red-500/15 text-red-200" };
  return <span className={`rounded-full px-3 py-1 text-xs font-semibold ${colors[status] || "bg-zinc-800 text-zinc-300"}`}>{status}</span>;
}
