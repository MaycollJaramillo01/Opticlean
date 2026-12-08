"use client";
import { useEffect, useState } from "react";
import type { Dict } from "@/lib/i18n.ts";

const GTM = process.env.NEXT_PUBLIC_GTM_ID;
const KEY = "opticlean-consent";

/** Loads Google Tag Manager only after the visitor allows analytics. Renders nothing when no GTM ID is configured. */
export function Consent({ dict }: { dict: Dict }) {
  const [choice, setChoice] = useState<string | null>("pending");
  useEffect(() => { setChoice(localStorage.getItem(KEY)); }, []);
  useEffect(() => {
    if (!GTM || choice !== "granted" || document.getElementById("gtm")) return;
    (window.dataLayer ??= []).push({ "gtm.start": Date.now(), event: "gtm.js" });
    const s = document.createElement("script");
    s.id = "gtm"; s.async = true; s.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(GTM)}`;
    document.head.appendChild(s);
  }, [choice]);
  if (!GTM || choice !== null) return null;
  const decide = (v: string) => { localStorage.setItem(KEY, v); setChoice(v); };
  return (
    <div className="consent" role="region" aria-label="Cookies">
      <p className="small">{dict.consent.text}</p>
      <div className="consent__actions">
        <button type="button" className="btn btn--light btn--small" onClick={() => decide("granted")}>{dict.consent.accept}</button>
        <button type="button" className="btn btn--light btn--small" onClick={() => decide("denied")}>{dict.consent.decline}</button>
      </div>
    </div>
  );
}
