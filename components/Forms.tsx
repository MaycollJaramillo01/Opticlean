"use client";
import { useRef, useState } from "react";
import type { Dict } from "@/lib/i18n.ts";
import { waLink, wholesaleMessage } from "@/lib/whatsapp.ts";
import { track } from "@/lib/analytics.ts";
import { IconWhatsApp } from "./Icons.tsx";

type Errors = Record<string, string>;
type Field = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Validates on blur, re-validates on input once a field has an error, summarises on submit. */
function useValidation(validate: (name: string, value: string) => string) {
  const [errors, setErrors] = useState<Errors>({});
  const check = (el: Field) => {
    const msg = validate(el.name, el.value.trim());
    setErrors((e) => ({ ...e, [el.name]: msg }));
    return msg;
  };
  const bind = (name: string) => ({
    name, id: `f-${name}`,
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `e-${name}` : undefined,
    onBlur: (e: React.SyntheticEvent<Field>) => { check(e.currentTarget); },
    onInput: (e: React.SyntheticEvent<Field>) => { if (errors[name]) check(e.currentTarget); },
  });
  const validateForm = (form: HTMLFormElement, names: string[]) => {
    const next: Errors = {};
    for (const n of names) {
      const el = form.elements.namedItem(n) as HTMLInputElement | null;
      if (el) next[n] = validate(n, el.value.trim());
    }
    setErrors(next);
    const first = names.find((n) => next[n]);
    if (first) (form.elements.namedItem(first) as HTMLElement | null)?.focus();
    return !first;
  };
  return { errors, bind, validateForm };
}

const Err = ({ name, errors }: { name: string; errors: Errors }) =>
  errors[name] ? <p id={`e-${name}`} className="field__error is-shake">{errors[name]}</p> : null;

export function ContactForm({ dict }: { dict: Dict }) {
  const t = dict.contact;
  const started = useRef(Date.now());
  const [state, setState] = useState<"idle" | "sending" | "ok" | "error">("idle");
  const [summary, setSummary] = useState(false);
  const [draft, setDraft] = useState("");
  const required = ["name", "email", "reason", "message"];
  const { errors, bind, validateForm } = useValidation((n, v) => {
    if (required.includes(n) && !v) return t.errors.required;
    if (n === "email" && !EMAIL.test(v)) return t.errors.email;
    if (n === "message" && v.length < 10) return t.errors.short;
    return "";
  });

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    if (!validateForm(form, required)) { setSummary(true); return; }
    setSummary(false);
    const data = Object.fromEntries(new FormData(form)) as Record<string, string>;
    setDraft(`${dict.wa.contactIntro}\n${data.message}`);
    setState("sending");
    try {
      const res = await fetch("/api/contact", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, elapsed: Date.now() - started.current, lang: document.documentElement.lang }),
      });
      if (!res.ok) throw new Error(String(res.status));
      setState("ok");
      form.reset();
      track("contact_form_submit", { reason: data.reason }); // the reason only, never the contents
    } catch {
      setState("error");
    }
  }

  if (state === "ok") return <div className="alert alert--ok" role="status"><p>{t.success}</p></div>;
  return (
    <form className="form-grid" noValidate onSubmit={onSubmit} aria-labelledby="contact-form-title">
      {summary && <p className="alert alert--err span-2" role="alert">{t.errors.summary}</p>}
      <div className="field">
        <label htmlFor="f-name">{t.name}</label>
        <input {...bind("name")} autoComplete="name" required maxLength={120} />
        <Err name="name" errors={errors} />
      </div>
      <div className="field">
        <label htmlFor="f-email">{t.emailField}</label>
        <input {...bind("email")} type="email" autoComplete="email" required maxLength={200} />
        <Err name="email" errors={errors} />
      </div>
      <div className="field">
        <label htmlFor="f-phone">{t.phoneField}</label>
        <input {...bind("phone")} type="tel" autoComplete="tel" maxLength={40} />
      </div>
      <div className="field">
        <label htmlFor="f-reason">{t.reason}</label>
        <select {...bind("reason")} required defaultValue="">
          <option value="" disabled>—</option>
          {Object.entries(t.reasons).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <Err name="reason" errors={errors} />
      </div>
      <div className="field span-2">
        <label htmlFor="f-message">{t.message}</label>
        <textarea {...bind("message")} required maxLength={3000} />
        <Err name="message" errors={errors} />
      </div>
      <div className="hp" aria-hidden="true">
        <label htmlFor="f-website">Website</label>
        <input id="f-website" name="website" tabIndex={-1} autoComplete="off" />
      </div>
      <div className="span-2 stack">
        {state === "error" && (
          <div className="alert alert--err" role="alert">
            <p>{t.error}</p>
            <button type="submit" className="btn btn--quiet btn--small">{t.retry}</button>
            <a className="btn btn--accent btn--small" href={waLink(draft)} target="_blank" rel="noopener noreferrer"
              onClick={() => track("whatsapp_click", { location: "contact_fallback", request_type: "contact" })}>
              <IconWhatsApp /> {t.fallback}
            </a>
          </div>
        )}
        <button type="submit" className="btn btn--primary" disabled={state === "sending"} aria-busy={state === "sending"}>
          {state === "sending" ? t.sending : t.submit}
        </button>
      </div>
    </form>
  );
}

