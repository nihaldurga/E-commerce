"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/components/providers/AuthProvider";
import { useToast } from "@/components/providers/ToastProvider";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const candidate = searchParams.get("next");
  const next = candidate?.startsWith("/") && !candidate.startsWith("//") ? candidate : "/products";
  const { user, loading, login, register } = useAuth();
  const { notify } = useToast();
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => { if (!loading && user) router.replace(next); }, [loading, user, next, router]);
  const submit = async (event) => {
    event.preventDefault(); setSubmitting(true); setError("");
    const result = mode === "login" ? await login(form) : await register(form);
    setSubmitting(false);
    if (!result.ok) { setError(result.data.error || "Please try again."); return; }
    notify(mode === "login" ? "Welcome back." : "Your account is ready.");
    router.push(next); router.refresh();
  };

  return <div className="min-h-screen bg-black px-4 pb-16 pt-28 text-white"><div className="mx-auto max-w-md rounded-3xl border border-zinc-800 bg-zinc-950 p-6 shadow-2xl sm:p-8"><p className="text-sm font-semibold uppercase tracking-widest text-orange-300">Sri Durga Traders</p><h1 className="mt-3 text-3xl font-bold">{mode === "login" ? "Sign in to checkout" : "Create your account"}</h1><p className="mt-2 text-sm text-zinc-400">Your cart is kept on this device while you sign in.</p><div className="mt-6 grid grid-cols-2 rounded-xl bg-zinc-900 p-1"><button onClick={() => setMode("login")} className={`rounded-lg py-2 text-sm ${mode === "login" ? "bg-zinc-700 text-white" : "text-zinc-400"}`}>Sign in</button><button onClick={() => setMode("register")} className={`rounded-lg py-2 text-sm ${mode === "register" ? "bg-zinc-700 text-white" : "text-zinc-400"}`}>Register</button></div><form onSubmit={submit} className="mt-6 space-y-4">{mode === "register" && <label className="grid gap-2 text-sm">Name<input required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} className="rounded-xl border border-zinc-700 bg-zinc-900 p-3 outline-none focus:border-orange-500" /></label>}<label className="grid gap-2 text-sm">Email<input required type="email" autoComplete="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} className="rounded-xl border border-zinc-700 bg-zinc-900 p-3 outline-none focus:border-orange-500" /></label><label className="grid gap-2 text-sm">Password<input required minLength="8" type="password" autoComplete={mode === "login" ? "current-password" : "new-password"} value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} className="rounded-xl border border-zinc-700 bg-zinc-900 p-3 outline-none focus:border-orange-500" /><span className="text-xs text-zinc-500">At least 8 characters.</span></label>{error && <p role="alert" className="rounded-xl border border-red-500/30 bg-red-950/50 p-3 text-sm text-red-200">{error}</p>}<button disabled={submitting} className="w-full rounded-xl bg-orange-500 py-3 font-semibold text-white hover:bg-orange-600 disabled:opacity-60">{submitting ? "Please wait…" : mode === "login" ? "Sign in" : "Create account"}</button></form><button onClick={() => router.push("/products")} className="mt-4 w-full rounded-xl border border-zinc-700 py-3 text-sm font-medium text-zinc-200 hover:border-zinc-500">Continue as Demo User</button><p className="mt-5 text-center text-sm text-zinc-500">Want to keep browsing? <Link href="/products" className="text-orange-300 hover:text-orange-200">View products</Link></p></div></div>;
}

export default function LoginPage() { return <Suspense fallback={<div className="min-h-screen bg-black" />}><LoginForm /></Suspense>; }
