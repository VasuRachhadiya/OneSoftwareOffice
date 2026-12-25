import React from 'react';
import { Download, Eye, History, Trash2, X } from 'lucide-react';
import { AiGeneratedBadge } from '../compliance/AiDisclosure';
import { useOfficeStore } from '../store/useOfficeStore';
import { exportProjectAsZip } from '../utils/zipExport';

export const HistoryDrawer: React.FC = () => {
  const open = useOfficeStore((s) => s.openHistoryDrawer);
  const setOpen = useOfficeStore((s) => s.setOpenHistoryDrawer);
  const projects = useOfficeStore((s) => s.projectHistory);
  const loadProject = useOfficeStore((s) => s.loadProjectFromHistory);
  const deleteProject = useOfficeStore((s) => s.deleteProjectFromHistory);
  const setOpenPreview = useOfficeStore((s) => s.setOpenPreviewModal);

  if (!open) return null;

  return (
    <div className="fixed inset-y-0 right-0 z-40 flex w-full max-w-sm flex-col glass-panel border-l border-white/60 shadow-2xl">
      <div className="flex items-center justify-between border-b border-slate-200/80 px-5 py-4">
        <div className="flex items-center gap-2">
          <History className="h-5 w-5 text-indigo-600" />
          <h2 className="text-base font-extrabold text-slate-900">Project History</h2>
        </div>
        <button
          type="button"
          aria-label="Close project history drawer"
          onClick={() => setOpen(false)}
          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-200/70 cursor-pointer"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto p-4 custom-scroll">
        {projects.length === 0 ? (
          <p className="rounded-2xl bg-white/70 p-4 text-xs text-slate-500">
            No saved builds yet. Launch a command from the Boss Command Bar to persist projects here automatically.
          </p>
        ) : (
          projects.map((p) => (
            <div key={p.id} className="rounded-2xl border border-slate-200/80 bg-white/85 p-3.5 shadow-xs">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <div className="text-sm font-bold text-slate-900">{p.name}</div>
                    <AiGeneratedBadge mode={p.mode} />
                  </div>
                  <div className="text-[10px] font-semibold uppercase text-slate-400">
                    {p.mode} • {Object.keys(p.files).length} files •{' '}
                    {new Date(p.createdAt).toLocaleDateString()}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => deleteProject(p.id)}
                  className="rounded-lg p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
              <p className="mt-1.5 line-clamp-2 text-[11px] text-slate-600">{p.prompt}</p>
              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    loadProject(p.id);
                    setOpen(false);
                    setOpenPreview(true);
                  }}
                  className="flex flex-1 items-center justify-center gap-1 rounded-xl bg-slate-900 py-1.5 text-[11px] font-bold text-white hover:bg-indigo-700 cursor-pointer"
                >
                  <Eye className="h-3 w-3" /> Preview
                </button>
                <button
                  type="button"
                  onClick={() => void exportProjectAsZip(p)}
                  className="flex items-center justify-center gap-1 rounded-xl bg-emerald-600 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-emerald-500 cursor-pointer"
                >
                  <Download className="h-3 w-3" /> .zip
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
