"use client";
import { useEffect, useState } from "react";

/** San Antonio's current time, so a visitor in another state knows whether we're likely answering. */
export function LocalTime({ lang }: { lang: string }) {
  const [now, setNow] = useState<string>("—");
  useEffect(() => {
    const f = () => setNow(new Intl.DateTimeFormat(lang === "es" ? "es-US" : "en-US", { hour: "numeric", minute: "2-digit", timeZone: "America/Chicago" }).format(new Date()));
    f();
    const t = setInterval(f, 30_000);
    return () => clearInterval(t);
  }, [lang]);
  return <time suppressHydrationWarning>{now}</time>;
}
