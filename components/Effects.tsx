"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { captureUtm } from "@/lib/analytics.ts";

/** Entrance reveals for [data-reveal] (staggered with --i) and UTM capture. Content is never hidden without JS. */
export function Effects() {
  const path = usePathname();
  useEffect(() => { captureUtm(); }, []);
  useEffect(() => {
    const els = document.querySelectorAll<HTMLElement>("[data-reveal]:not(.is-in)");
    if (!("IntersectionObserver" in window)) { els.forEach((e) => e.classList.add("is-in")); return; }
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); }
    }, { rootMargin: "0px 0px -8% 0px" });
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, [path]);
  return null;
}
