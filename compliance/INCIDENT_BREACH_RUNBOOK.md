# Incident & Data Breach Response Runbook — OneSoftwareOffice

Prepared for **India CERT-In (6-hour window)**, **India DPDP Act, 2023 / Rules, 2025 (72-hour Board notification)**, and **EU GDPR Art. 33/34 (72-hour Supervisory Authority notification)**.

Because `OneSoftwareOffice` currently runs purely client-side with **no backend database or user accounts**, most incidents will involve either (a) static hosting compromise / supply-chain XSS, or (b) leaked user-supplied Gemini API keys.

## Phase 1: Immediate Triage & Containment (0–2 Hours)
1. **Confirm & isolate:** Identify affected host deployment, compromised npm package, or exposed API key.
2. **Containment:** Roll back compromised deployment on GitHub / hosting provider; revoke and rotate any affected keys or deployment tokens.
3. **Preserve evidence (180-day CERT-In log rule if server/host logs exist):** Export hosting/CDN logs, Git commit history, and error logs with timestamps in UTC.

## Phase 2: Statutory Notification Deadlines
- **Within 6 Hours — India CERT-In** (`incident@cert-in.org.in` / CERT-In reporting portal):
  - Required for cyber security incidents falling under CERT-In directions (website defacement, unauthorized access, malicious code injection, data breach).
  - Include: incident type, UTC discovery time, affected domain/asset, root cause (known/suspected), containment steps taken, and contact details from `src/compliance/compliance.config.ts`.
- **Within 72 Hours — India Data Protection Board (DPDP Act, 2023):**
  - Notify if any personal data breach occurred. Provide nature/extent, timing, affected individuals (if known), mitigation measures, and Grievance Officer contact.
- **Within 72 Hours — EU Supervisory Authority (GDPR Art. 33) & Affected Users:**
  - Triggered if EU personal data breach creates a risk to individuals' rights and freedoms. If high risk, notify users without undue delay.

## Phase 3: Affected User Notification Template
> **Subject:** Important Security Notice — OneSoftwareOffice
>
> Hello,
>
> On [DATE/TIME UTC], we detected a security incident affecting [DESCRIPTION — e.g., our web deployment / a third-party script].
>
> **What may be affected:** [e.g., browser-local Gemini API keys entered before DATE / none confirmed]. No developer-hosted account passwords exist on our systems.
>
> **What we did:** We [rolled back the deployment / removed the affected asset / patched the issue] at [TIME UTC] and reported the incident to relevant authorities as required.
>
> **Recommended action for you:** If you entered a personal Google Gemini API key in Settings, please revoke and regenerate it in Google AI Studio immediately, then clear browser storage for this site.
>
> For questions or grievances, contact our Grievance Officer: **[grievanceOfficerName]** at **[grievanceOfficerEmail]**.

## Phase 4: Post-Incident Review (Within 7 Days)
- Update `compliance.config.ts` / `policyVersion` if privacy flows changed.
- Add regression checks, dependency audits (`npm audit`), and strict CSP rules to prevent recurrence.
