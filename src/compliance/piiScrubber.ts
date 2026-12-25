/**
 * PII & Secret Scrubber (India DPDP Rule 6 / IT Act / CERT-In hygiene).
 * Masks emails, phone numbers, API keys (e.g. Gemini AIza...), bearer tokens,
 * and passwords before surfacing error text or console logs.
 */

const EMAIL_RE = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g;
const GOOGLE_API_KEY_RE = /\bAIza[0-9A-Za-z_-]{20,}\b/g;
const BEARER_RE = /\bBearer\s+[A-Za-z0-9._~+/-]+=*\b/gi;
const GENERIC_SECRET_RE = /(api[_-]?key|token|secret|password)\s*[:=]\s*["']?[^\s"',&}]+/gi;
const PHONE_RE = /(?<!\d)(?:\+?\d{1,3}[\s-]?)?(?:\(?\d{3}\)?[\s-]?)?\d{3}[\s-]?\d{4}(?!\d)/g;

export function scrubPii(input: string): string {
  if (!input) return '';
  return input
    .replace(GOOGLE_API_KEY_RE, '[REDACTED_API_KEY]')
    .replace(BEARER_RE, 'Bearer [REDACTED_TOKEN]')
    .replace(GENERIC_SECRET_RE, '$1=[REDACTED]')
    .replace(EMAIL_RE, (match) => {
      const [local, domain] = match.split('@');
      return `${local.slice(0, 1)}***@${domain}`;
    })
    .replace(PHONE_RE, '[REDACTED_PHONE]');
}

export function safeLogError(context: string, err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err);
  const cleaned = scrubPii(raw);
  // Avoid leaking stack traces or secrets in production console output
  if (import.meta.env.DEV) {
    console.warn(`[OneSoftwareOffice:${context}]`, cleaned);
  }
  return cleaned;
}
