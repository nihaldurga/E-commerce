"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { useToast } from "@/components/providers/ToastProvider";

const CartContext = createContext(null);
const STORAGE_KEY = "sdt_guest_cart";

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [hasHydrated, setHasHydrated] = useState(false);
  const { notify } = useToast();

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const saved = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || "[]");
        if (Array.isArray(saved)) setItems(saved);
      } catch {
        window.localStorage.removeItem(STORAGE_KEY);
      } finally {
        setHasHydrated(true);
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (hasHydrated) window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items, hasHydrated]);

  const addItem = (product, quantity = 1) => {
    const productId = String(product.productId || product._id || "");
    const stock = Number(product.stock || 0);
    if (!productId || product.isAvailable === false || stock < 1) {
      notify("This product is currently out of stock.", "error");
      return;
    }
    setItems((current) => {
      const existing = current.find((item) => item.productId === productId);
      if (existing) {
        if (existing.quantity >= stock) {
          notify(`Only ${stock} available for this product.`, "error");
          return current;
        }
        return current.map((item) => item.productId === productId ? { ...item, quantity: Math.min(stock, item.quantity + quantity), stock } : item);
      }
      return [...current, { productId, name: product.name, price: Number(product.price), imageUrl: product.imageUrl || "", stock, unit: product.unit || "piece", quantity: Math.min(stock, Math.max(1, quantity)) }];
    });
    setIsOpen(true);
    notify(`${product.name} added to cart.`);
  };

  const updateQuantity = (productId, quantity) => {
    setItems((current) => current.flatMap((item) => {
      if (item.productId !== productId) return [item];
      const nextQuantity = Math.min(Number(item.stock || 0), Number(quantity));
      return nextQuantity > 0 ? [{ ...item, quantity: nextQuantity }] : [];
    }));
  };

  const removeItem = (productId) => {
    setItems((current) => current.filter((item) => item.productId !== productId));
    notify("Item removed from cart.");
  };

  const clearCart = () => setItems([]);
  const count = useMemo(() => items.reduce((sum, item) => sum + item.quantity, 0), [items]);

  return <CartContext.Provider value={{ items, count, isOpen, setIsOpen, hasHydrated, addItem, updateQuantity, removeItem, clearCart }}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used within CartProvider");
  return context;
}
