# Deployment

The site is a Next.js 16 app. Every public page is pre-rendered at build time; only `/api/contact` (e-mail) and the small language-redirect proxy run on the server. Chosen hosting: **Vercel or Netlify** (both give free SSL and run the API route).

## Vercel (recommended, zero config)

1. Push the project to a Git repository (GitHub/GitLab).
2. vercel.com → Add New Project → import the repository. Framework is detected; build `next build`, output automatic.
3. Settings → Environment Variables (Production and Preview), from `.env.example`:
   - `NEXT_PUBLIC_SITE_URL` = `https://theopticlean.com` (no trailing slash)
   - `RESEND_API_KEY`, `CONTACT_FROM_EMAIL`, `CONTACT_TO_EMAIL` (see below)
   - `NEXT_PUBLIC_GTM_ID` (optional)
4. Settings → Domains → add `theopticlean.com` and `www.theopticlean.com`; set the DNS records Vercel shows at the registrar. SSL is issued automatically. Redirect `www` → apex (or the reverse) in the same screen.
5. Deploy. Every push to the main branch redeploys; pull requests get preview URLs.

## Netlify

Netlify runs Next.js through its official adapter (installed automatically when it detects Next.js). Import the repository, keep build command `npm run build`, add the same environment variables, then add the custom domain under Domain management. SSL is automatic.

## Contact form e-mail (Resend)

The form posts to `/api/contact`, which validates, rate-limits, drops spam (hidden honeypot field + minimum fill time) and sends through Resend's HTTP API. Credentials stay on the server.

1. Create a Resend account, add the domain `theopticlean.com`, add the DNS records it gives (SPF/DKIM), wait for "Verified".
2. Create an API key with "sending" permission → `RESEND_API_KEY`.
3. `CONTACT_FROM_EMAIL` = `Opticlean Website <web@theopticlean.com>` (any address on the verified domain).
4. `CONTACT_TO_EMAIL` = the sales inbox (defaults to the e-mail in `content/site.ts`).

Until these are set the API answers `503` and the form shows an error with **Try again** and **Send it on WhatsApp instead** (message pre-filled), so no inquiry is lost. Free tier limits apply; no cost is incurred without the owner creating the account.

## Analytics (optional)

Set `NEXT_PUBLIC_GTM_ID`. A consent banner appears (Allow / Decline, equal weight); GTM loads only after "Allow". Without the variable, no banner and no tracking. In GTM, create GA4 event tags for the custom events listed in `SEO-REPORT.md` → Analytics. The site never sends form contents to analytics.

## Security headers

Set in `next.config.ts` for every route: Content-Security-Policy, HSTS, X-Frame-Options DENY, X-Content-Type-Options, Referrer-Policy, Permissions-Policy. If you add a third-party script (chat widget, map embed), add its host to the CSP there.

## Old URLs

The previous site could not be reached during the build, so its URLs are unknown. Generic redirects (`/shop`, `/products`, `/about-us`, `/contact-us`, `/product/:slug`) are in `next.config.ts` → `redirects()`. When the old URL list is known, add one line per URL there.

## After going live

1. Submit `https://theopticlean.com/sitemap.xml` in Google Search Console (verify the domain with a DNS TXT record).
2. Put the website URL on Google Business Profile, Instagram and Facebook (see `SEO-REPORT.md`).
3. Send a test message from the contact form; check the inbox and spam folder.
4. Open a product on a phone and press "Request Price via WhatsApp" to confirm it opens the WhatsApp Business app on +1 210-753-0404.

## Local production check

```powershell
npm run build
npm start          # http://localhost:3000
npm run test:e2e   # starts its own server on port 3100
```
