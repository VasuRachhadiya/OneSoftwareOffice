import React, { useState } from 'react';
import { ArrowLeft, CheckCircle2, FileText, ShieldCheck } from 'lucide-react';
import {
  buildAbsoluteLegalUrl,
  COMPLIANCE_CONFIG,
  LEGAL_ROUTES,
  type LegalRoutePath,
} from './compliance.config';
import { scrubPii } from './piiScrubber';

interface GrievanceRecord {
  ticketId: string;
  name: string;
  emailMasked: string;
  category: string;
  createdAt: string;
  status: string;
}

const GRIEVANCE_KEY = 'oso_grievance_tickets';

function loadTickets(): GrievanceRecord[] {
  try {
    const raw = localStorage.getItem(GRIEVANCE_KEY);
    return raw ? (JSON.parse(raw) as GrievanceRecord[]) : [];
  } catch {
    return [];
  }
}

interface LegalPagesProps {
  path: LegalRoutePath;
  onNavigate: (path: string) => void;
  onBackToOffice: () => void;
  onOpenPrivacyChoices: () => void;
}

export const LegalPages: React.FC<LegalPagesProps> = ({
  path,
  onNavigate,
  onBackToOffice,
  onOpenPrivacyChoices,
}) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [category, setCategory] = useState('Privacy / Data Rights');
  const [message, setMessage] = useState('');
  const [submittedTicket, setSubmittedTicket] = useState<GrievanceRecord | null>(null);
  const [tickets, setTickets] = useState<GrievanceRecord[]>(() => loadTickets());

  const handleSubmitGrievance = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    const ticketId = `OSO-GRV-${Date.now().toString().slice(-6)}`;
    const record: GrievanceRecord = {
      ticketId,
      name: name.trim().slice(0, 100),
      emailMasked: scrubPii(email.trim()),
      category,
      createdAt: new Date().toISOString(),
      status: 'Logged locally (pre-launch)',
    };
    const next = [record, ...tickets].slice(0, 20);
    setTickets(next);
    setSubmittedTicket(record);
    try {
      localStorage.setItem(GRIEVANCE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
    setMessage('');
  };

  return (
    <div className="min-h-screen w-full overflow-y-auto bg-slate-50 text-slate-900 select-text">
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBackToOffice}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-900 hover:bg-slate-100 cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Back to Studio
            </button>
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-indigo-700" aria-hidden="true" />
              <span className="text-sm font-extrabold">{COMPLIANCE_CONFIG.appName} Legal Center</span>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenPrivacyChoices}
            className="rounded-xl bg-slate-900 px-3 py-1.5 text-xs font-bold text-white hover:bg-slate-800 cursor-pointer"
          >
            Your Privacy Choices
          </button>
        </div>
        <nav
          aria-label="Legal documents navigation"
          className="mx-auto flex max-w-4xl gap-2 overflow-x-auto px-4 pb-2.5 sm:px-6"
        >
          {LEGAL_ROUTES.map((item) => {
            const active = item.path === path;
            return (
              <button
                key={item.path}
                type="button"
                onClick={() => onNavigate(item.path)}
                aria-current={active ? 'page' : undefined}
                className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold transition cursor-pointer ${
                  active
                    ? 'bg-indigo-700 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
        <p className="mb-6 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs text-slate-700">
          <strong>Entity:</strong> {COMPLIANCE_CONFIG.legalEntityName} •{' '}
          <strong>Location:</strong> {COMPLIANCE_CONFIG.registeredLocation} •{' '}
          <strong>Policy Version:</strong> {COMPLIANCE_CONFIG.policyVersion} •{' '}
          <strong>Effective Date:</strong> {COMPLIANCE_CONFIG.effectiveDate} •{' '}
          <strong>Support:</strong> {COMPLIANCE_CONFIG.supportEmail}
        </p>

        {path === '/privacy-policy' && (
          <article className="space-y-6 text-sm leading-relaxed text-slate-800">
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-950">Privacy Policy</h1>
            <p>
              This Privacy Policy explains how <strong>{COMPLIANCE_CONFIG.appName}</strong> (operated by{' '}
              {COMPLIANCE_CONFIG.legalEntityName}) handles information in alignment with India&apos;s Digital
              Personal Data Protection Act, 2023 &amp; Rules, 2025 (DPDP), EU GDPR / ePrivacy, and US CCPA/CPRA.
            </p>
            <section className="space-y-2">
              <h2 className="text-xl font-bold text-slate-950">1. Architecture &amp; Data Minimization</h2>
              <p>
                {COMPLIANCE_CONFIG.appName} runs as a <strong>client-side browser application</strong> with no
                proprietary user accounts, no backend database, no advertising SDKs, and no analytics trackers.
                Preferences and saved projects stay inside your browser&apos;s <code>localStorage</code>.
              </p>
            </section>
            <section className="space-y-2">
              <h2 className="text-xl font-bold text-slate-950">2. Third-Party Services &amp; AI Processing</h2>
              <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-100 text-slate-900">
                    <tr>
                      <th className="p-3 font-bold">Service</th>
                      <th className="p-3 font-bold">Provider</th>
                      <th className="p-3 font-bold">Data Shared</th>
                      <th className="p-3 font-bold">Opt-In</th>
                    </tr>
                  </thead>
                  <tbody>
                    {COMPLIANCE_CONFIG.thirdPartySdks.map((sdk) => (
                      <tr key={sdk.name} className="border-t border-slate-200">
                        <td className="p-3 font-semibold">{sdk.name}</td>
                        <td className="p-3">{sdk.provider}</td>
                        <td className="p-3">{sdk.dataShared}</td>
                        <td className="p-3">{sdk.optInRequired ? 'Yes (blocked until consent)' : 'Essential'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="text-xs text-slate-600">
                <strong>AI Transparency (EU AI Act Art. 50):</strong> Outputs created by the 10 builder agents
                (whether via Demo Simulation or live Google Gemini API) are clearly labeled <strong>AI-Generated</strong>{' '}
                and tagged with <code>is_ai_generated: true</code> in exported project manifests.
              </p>
            </section>
            <section className="space-y-2">
              <h2 className="text-xl font-bold text-slate-950">3. Retention &amp; Local Erasure</h2>
              <p>
                Local data remains solely on your device until you clear it via <em>Settings → Clear Project History</em>,
                clear your Gemini API key, withdraw optional consent in <em>Your Privacy Choices</em>, or clear browser storage.
              </p>
            </section>
            <section className="space-y-2">
              <h2 className="text-xl font-bold text-slate-950">4. Children&apos;s Privacy</h2>
              <p>
                This software studio is intended for general developer/professional use and does not knowingly collect
                personal data from children under 13 (COPPA), under 16 (GDPR), or under 18 without parental consent (DPDP).
              </p>
            </section>
            <section className="space-y-2">
              <h2 className="text-xl font-bold text-slate-950">5. Your Rights &amp; Grievance Redressal</h2>
              <p>
                Under DPDP, GDPR, and CCPA/CPRA, you have rights to access, correct, erase, withdraw consent, honor Global
                Privacy Control (GPC), and nominate a representative where applicable. Contact our Grievance Officer:
              </p>
              <div className="rounded-2xl border border-slate-200 bg-white p-4 text-xs">
                <div><strong>Grievance Officer:</strong> {COMPLIANCE_CONFIG.grievanceOfficerName}</div>
                <div><strong>Email:</strong> {COMPLIANCE_CONFIG.grievanceOfficerEmail}</div>
                <div><strong>Form:</strong> {buildAbsoluteLegalUrl('/grievance')}</div>
                <div className="mt-1 text-slate-600">
                  If unresolved, Indian users may complain to the Data Protection Board of India (DPDP Act, 2023),
                  and EU/EEA users may contact their local Data Protection Authority.
                </div>
              </div>
            </section>
          </article>
        )}

        {path === '/terms' && (
          <article className="space-y-6 text-sm leading-relaxed text-slate-800">
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-950">Terms of Service</h1>
            <section className="space-y-2">
              <h2 className="text-xl font-bold text-slate-950">1. Acceptance &amp; Acceptable Use</h2>
              <p>
                By using {COMPLIANCE_CONFIG.appName}, you agree to use it lawfully and not generate malicious,
                infringing, deceptive, or harmful web applications.
              </p>
            </section>
            <section className="space-y-2">
              <h2 className="text-xl font-bold text-slate-950">2. AI-Generated Outputs &amp; API Keys</h2>
              <p>
                Outputs are provided &ldquo;as is&rdquo; for prototyping and engineering assistance. Always review
                generated code, security controls, and copy before commercial deployment. If you supply a Google Gemini
                API key, you are responsible for complying with Google&apos;s API terms and billing limits.
              </p>
            </section>
            <section className="space-y-2">
              <h2 className="text-xl font-bold text-slate-950">3. Intellectual Property &amp; DMCA</h2>
              <p>
                The {COMPLIANCE_CONFIG.appName} application interface and 3D assets are owned by{' '}
                {COMPLIANCE_CONFIG.legalEntityName} (third-party dependencies remain under their respective licenses on{' '}
                <button type="button" onClick={() => onNavigate('/licenses')} className="underline text-indigo-700 cursor-pointer">
                  /licenses
                </button>
                ). Send copyright/DMCA takedown notices to <strong>{COMPLIANCE_CONFIG.supportEmail}</strong>.
              </p>
            </section>
            <section className="space-y-2">
              <h2 className="text-xl font-bold text-slate-950">4. Limitation of Liability &amp; Governing Law</h2>
              <p>
                To the maximum extent permitted by law, {COMPLIANCE_CONFIG.legalEntityName} is not liable for indirect or
                consequential damages arising from AI outputs or client-supplied API usage. These Terms are governed by
                the laws of India (jurisdiction: {COMPLIANCE_CONFIG.registeredLocation}), subject to mandatory local consumer protections.
              </p>
            </section>
          </article>
        )}

        {path === '/cookies' && (
          <article className="space-y-6 text-sm leading-relaxed text-slate-800">
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-950">Cookies &amp; Browser Storage</h1>
            <p>
              <strong>Cookies Used: None (0).</strong> {COMPLIANCE_CONFIG.appName} uses only browser{' '}
              <code>localStorage</code> keys listed below, strictly scoped to your device.
            </p>
            <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100 text-slate-900">
                  <tr>
                    <th className="p-3 font-bold">Key</th>
                    <th className="p-3 font-bold">Category</th>
                    <th className="p-3 font-bold">Purpose</th>
                    <th className="p-3 font-bold">Retention</th>
                  </tr>
                </thead>
                <tbody>
                  {COMPLIANCE_CONFIG.storageInventory.map((item) => (
                    <tr key={item.key} className="border-t border-slate-200">
                      <td className="p-3 font-mono-code font-semibold">{item.key}</td>
                      <td className="p-3 uppercase text-[10px] font-bold">{item.category}</td>
                      <td className="p-3">{item.purpose}</td>
                      <td className="p-3">{item.retention}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <button
              type="button"
              onClick={onOpenPrivacyChoices}
              className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-slate-800 cursor-pointer"
            >
              Manage Consent Settings
            </button>
          </article>
        )}

        {path === '/grievance' && (
          <article className="space-y-6 text-sm leading-relaxed text-slate-800">
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-950">Grievance Redressal</h1>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 text-xs space-y-1.5">
              <div><strong>Grievance Officer:</strong> {COMPLIANCE_CONFIG.grievanceOfficerName}</div>
              <div><strong>Email:</strong> {COMPLIANCE_CONFIG.grievanceOfficerEmail}</div>
              <div><strong>Support Email:</strong> {COMPLIANCE_CONFIG.supportEmail}</div>
              <div className="pt-1 text-slate-600">
                <strong>Statutory SLAs:</strong> 48-hour acknowledgment • 30-day resolution (Consumer Protection E-Commerce Rules) •
                90-day maximum resolution window (India DPDP Act, 2023).
              </div>
            </div>

            <form
              onSubmit={handleSubmitGrievance}
              className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6"
            >
              <h2 className="text-lg font-bold text-slate-950">Submit a Grievance Ticket</h2>
              <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2">
                Pre-publish mode: No backend mail server is connected yet. Submitting creates a tracked local Ticket ID
                receipt so you can reference it when emailing {COMPLIANCE_CONFIG.grievanceOfficerEmail}.
              </p>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="grv-name" className="mb-1 block text-xs font-bold text-slate-800">
                    Your Name
                  </label>
                  <input
                    id="grv-name"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900"
                  />
                </div>
                <div>
                  <label htmlFor="grv-email" className="mb-1 block text-xs font-bold text-slate-800">
                    Contact Email
                  </label>
                  <input
                    id="grv-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="grv-cat" className="mb-1 block text-xs font-bold text-slate-800">
                  Category
                </label>
                <select
                  id="grv-cat"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900"
                >
                  <option>Privacy / Data Rights</option>
                  <option>AI Output / Safety Concern</option>
                  <option>Copyright / Content Takedown</option>
                  <option>Accessibility Feedback</option>
                  <option>Other Grievance</option>
                </select>
              </div>
              <div>
                <label htmlFor="grv-msg" className="mb-1 block text-xs font-bold text-slate-800">
                  Description
                </label>
                <textarea
                  id="grv-msg"
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900"
                />
              </div>
              <button
                type="submit"
                className="rounded-xl bg-indigo-700 px-5 py-2.5 text-xs font-bold text-white hover:bg-indigo-800 cursor-pointer"
              >
                Generate Grievance Ticket
              </button>
              {submittedTicket && (
                <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-900">
                  <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>
                    Ticket Created: <strong>{submittedTicket.ticketId}</strong> — saved locally.
                  </span>
                </div>
              )}
            </form>

            {tickets.length > 0 && (
              <div className="space-y-2">
                <h3 className="text-sm font-bold text-slate-900">Your Local Ticket Receipts</h3>
                {tickets.map((t) => (
                  <div key={t.ticketId} className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs flex flex-wrap justify-between gap-2">
                    <span><strong>{t.ticketId}</strong> • {t.category} ({t.emailMasked})</span>
                    <span className="text-slate-600">{new Date(t.createdAt).toLocaleString()} • {t.status}</span>
                  </div>
                ))}
              </div>
            )}
          </article>
        )}

        {path === '/accessibility' && (
          <article className="space-y-5 text-sm leading-relaxed text-slate-800">
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-950">Accessibility Statement</h1>
            <p>
              {COMPLIANCE_CONFIG.appName} aims to meet <strong>WCAG 2.1 Level AA</strong>, US ADA, and EU European
              Accessibility Act (EAA) guidelines for UI controls, modals, forms, and legal pages.
            </p>
            <ul className="list-disc space-y-1.5 pl-5">
              <li>Visible keyboard focus indicators (<code>:focus-visible</code>) and logical tab order.</li>
              <li>Semantic HTML landmarks (<code>&lt;header&gt;</code>, <code>&lt;nav&gt;</code>, <code>&lt;main&gt;</code>, <code>&lt;footer&gt;</code>) and <code>lang="en"</code>.</li>
              <li>Explicit <code>aria-label</code> attributes on icon-only controls and associated form labels.</li>
              <li>High-contrast text (&ge; 4.5:1) across light and dark UI surfaces.</li>
              <li>
                <strong>3D Canvas Note:</strong> The interactive Three.js office view requires WebGL; equivalent text
                controls and panels (Team/HR, Reception, Preview, Legal pages) are accessible directly via the keyboard-navigable HUD.
              </li>
            </ul>
            <p>
              Report accessibility barriers to <strong>{COMPLIANCE_CONFIG.supportEmail}</strong> or submit feedback on{' '}
              <button type="button" onClick={() => onNavigate('/grievance')} className="underline text-indigo-700 cursor-pointer">
                /grievance
              </button>.
            </p>
          </article>
        )}

        {path === '/licenses' && (
          <article className="space-y-5 text-sm leading-relaxed text-slate-800">
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-950">Open-Source Licenses</h1>
            <p>
              Attribution generated from installed runtime dependencies in <code>package.json</code>:
            </p>
            <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100 text-slate-900">
                  <tr>
                    <th className="p-3 font-bold">Package</th>
                    <th className="p-3 font-bold">Version</th>
                    <th className="p-3 font-bold">License</th>
                  </tr>
                </thead>
                <tbody>
                  {COMPLIANCE_CONFIG.openSourceLicenses.map((pkg) => (
                    <tr key={pkg.name} className="border-t border-slate-200">
                      <td className="p-3 font-mono-code font-semibold">
                        <FileText className="mr-1.5 inline h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                        {pkg.name}
                      </td>
                      <td className="p-3">{pkg.version}</td>
                      <td className="p-3">{pkg.license}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </article>
        )}
      </main>
    </div>
  );
};
