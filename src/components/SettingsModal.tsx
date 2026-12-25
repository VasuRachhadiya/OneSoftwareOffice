import React, { useState } from 'react';
import { CheckCircle2, KeyRound, ShieldCheck, Sparkles, Trash2, X } from 'lucide-react';
import { testGeminiConnection } from '../ai/geminiClient';
import { useOfficeStore } from '../store/useOfficeStore';

interface SettingsModalProps {
  onOpenPrivacyChoices: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({ onOpenPrivacyChoices }) => {
  const open = useOfficeStore((s) => s.openSettingsModal);
  const setOpen = useOfficeStore((s) => s.setOpenSettingsModal);
  const apiKey = useOfficeStore((s) => s.apiKey);
  const modelName = useOfficeStore((s) => s.modelName);
  const demoMode = useOfficeStore((s) => s.demoMode);
  const setApiKey = useOfficeStore((s) => s.setApiKey);
  const setModelName = useOfficeStore((s) => s.setModelName);
  const setDemoMode = useOfficeStore((s) => s.setDemoMode);
  const graphicsQuality = useOfficeStore((s) => s.graphicsQuality);
  const setGraphicsQuality = useOfficeStore((s) => s.setGraphicsQuality);
  const timeMode = useOfficeStore((s) => s.timeOfDayMode);
  const setTimeMode = useOfficeStore((s) => s.setTimeOfDayMode);
  const clearHistory = useOfficeStore((s) => s.clearProjectHistory);

  const [keyDraft, setKeyDraft] = useState(apiKey);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ ok: boolean; message: string } | null>(null);

  if (!open) return null;

  const handleSaveKey = () => {
    setApiKey(keyDraft.trim());
    setTestResult({ ok: true, message: keyDraft.trim() ? 'API key saved locally in browser storage.' : 'API key cleared (Demo Mode recommended).' });
  };

  const handleTest = async () => {
    if (!keyDraft.trim()) {
      setTestResult({ ok: false, message: 'Enter a Gemini API key first.' });
      return;
    }
    setTesting(true);
    setTestResult(null);
    const res = await testGeminiConnection(keyDraft.trim(), modelName);
    setTestResult(res);
    setTesting(false);
    if (res.ok) {
      setApiKey(keyDraft.trim());
      setDemoMode(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
      <div className="glass-panel w-full max-w-lg rounded-3xl p-6 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200/80 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900 text-sky-400">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-slate-900">Studio Settings & Gemini API</h2>
              <p className="text-xs text-slate-500">Keys stay strictly inside your browser localStorage</p>
            </div>
          </div>
          <button
            type="button"
            aria-label="Close settings modal"
            onClick={() => setOpen(false)}
            className="rounded-xl p-1.5 text-slate-500 hover:bg-slate-200/70 cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-4 space-y-4">
          {/* Demo Mode Toggle */}
          <label className="flex cursor-pointer items-center justify-between rounded-2xl bg-white/80 p-3.5">
            <div>
              <div className="text-xs font-bold text-slate-900">Demo / Simulation Mode</div>
              <div className="text-[11px] text-slate-500">
                Runs all 10 builders & live preview instantly without spending API quota
              </div>
            </div>
            <input
              type="checkbox"
              checked={demoMode}
              onChange={(e) => setDemoMode(e.target.checked)}
              className="h-4 w-4 accent-indigo-600"
            />
          </label>

          {/* Gemini API Key */}
          <div>
            <label htmlFor="oso-gemini-key" className="mb-1 flex items-center gap-1.5 text-xs font-bold text-slate-800">
              <KeyRound className="h-3.5 w-3.5 text-indigo-600" aria-hidden="true" /> Google Gemini API Key
            </label>
            <div className="flex gap-2">
              <input
                id="oso-gemini-key"
                type="password"
                value={keyDraft}
                onChange={(e) => setKeyDraft(e.target.value)}
                placeholder="AIza..."
                className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={handleSaveKey}
                className="rounded-xl bg-slate-900 px-3 py-2 text-xs font-bold text-white hover:bg-slate-800 cursor-pointer"
              >
                Save
              </button>
              <button
                type="button"
                onClick={() => void handleTest()}
                disabled={testing}
                className="rounded-xl bg-indigo-600 px-3 py-2 text-xs font-bold text-white hover:bg-indigo-500 disabled:opacity-50 cursor-pointer"
              >
                {testing ? 'Testing…' : 'Test'}
              </button>
              {keyDraft && (
                <button
                  type="button"
                  onClick={() => {
                    setKeyDraft('');
                    setApiKey('');
                    setDemoMode(true);
                    setTestResult({ ok: true, message: 'API key cleared from browser storage.' });
                  }}
                  className="rounded-xl border border-rose-300 bg-rose-50 px-2.5 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100 cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>
            {testResult && (
              <p
                className={`mt-1.5 flex items-center gap-1 text-[11px] font-semibold ${
                  testResult.ok ? 'text-emerald-600' : 'text-rose-600'
                }`}
              >
                {testResult.ok && <CheckCircle2 className="h-3.5 w-3.5" />}
                {testResult.message}
              </p>
            )}
            <p className="mt-1.5 text-[10px] leading-snug text-slate-600">
              Security note: Browser-stored keys are accessible to local scripts on this device. Use a restricted/quota-capped key for client-side use, and click Clear Key anytime.
            </p>
          </div>

          {/* Model */}
          <div>
            <label htmlFor="oso-gemini-model" className="mb-1 block text-xs font-bold text-slate-800">Gemini Model</label>
            <input
              id="oso-gemini-model"
              value={modelName}
              onChange={(e) => setModelName(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 font-mono-code text-xs text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>

          {/* Graphics & Lighting */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="oso-gfx-quality" className="mb-1 block text-xs font-bold text-slate-800">Graphics Quality</label>
              <select
                id="oso-gfx-quality"
                value={graphicsQuality}
                onChange={(e) => setGraphicsQuality(e.target.value as typeof graphicsQuality)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-900"
              >
                <option value="performance">Performance (Fastest)</option>
                <option value="balanced">Balanced (Recommended)</option>
                <option value="ultra">Ultra (Max Shadows)</option>
              </select>
            </div>
            <div>
              <label htmlFor="oso-lighting-mode" className="mb-1 block text-xs font-bold text-slate-800">Outdoor Lighting</label>
              <select
                id="oso-lighting-mode"
                value={timeMode}
                onChange={(e) => setTimeMode(e.target.value as typeof timeMode)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-900"
              >
                <option value="auto">Auto (Local Time)</option>
                <option value="day">Crisp Daylight</option>
                <option value="golden">Golden Hour</option>
                <option value="evening">Evening Studio</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/80 pt-3">
            <div className="flex flex-wrap items-center gap-1">
              <button
                type="button"
                onClick={() => clearHistory()}
                className="flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-50 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" /> Clear History
              </button>
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  onOpenPrivacyChoices();
                }}
                className="flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-50 cursor-pointer"
              >
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" /> Privacy Choices
              </button>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-slate-800 cursor-pointer"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
