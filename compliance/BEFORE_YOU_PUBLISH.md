# Before You Publish — OneSoftwareOffice Compliance Checklist

This app was audited as a **client-side web SPA** (no user accounts, no backend database, no ads/analytics, no payments, no Android/Play Store binary yet) with **AI features (`@google/genai` + Web Speech API)** enabled.

> **Important:** Have a qualified legal advisor review the templates in `src/compliance/LegalPages.tsx` before commercial launch.

## 1. Replace `TODO_*` Placeholders in One Place
Edit `src/compliance/compliance.config.ts` (or set matching `VITE_*` env vars from `.env.example`):

- [ ] `legalEntityName` — currently `"TODO_LEGAL_NAME"`
- [ ] `registeredLocation` — currently `"TODO_CITY_STATE_INDIA"`
- [ ] `supportEmail` — currently `"TODO_SUPPORT_EMAIL@example.com"`
- [ ] `grievanceOfficerName` — currently `"TODO_GRIEVANCE_OFFICER_NAME"`
- [ ] `grievanceOfficerEmail` — currently `"TODO_GRIEVANCE_EMAIL@example.com"`
- [ ] `VITE_PUBLIC_BASE_URL` — your production HTTPS origin (e.g. `https://onesoftwareoffice.example.com`)

## 2. Production Security Headers & SPA Routing
Because this app uses clean client-side routes (`/privacy-policy`, `/terms`, `/cookies`, `/grievance`, `/accessibility`, `/licenses`), configure your static host (Vercel / Netlify / Cloudflare Pages / Nginx) to:
- [ ] Rewrite unknown paths to `/index.html` (`200`).
- [ ] Enforce HTTPS + HSTS (`Strict-Transport-Security: max-age=31536000; includeSubDomains`).
- [ ] Serve HTTP security headers (`X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, `X-Frame-Options: DENY`, `Permissions-Policy: camera=(), geolocation=(), payment=(), microphone=(self)`).
- [ ] Serve a tested `Content-Security-Policy` allowing `'self'`, `https://generativelanguage.googleapis.com`, `https://fonts.googleapis.com` / `https://fonts.gstatic.com` (if users opt in), and `'unsafe-inline'` only where needed by your bundler/WebGL preview.

## 3. Vendor, Privacy & Backend Upgrades (If Scope Expands)
- [ ] **Real Grievance Intake:** Currently `/grievance` generates a local Ticket ID receipt because no backend server exists. Connect a real email/ticket endpoint before commercial launch.
- [ ] **Gemini API Key Proxy (Recommended for SaaS):** If you ever pay for users' Gemini API calls, add a server-side proxy — never embed a shared Gemini API key in client bundles or `VITE_*` vars.
- [ ] **If you add accounts, databases, payments, analytics, or ads later:** Re-run the compliance audit to enable versioned `consent_logs`, 1-year `security_audit_logs`, `/delete-account`, `/privacy-rights`, age-gating, and GST/invoice tax rules.
- [ ] Review Google's **Gemini API Terms of Service** and Data Processing Addendum (DPA) if handling client data.

## 4. Accessibility & Pre-Launch QA
- [ ] Run Lighthouse / axe-core on `/`, `/privacy-policy`, and `/grievance`.
- [ ] Verify keyboard Tab order and contrast on desktop and mobile viewports.
- [ ] Verify external `fonts.googleapis.com` requests do **NOT** fire before opting in via the Consent Banner, and disappear immediately when withdrawn in **Your Privacy Choices**.
