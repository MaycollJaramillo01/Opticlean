"use client";
import { useEffect, useRef } from "react";

/** Muted loop that only downloads when it nears the viewport and stays still under reduced motion. */
export function LazyVideo({ src, poster, label, width, height }: { src: string; poster: string; label: string; width: number; height: number }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) { v.pause(); return; }
      if (!v.src) v.src = src;
      if (!still) v.play().catch(() => {});
    }, { rootMargin: "200px" });
    io.observe(v);
    return () => io.disconnect();
  }, [src]);
  return <video ref={ref} poster={poster} muted loop playsInline preload="none" aria-label={label} width={width} height={height} />;
}
