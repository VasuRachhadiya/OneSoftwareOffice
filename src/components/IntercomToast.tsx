import React, { useEffect } from 'react';
import { Bell, X } from 'lucide-react';
import { useOfficeStore } from '../store/useOfficeStore';

export const IntercomToast: React.FC = () => {
  const latestToast = useOfficeStore((s) => s.latestToast);
  const dismissToast = useOfficeStore((s) => s.dismissToast);
  const openDrawer = useOfficeStore((s) => s.openIntercomDrawer);
  const setOpenDrawer = useOfficeStore((s) => s.setOpenIntercomDrawer);
  const intercomLog = useOfficeStore((s) => s.intercomLog);

  useEffect(() => {
    if (!latestToast) return;
    const id = window.setTimeout(() => dismissToast(), 4800);
    return () => window.clearTimeout(id);
  }, [latestToast, dismissToast]);

  return (
    <>
      {latestToast && !openDrawer && (
        <div className="pointer-events-auto fixed right-4 top-[72px] z-30 flex max-w-xs items-start gap-2.5 rounded-2xl glass-panel p-3 shadow-xl sm:right-5">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-sky-500/15 text-sky-600">
            <Bell className="h-3.5 w-3.5" />
          </div>
          <div className="min-w-0 flex-1 text-xs">
            <div className="font-bold text-slate-900">{latestToast.senderName}</div>
            <p className="mt-0.5 leading-snug text-slate-600">{latestToast.text}</p>
          </div>
          <button
            type="button"
            aria-label="Dismiss notification"
            onClick={dismissToast}
            className="rounded-lg p-0.5 text-slate-400 hover:text-slate-700 cursor-pointer"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      )}

      {openDrawer && (
        <div className="fixed inset-y-0 right-0 z-40 flex w-full max-w-sm flex-col glass-panel border-l border-white/60 shadow-2xl">
          <div className="flex items-center justify-between border-b border-slate-200/80 px-5 py-4">
            <div className="flex items-center gap-2">
              <Bell className="h-5 w-5 text-sky-600" />
              <h2 className="text-base font-extrabold text-slate-900">Office Intercom</h2>
            </div>
            <button
              type="button"
              aria-label="Close office intercom drawer"
              onClick={() => setOpenDrawer(false)}
              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-200/70 cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
          <div className="flex-1 space-y-2.5 overflow-y-auto p-4 custom-scroll">
            {intercomLog.map((msg) => (
              <div key={msg.id} className="rounded-2xl bg-white/85 p-3 text-xs shadow-xs">
                <div className="flex justify-between text-[10px] font-bold text-slate-500">
                  <span>{msg.senderName}</span>
                  <span>
                    {new Date(msg.timestamp).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                      second: '2-digit',
                    })}
                  </span>
                </div>
                <p className="mt-1 text-slate-700">{msg.text}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </>
  );
};
