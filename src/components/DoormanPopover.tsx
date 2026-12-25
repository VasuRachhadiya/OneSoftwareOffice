import React from 'react';
import { DoorOpen, DoorClosed, ShieldCheck, X } from 'lucide-react';
import { useOfficeStore } from '../store/useOfficeStore';

export const DoormanPopover: React.FC = () => {
  const open = useOfficeStore((s) => s.openDoormanPopover);
  const setOpen = useOfficeStore((s) => s.setOpenDoormanPopover);
  const doorOpen = useOfficeStore((s) => s.doorOpen);
  const setDoorOpen = useOfficeStore((s) => s.setDoorOpen);
  const demoMode = useOfficeStore((s) => s.demoMode);
  const apiKey = useOfficeStore((s) => s.apiKey);
  const recentArrivals = useOfficeStore((s) => s.recentArrivals);

  if (!open) return null;
  const geminiLive = !demoMode && apiKey.trim().length > 8;

  return (
    <div className="fixed bottom-28 right-5 z-40 w-80 rounded-3xl glass-panel p-5 shadow-2xl">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-white">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-sm font-extrabold text-slate-900">Victor Kowalski</h3>
            <p className="text-[11px] text-slate-500">Main Entrance Doorman</p>
          </div>
        </div>
        <button
          type="button"
          aria-label="Close doorman status card"
          onClick={() => setOpen(false)}
          className="rounded-lg p-1 text-slate-400 hover:bg-slate-200/70 hover:text-slate-700 cursor-pointer"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <div
        className={`mt-3 rounded-xl px-3 py-2 text-xs font-semibold ${
          geminiLive ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
        }`}
      >
        {geminiLive ? 'Office Open • Gemini API Connected' : 'Office Open • Demo Mode Active'}
      </div>

      <p className="mt-2.5 text-xs italic text-slate-600">
        “Welcome back, Boss! Say the word and I’ll swing the glass doors right open.”
      </p>

      <button
        type="button"
        onClick={() => setDoorOpen(!doorOpen)}
        className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 py-2 text-xs font-bold text-white transition hover:bg-emerald-700 cursor-pointer"
      >
        {doorOpen ? <DoorClosed className="h-4 w-4" /> : <DoorOpen className="h-4 w-4" />}
        {doorOpen ? 'Close Main Glass Doors' : 'Open Main Glass Doors'}
      </button>

      <div className="mt-3">
        <div className="mb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
          Entrance Log
        </div>
        <div className="max-h-28 space-y-1 overflow-y-auto text-[11px] text-slate-600 custom-scroll">
          {recentArrivals.slice(0, 5).map((entry, idx) => (
            <div key={idx} className="rounded-lg bg-white/70 px-2.5 py-1">
              {entry}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
