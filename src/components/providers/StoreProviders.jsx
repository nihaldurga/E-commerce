"use client";

import { AuthProvider } from "@/components/providers/AuthProvider";
import { CartProvider } from "@/components/providers/CartProvider";
import { ToastProvider } from "@/components/providers/ToastProvider";

export default function StoreProviders({ children }) {
  return <ToastProvider><AuthProvider><CartProvider>{children}</CartProvider></AuthProvider></ToastProvider>;
}
