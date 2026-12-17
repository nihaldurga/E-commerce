import { TAX_RATE } from "@/lib/constants";

export function cartTotals(items = []) {
  const subtotal = items.reduce((sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 0), 0);
  const tax = Number((subtotal * TAX_RATE).toFixed(2));
  return { subtotal, tax, total: Number((subtotal + tax).toFixed(2)) };
}

export function formatCurrency(value) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2 }).format(value || 0);
}
