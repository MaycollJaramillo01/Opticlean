"use client";
import { waLink } from "@/lib/whatsapp.ts";
import { track } from "@/lib/analytics.ts";
import { IconWhatsApp } from "./Icons.tsx";

/** Any WhatsApp CTA rendered from a server component. Message is prepared; the visitor sends it. */
export function WaLink({ message, children, className = "btn btn--accent", event = "whatsapp_click", params = {}, icon = true }: {
  message: string; children: React.ReactNode; className?: string; event?: string;
  params?: Record<string, string | number>; icon?: boolean;
}) {
  return (
    <a className={className} href={waLink(message)} target="_blank" rel="noopener noreferrer" onClick={() => track(event, params)}>
      {icon && <IconWhatsApp />}{children}
    </a>
  );
}

export function TelLink({ href, children, className }: { href: string; children: React.ReactNode; className?: string }) {
  return <a className={className} href={href} onClick={() => track("phone_click")}>{children}</a>;
}
