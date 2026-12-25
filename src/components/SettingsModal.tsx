import React, { useState } from 'react';
import { CheckCircle2, KeyRound, Sparkles, Trash2, X } from 'lucide-react';
import { testGeminiConnection } from '../ai/geminiClient';
import { useOfficeStore } from '../store/useOfficeStore';

export const SettingsModal: React.FC = () => {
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
            onClick={() => setOpen(false)}
            className="rounded-xl p-1.5 text-slate-500 hover:bg-slate-200/70 cursor-pointer"
          >
            <X className="h-5 w-5" />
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
            <label className="mb-1 flex items-center gap-1.5 text-xs font-bold text-slate-800">
              <KeyRound className="h-3.5 w-3.5 text-indigo-600" /> Google Gemini API Key
            </label>
            <div className="flex gap-2">
              <input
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
          </div>

          {/* Model */}
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-800">Gemini Model</label>
            <input
              value={modelName}
              onChange={(e) => setModelName(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 font-mono-code text-xs text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>

          {/* Graphics & Lighting */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-800">Graphics Quality</label>
              <select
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
              <label className="mb-1 block text-xs font-bold text-slate-800">Outdoor Lighting</label>
              <select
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

          <div className="flex items-center justify-between border-t border-slate-200/80 pt-3">
            <button
              type="button"
              onClick={() => clearHistory()}
              className="flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" /> Clear Project History
            </button>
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
