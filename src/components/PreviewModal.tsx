import React, { useMemo, useState } from 'react';
import { Code2, Download, Eye, FileCode, Monitor, Smartphone, Tablet, X } from 'lucide-react';
import { AiGeneratedBadge } from '../compliance/AiDisclosure';
import { useOfficeStore } from '../store/useOfficeStore';
import { buildPreviewDocument } from '../utils/previewBuilder';
import { exportProjectAsZip } from '../utils/zipExport';

type Viewport = 'desktop' | 'tablet' | 'mobile';

export const PreviewModal: React.FC = () => {
  const open = useOfficeStore((s) => s.openPreviewModal);
  const setOpen = useOfficeStore((s) => s.setOpenPreviewModal);
  const project = useOfficeStore((s) => s.currentProject);

  const [viewport, setViewport] = useState<Viewport>('desktop');
  const [tab, setTab] = useState<'preview' | 'files'>('preview');
  const [selectedFile, setSelectedFile] = useState<string>('index.html');
  const [exporting, setExporting] = useState(false);

  const srcDoc = useMemo(() => buildPreviewDocument(project), [project]);

  if (!open) return null;

  const fileList = project ? Object.values(project.files) : [];
  const activeFile =
    project?.files[selectedFile] ?? fileList[0] ?? null;

  const handleDownload = async () => {
    if (!project) return;
    setExporting(true);
    try {
      await exportProjectAsZip(project);
    } finally {
      setExporting(false);
    }
  };

  const widthClass =
    viewport === 'mobile' ? 'w-[375px]' : viewport === 'tablet' ? 'w-[768px]' : 'w-full';

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-slate-950/90 backdrop-blur-sm">
      {/* Top toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 bg-slate-900 px-4 py-3 text-white">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-600">
            <Eye className="h-4 w-4" />
          </div>
          <div className="leading-tight">
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-extrabold">
                {project ? project.name : 'Built Website Preview'}
              </h2>
              {project && <AiGeneratedBadge mode={project.mode} />}
            </div>
            <p className="text-[11px] text-slate-400">
              {project
                ? `${project.mode === 'gemini' ? 'Google Gemini API' : 'Demo Simulation'} • ${fileList.length} files generated`
                : 'Run a Boss command to build your first app'}
            </p>
          </div>
        </div>

        {/* Center view switch */}
        <div className="flex items-center gap-1 rounded-xl bg-slate-800 p-1">
          <button
            type="button"
            onClick={() => setTab('preview')}
            className={`flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
              tab === 'preview' ? 'bg-white text-slate-900' : 'text-slate-300'
            }`}
          >
            <Eye className="h-3.5 w-3.5" /> Live Preview
          </button>
          <button
            type="button"
            onClick={() => setTab('files')}
            className={`flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
              tab === 'files' ? 'bg-white text-slate-900' : 'text-slate-300'
            }`}
          >
            <Code2 className="h-3.5 w-3.5" /> Files ({fileList.length})
          </button>
        </div>

        {/* Right viewport & download */}
        <div className="flex items-center gap-2">
          {tab === 'preview' && (
            <div className="hidden items-center gap-1 rounded-xl bg-slate-800 p-1 sm:flex">
              {(
                [
                  ['desktop', Monitor],
                  ['tablet', Tablet],
                  ['mobile', Smartphone],
                ] as const
              ).map(([vp, Icon]) => (
                <button
                  key={vp}
                  type="button"
                  onClick={() => setViewport(vp)}
                  title={vp}
                  className={`rounded-lg p-1.5 cursor-pointer ${
                    viewport === vp ? 'bg-sky-500 text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                </button>
              ))}
            </div>
          )}

          {project && (
            <button
              type="button"
              onClick={() => void handleDownload()}
              disabled={exporting}
              className="flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-500 disabled:opacity-50 cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              {exporting ? 'Packing…' : 'Download .zip'}
            </button>
          )}

          <button
            type="button"
            aria-label="Close built website preview"
            onClick={() => setOpen(false)}
            className="rounded-xl bg-slate-800 p-2 text-slate-300 hover:bg-slate-700 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Body */}
      {tab === 'preview' ? (
        <div className="flex min-h-0 flex-1 items-center justify-center overflow-auto bg-slate-900 p-4">
          <div
            className={`${widthClass} h-full max-w-full overflow-hidden rounded-2xl bg-white shadow-2xl transition-all duration-300`}
          >
            <iframe
              title="OneSoftwareOffice Built Website Preview"
              srcDoc={srcDoc}
              sandbox="allow-scripts allow-forms"
              className="h-full w-full border-0"
            />
          </div>
        </div>
      ) : (
        <div className="grid min-h-0 flex-1 grid-cols-1 md:grid-cols-[260px_1fr]">
          <aside className="overflow-y-auto border-r border-slate-800 bg-slate-900 p-3 custom-scroll">
            {fileList.length === 0 ? (
              <p className="p-3 text-xs text-slate-400">No files generated yet.</p>
            ) : (
              fileList.map((f) => (
                <button
                  key={f.path}
                  type="button"
                  onClick={() => setSelectedFile(f.path)}
                  className={`mb-1 flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-xs transition cursor-pointer ${
                    activeFile?.path === f.path
                      ? 'bg-indigo-600 text-white'
                      : 'text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <FileCode className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate font-mono-code">{f.path}</span>
                </button>
              ))
            )}
          </aside>
          <pre className="min-h-0 flex-1 overflow-auto bg-slate-950 p-5 font-mono-code text-xs leading-relaxed text-slate-200 custom-scroll select-text">
            {activeFile?.content ?? '// Select a file to inspect.'}
          </pre>
        </div>
      )}
    </div>
  );
};
