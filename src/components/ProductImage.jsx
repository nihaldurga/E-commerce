"use client";

/* eslint-disable @next/next/no-img-element */
import { useState } from "react";

export default function ProductImage({ src, alt, className = "" }) {
  const [failedSrc, setFailedSrc] = useState("");
  if (!src || failedSrc === src) {
    return <div aria-label={`${alt} image unavailable`} className={`flex items-center justify-center bg-gradient-to-br from-orange-500/20 via-zinc-900 to-zinc-950 text-center text-sm font-medium text-zinc-400 ${className}`}>Sri Durga<br />Traders</div>;
  }
  return <img src={src} alt={alt} className={`object-cover ${className}`} onError={() => setFailedSrc(src)} />;
}
