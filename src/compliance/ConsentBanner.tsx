import React, { useState } from 'react';
import { ShieldCheck, SlidersHorizontal } from 'lucide-react';
import { COMPLIANCE_CONFIG } from './compliance.config';
import type { ConsentState } from './consentManager';

interface ConsentBannerProps {
  consent: ConsentState;
  onSave: (next: { decided: boolean; externalFonts: boolean; externalAiProcessing: boolean }) => void;
  onNavigate: (path: string) => void;
}

export const ConsentBanner: React.FC<ConsentBannerProps> = ({ consent, onSave, onNavigate }) => {
  const [customizeOpen, setCustomizeOpen] = useState(false);
  const [externalFonts, setExternalFonts] = useState(false);
  const [externalAiProcessing, setExternalAiProcessing] = useState(false);

  if (consent.decided) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="oso-consent-title"
      className="fixed inset-x-0 bottom-0 z-[70] flex justify-center p-3 sm:p-5"
    >
      <div className="w-full max-w-2xl rounded-2xl border border-slate-700 bg-slate-900 p-5 text-slate-100 shadow-2xl">
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sky-500/20 text-sky-300">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="min-w-0 flex-1">
            <h2 id="oso-consent-title" className="text-sm font-bold text-white">
              Privacy &amp; Consent Notice — {COMPLIANCE_CONFIG.appName}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-300">
              No advertising trackers or browser cookies are used. Essential browser storage keeps your
              preferences locally. Optional external requests remain <strong>blocked by default</strong>{' '}
              until you opt in below:
            </p>
            <ul className="mt-2 list-disc space-y-1 pl-4 text-[11px] text-slate-300">
              <li>
                <strong>Essential Local Storage (Always On):</strong> Consent state, AI notice acknowledgment,
                and local grievance receipts.
              </li>
              <li>
                <strong>Optional Google Fonts CDN:</strong> Requests Inter &amp; JetBrains Mono fonts from
                Google LLC (shares request IP/user-agent).
              </li>
              <li>
                <strong>Optional Gemini AI Processing:</strong> Sends prompts to Google Gemini API only if
                you enter your own API key and disable Demo Mode.
              </li>
            </ul>

            {consent.gpcDetected && (
              <p className="mt-2 rounded-lg border border-amber-400/40 bg-amber-500/10 px-2.5 py-1.5 text-[11px] font-medium text-amber-200">
                Global Privacy Control (GPC) signal detected — optional external webfonts are automatically disabled.
              </p>
            )}

            {customizeOpen && (
              <div className="mt-3 space-y-2 rounded-xl border border-slate-700 bg-slate-950/70 p-3 text-xs">
                <label className="flex cursor-pointer items-center justify-between gap-3">
                  <span>
                    <strong className="text-white">Optional Google Fonts</strong>
                    <span className="block text-[11px] text-slate-400">
                      Load fonts from fonts.googleapis.com (disabled under GPC)
                    </span>
                  </span>
                  <input
                    type="checkbox"
                    checked={!consent.gpcDetected && externalFonts}
                    disabled={consent.gpcDetected}
                    onChange={(e) => setExternalFonts(e.target.checked)}
                    className="h-4 w-4 accent-sky-400"
                  />
                </label>
                <label className="flex cursor-pointer items-center justify-between gap-3 border-t border-slate-800 pt-2">
                  <span>
                    <strong className="text-white">Optional Google Gemini API Processing</strong>
                    <span className="block text-[11px] text-slate-400">
                      Allow sending prompts to Google Gemini when you provide an API key
                    </span>
                  </span>
                  <input
                    type="checkbox"
                    checked={externalAiProcessing}
                    onChange={(e) => setExternalAiProcessing(e.target.checked)}
                    className="h-4 w-4 accent-sky-400"
                  />
                </label>
              </div>
            )}

            {/* Symmetrical buttons: identical size, font weight, and contrast weight */}
            <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-3">
              <button
                type="button"
                onClick={() =>
                  onSave({
                    decided: true,
                    externalFonts: !consent.gpcDetected,
                    externalAiProcessing: true,
                  })
                }
                className="rounded-xl border border-slate-300 bg-slate-100 px-3 py-2 text-xs font-bold text-slate-950 transition hover:bg-white cursor-pointer"
              >
                Accept All
              </button>
              <button
                type="button"
                onClick={() =>
                  onSave({
                    decided: true,
                    externalFonts: false,
                    externalAiProcessing: false,
                  })
                }
                className="rounded-xl border border-slate-300 bg-slate-100 px-3 py-2 text-xs font-bold text-slate-950 transition hover:bg-white cursor-pointer"
              >
                Reject Non-Essential
              </button>
              {customizeOpen ? (
                <button
                  type="button"
                  onClick={() =>
                    onSave({
                      decided: true,
                      externalFonts: !consent.gpcDetected && externalFonts,
                      externalAiProcessing,
                    })
                  }
                  className="rounded-xl border border-slate-300 bg-slate-100 px-3 py-2 text-xs font-bold text-slate-950 transition hover:bg-white cursor-pointer"
                >
                  Save Choices
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setCustomizeOpen(true)}
                  className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-slate-100 px-3 py-2 text-xs font-bold text-slate-950 transition hover:bg-white cursor-pointer"
                >
                  <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                  Customize
                </button>
              )}
            </div>

            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-slate-300">
              <button
                type="button"
                onClick={() => onNavigate('/privacy-policy')}
                className="underline underline-offset-2 hover:text-white cursor-pointer"
              >
                Privacy Policy
              </button>
              <button
                type="button"
                onClick={() => onNavigate('/cookies')}
                className="underline underline-offset-2 hover:text-white cursor-pointer"
              >
                Cookies &amp; Storage
              </button>
              <button
                type="button"
                onClick={() => onNavigate('/grievance')}
                className="underline underline-offset-2 hover:text-white cursor-pointer"
              >
                Grievance Redressal
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
