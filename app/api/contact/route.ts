import { site } from "@/content/site.ts";

// Sends the contact form to the sales inbox through Resend's HTTP API (no SDK).
// Needs RESEND_API_KEY and CONTACT_FROM_EMAIL (a sender on a domain verified in Resend). CONTACT_TO_EMAIL defaults to site.email.
const REASONS = ["product", "retail", "wholesale", "shipping", "quote", "other"];
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// ponytail: in-memory rate limit, per server instance. On serverless it resets per cold start; use Upstash/Vercel KV if abuse shows up.
const hits = new Map<string, number[]>();
function limited(ip: string, max = Number(process.env.CONTACT_RATE_LIMIT ?? 5), windowMs = 10 * 60_000) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < windowMs);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > max;
}

const clean = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "").trim().slice(0, max) : "");
const escapeHtml = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
  if (limited(ip)) return Response.json({ error: "rate_limited" }, { status: 429 });

  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return Response.json({ error: "bad_request" }, { status: 400 }); }

  // Spam traps: hidden field filled, or submitted faster than a person can type.
  if (clean(body.website, 200) || Number(body.elapsed) < 2500) return Response.json({ ok: true });

  const f = {
    name: clean(body.name, 120), email: clean(body.email, 200), phone: clean(body.phone, 40),
    reason: clean(body.reason, 20), message: clean(body.message, 3000), lang: clean(body.lang, 2),
  };
  if (!f.name || !EMAIL.test(f.email) || !REASONS.includes(f.reason) || f.message.length < 10) {
    return Response.json({ error: "invalid" }, { status: 422 });
  }

  const key = process.env.RESEND_API_KEY, from = process.env.CONTACT_FROM_EMAIL;
  if (!key || !from) return Response.json({ error: "email_not_configured" }, { status: 503 });

  const rows = [["Name", f.name], ["Email", f.email], ["Phone", f.phone || "—"], ["Reason", f.reason], ["Language", f.lang]];
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from, to: [process.env.CONTACT_TO_EMAIL || site.email], reply_to: f.email,
      subject: `Website message (${f.reason}) — ${f.name}`,
      text: `${rows.map(([k, v]) => `${k}: ${v}`).join("\n")}\n\n${f.message}`,
      html: `${rows.map(([k, v]) => `<p><b>${k}:</b> ${escapeHtml(v)}</p>`).join("")}<p style="white-space:pre-wrap">${escapeHtml(f.message)}</p>`,
    }),
  });
  if (!res.ok) return Response.json({ error: "send_failed" }, { status: 502 });
  return Response.json({ ok: true });
}