export function WholesaleForm({ dict }: { dict: Dict }) {
  const t = dict.wholesale;
  const [summary, setSummary] = useState(false);
  const required = ["name", "business", "city", "state", "products", "quantity"];
  const { errors, bind, validateForm } = useValidation((n, v) => (required.includes(n) && !v ? dict.contact.errors.required : ""));

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    if (!validateForm(form, required)) { setSummary(true); return; }
    setSummary(false);
    const d = Object.fromEntries(new FormData(form)) as Record<string, string>;
    const msg = wholesaleMessage(dict.wa, {
      name: d.name.trim(), business: d.business.trim(), city: d.city.trim(), state: d.state.trim(),
      products: d.products.trim(), quantity: d.quantity.trim(), comments: d.comments,
    });
    track("wholesale_quote_click", { location: "wholesale_form", request_type: "wholesale" });
    window.open(waLink(msg), "_blank", "noopener,noreferrer");
  }

  const field = (name: string, label: string, opts: { hint?: string; auto?: string; area?: boolean; span?: boolean; optional?: boolean } = {}) => (
    <div className={`field${opts.span ? " span-2" : ""}`}>
      <label htmlFor={`f-${name}`}>{label}</label>
      {opts.hint && <p id={`h-${name}`} className="field__hint">{opts.hint}</p>}
      {opts.area
        ? <textarea {...bind(name)} maxLength={1000} />
        : <input {...bind(name)} autoComplete={opts.auto} required={!opts.optional} maxLength={160}
            aria-describedby={[errors[name] && `e-${name}`, opts.hint && `h-${name}`].filter(Boolean).join(" ") || undefined} />}
      <Err name={name} errors={errors} />
    </div>
  );

  return (
    <form className="form-grid" noValidate onSubmit={onSubmit} aria-labelledby="wholesale-form-title">
      {summary && <p className="alert alert--err span-2" role="alert">{dict.contact.errors.summary}</p>}
      {field("name", t.name, { auto: "name" })}
      {field("business", t.business, { auto: "organization" })}
      {field("city", t.city, { auto: "address-level2" })}
      {field("state", t.state, { auto: "address-level1" })}
      {field("products", t.products, { hint: t.productsHint, span: true })}
      {field("quantity", t.quantity, { hint: t.quantityHint, span: true })}
      {field("comments", t.comments, { area: true, span: true, optional: true })}
      <div className="span-2 stack">
        <button type="submit" className="btn btn--accent"><IconWhatsApp /> {t.submit}</button>
        <p className="small muted">{t.privacy}</p>
      </div>
    </form>
  );
}
