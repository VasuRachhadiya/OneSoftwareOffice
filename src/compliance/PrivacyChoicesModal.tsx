import React, { useEffect, useState } from 'react';
import { ShieldCheck, X } from 'lucide-react';
import { COMPLIANCE_CONFIG } from './compliance.config';
import type { ConsentState } from './consentManager';

interface PrivacyChoicesModalProps {
  open: boolean;
  consent: ConsentState;
  onClose: () => void;
  onSave: (next: { decided: boolean; externalFonts: boolean; externalAiProcessing: boolean }) => void;
  onNavigate: (path: string) => void;
}

export const PrivacyChoicesModal: React.FC<PrivacyChoicesModalProps> = ({
  open,
  consent,
  onClose,
  onSave,
  onNavigate,
}) => {
  const [fonts, setFonts] = useState(consent.externalFonts);
  const [ai, setAi] = useState(consent.externalAiProcessing);

  useEffect(() => {
    setFonts(consent.externalFonts);
    setAi(consent.externalAiProcessing);
  }, [consent, open]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="oso-privacy-choices-title"
      className="fixed inset-0 z-[75] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
    >
      <div className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-6 text-slate-900 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 pb-3">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="h-5 w-5 text-slate-900" aria-hidden="true" />
            <h2 id="oso-privacy-choices-title" className="text-base font-extrabold">
              Your Privacy Choices
            </h2>
          </div>
          <button
            type="button"
            aria-label="Close privacy choices modal"
            onClick={onClose}
            className="rounded-xl p-1.5 text-slate-600 hover:bg-slate-100 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="mt-3 text-xs leading-relaxed text-slate-600">
          Manage your consent preferences for {COMPLIANCE_CONFIG.appName} (Policy v{COMPLIANCE_CONFIG.policyVersion}).
          Withdrawing consent takes effect immediately in this browser.
        </p>

        {consent.gpcDetected && (
          <p className="mt-2 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-[11px] font-semibold text-amber-900">
            Global Privacy Control (GPC) is enabled in your browser. Optional third-party font loading is locked OFF.
          </p>
        )}

        <div className="mt-4 space-y-3">
          <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 p-3.5">
            <div>
              <div className="text-xs font-bold text-slate-900">Essential Browser Storage</div>
              <div className="text-[11px] text-slate-600">Consent status, AI notice dismissal, local grievance receipt IDs</div>
            </div>
            <span className="rounded-full bg-slate-200 px-2.5 py-0.5 text-[10px] font-bold text-slate-800">
              Always On
            </span>
          </div>

          <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-slate-200 bg-white p-3.5">
            <div className="pr-3">
              <div className="text-xs font-bold text-slate-900">Optional Google Fonts CDN</div>
              <div className="text-[11px] text-slate-600">
                Loads Inter &amp; JetBrains Mono from Google LLC. Turn OFF to use system fonts with zero external font requests.
              </div>
            </div>
            <input
              type="checkbox"
              checked={!consent.gpcDetected && fonts}
              disabled={consent.gpcDetected}
              onChange={(e) => setFonts(e.target.checked)}
              className="h-4 w-4 accent-slate-900"
            />
          </label>

          <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-slate-200 bg-white p-3.5">
            <div className="pr-3">
              <div className="text-xs font-bold text-slate-900">Google Gemini API Processing</div>
              <div className="text-[11px] text-slate-600">
                Required before sending prompts to Google Gemini API using your own API key. Demo Mode works locally without this.
              </div>
            </div>
            <input
              type="checkbox"
              checked={ai}
              onChange={(e) => setAi(e.target.checked)}
              className="h-4 w-4 accent-slate-900"
            />
          </label>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => {
              onSave({ decided: true, externalFonts: false, externalAiProcessing: false });
              onClose();
            }}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-900 hover:bg-slate-50 cursor-pointer"
          >
            Reject Non-Essential
          </button>
          <button
            type="button"
            onClick={() => {
              onSave({
                decided: true,
                externalFonts: !consent.gpcDetected && fonts,
                externalAiProcessing: ai,
              });
              onClose();
            }}
            className="rounded-xl border border-slate-900 bg-slate-900 px-3 py-2 text-xs font-bold text-white hover:bg-slate-800 cursor-pointer"
          >
            Save Preferences
          </button>
        </div>

        <div className="mt-4 flex flex-wrap gap-3 border-t border-slate-200 pt-3 text-[11px] font-medium text-slate-700">
          <button type="button" onClick={() => { onClose(); onNavigate('/privacy-policy'); }} className="underline cursor-pointer">
            Privacy Policy
          </button>
          <button type="button" onClick={() => { onClose(); onNavigate('/cookies'); }} className="underline cursor-pointer">
            Cookies &amp; Storage
          </button>
          <button type="button" onClick={() => { onClose(); onNavigate('/grievance'); }} className="underline cursor-pointer">
            Grievance Redressal
          </button>
        </div>
      </div>
    </div>
  );
};
