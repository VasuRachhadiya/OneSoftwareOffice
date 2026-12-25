import React, { useEffect, useMemo, useState } from 'react';
import CodeMirror from '@uiw/react-codemirror';
import { javascript } from '@codemirror/lang-javascript';
import { html } from '@codemirror/lang-html';
import { css } from '@codemirror/lang-css';
import { json } from '@codemirror/lang-json';
import { markdown } from '@codemirror/lang-markdown';
import { sql } from '@codemirror/lang-sql';
import {
  ArrowLeft,
  CheckCircle2,
  Cpu,
  RotateCcw,
  Save,
  Send,
  Terminal,
} from 'lucide-react';
import { runDirectEmployeeCommand } from '../ai/orchestrator';
import { AiGeneratedBadge } from '../compliance/AiDisclosure';
import { EMPLOYEE_MAP } from '../data/employees';
import { getMoodLabel, useOfficeStore } from '../store/useOfficeStore';
import type { BuilderEmployeeId } from '../types/office';

export const WorkstationOS: React.FC = () => {
  const empId = useOfficeStore((s) => s.workstationOpenId);
  const setWorkstationOpen = useOfficeStore((s) => s.setWorkstationOpenId);
  const runtime = useOfficeStore((s) => (empId ? s.employees[empId] : null));
  const updateEmployee = useOfficeStore((s) => s.updateEmployee);
  const upsertProjectFile = useOfficeStore((s) => s.upsertProjectFile);
  const updateCurrentProject = useOfficeStore((s) => s.updateCurrentProject);

  const [draft, setDraft] = useState('');
  const [dirty, setDirty] = useState(false);
  const [directPrompt, setDirectPrompt] = useState('');
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    if (runtime) {
      setDraft(runtime.outputText);
      setDirty(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [empId]);

  useEffect(() => {
    if (runtime && !dirty) {
      setDraft(runtime.outputText);
    }
  }, [runtime?.outputText, dirty]);

  const extensions = useMemo(() => {
    if (!runtime) return [];
    switch (runtime.outputLanguage) {
      case 'html':
        return [html()];
      case 'css':
        return [css()];
      case 'json':
        return [json()];
      case 'sql':
        return [sql()];
      case 'markdown':
        return [markdown()];
      case 'tsx':
      case 'typescript':
      case 'javascript':
      default:
        return [javascript({ jsx: true, typescript: true })];
    }
  }, [runtime?.outputLanguage]);

  if (!empId || !runtime) return null;
  const profile = EMPLOYEE_MAP[empId];

  const handleSave = () => {
    updateEmployee(empId, { outputText: draft });
    upsertProjectFile({
      path: runtime.outputFilePath,
      content: draft,
      language: runtime.outputLanguage,
      author: empId,
      updatedAt: Date.now(),
    });
    if (empId === 'devops') {
      updateCurrentProject({ previewHtml: draft });
    }
    setDirty(false);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 1800);
  };

  const handleSendDirect = (e: React.FormEvent) => {
    e.preventDefault();
    if (!directPrompt.trim() || !profile.isBuilder) return;
    const msg = directPrompt.trim();
    setDirectPrompt('');
    void runDirectEmployeeCommand(empId as BuilderEmployeeId, msg);
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-slate-950 text-slate-100">
      {/* OS Window Chrome */}
      <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900/95 px-4 py-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setWorkstationOpen(null)}
            className="flex items-center gap-1.5 rounded-xl bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-200 transition hover:bg-sky-600 hover:text-white cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Return to 3D Office</span>
          </button>
          <div className="h-5 w-px bg-slate-700" />
          <div className="flex items-center gap-2">
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: profile.accentColor }}
            />
            <span className="font-mono-code text-xs font-semibold text-slate-200">
              {profile.deskLabel}-WORKSTATION // {runtime.outputFilePath}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <AiGeneratedBadge />
          <span className="rounded-full bg-slate-800 px-2.5 py-1 text-[11px] font-medium text-slate-300">
            Mood: <strong className="text-white">{getMoodLabel(runtime.expression)}</strong>
          </span>
          <span
            className={`rounded-full px-2.5 py-1 text-[11px] font-bold uppercase ${
              runtime.status === 'working'
                ? 'bg-sky-500/20 text-sky-300'
                : runtime.status === 'done'
                  ? 'bg-emerald-500/20 text-emerald-300'
                  : 'bg-slate-700 text-slate-300'
            }`}
          >
            {runtime.status} {runtime.status === 'working' ? `${runtime.progress}%` : ''}
          </span>
        </div>
      </div>

      {/* OS Workspace Grid */}
      <div className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-[340px_1fr]">
        {/* Left Sidebar: Employee Card + Thought Log */}
        <aside className="flex flex-col gap-4 overflow-y-auto border-r border-slate-800 bg-slate-900/60 p-4 custom-scroll">
          {/* Avatar Card */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4">
            <div className="flex items-center gap-3">
              <div
                className="flex h-12 w-12 items-center justify-center rounded-2xl text-lg font-black text-white shadow-inner"
                style={{ backgroundColor: profile.appearance.outfitColor }}
              >
                {profile.name
                  .split(' ')
                  .map((p) => p[0])
                  .join('')}
              </div>
              <div>
                <h2 className="text-base font-bold text-white">{profile.name}</h2>
                <p className="text-xs font-medium text-slate-400">{profile.role}</p>
              </div>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-slate-300">{profile.personalityBio}</p>
            <div className="mt-3 flex flex-wrap gap-1">
              {profile.skills.map((skill) => (
                <span
                  key={skill}
                  className="rounded-full bg-slate-800 px-2 py-0.5 text-[10px] font-medium text-slate-300"
                >
                  {skill}
                </span>
              ))}
            </div>

            {/* Progress bar */}
            <div className="mt-4">
              <div className="mb-1 flex justify-between text-[11px] font-medium text-slate-400">
                <span>Current Task</span>
                <span>{runtime.progress}%</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${runtime.progress}%`,
                    backgroundColor: profile.accentColor,
                  }}
                />
              </div>
              <p className="mt-1.5 text-[11px] text-slate-300">{runtime.currentTask}</p>
            </div>
          </div>

          {/* Live Thought / Activity Log */}
          <div className="flex min-h-[200px] flex-1 flex-col rounded-2xl border border-slate-800 bg-slate-950 p-3">
            <div className="mb-2 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
              <Terminal className="h-3.5 w-3.5 text-sky-400" />
              Streaming Thought Log
            </div>
            <div className="flex-1 space-y-1.5 overflow-y-auto font-mono-code text-[11px] text-slate-300 custom-scroll">
              {runtime.thoughtLog.map((line, i) => (
                <div key={i} className="rounded bg-slate-900/70 px-2 py-1">
                  {line}
                </div>
              ))}
            </div>
          </div>
        </aside>

        {/* Main Right Area: CodeMirror Editor + 1-on-1 Direct Command */}
        <section className="flex min-h-0 flex-col bg-slate-950">
          <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900/40 px-4 py-2">
            <div className="flex items-center gap-2 text-xs text-slate-300">
              <Cpu className="h-3.5 w-3.5 text-indigo-400" />
              <span className="font-mono-code">{runtime.outputFilePath}</span>
              {dirty && <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] text-amber-300">Unsaved edits</span>}
              {savedNotice && (
                <span className="flex items-center gap-1 text-[11px] text-emerald-400">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Saved to workspace
                </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setDraft(runtime.outputText);
                  setDirty(false);
                }}
                className="flex items-center gap-1 rounded-lg bg-slate-800 px-2.5 py-1 text-xs font-medium text-slate-300 hover:bg-slate-700 cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" /> Reset
              </button>
              <button
                type="button"
                onClick={handleSave}
                className="flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1 text-xs font-semibold text-white hover:bg-emerald-500 cursor-pointer"
              >
                <Save className="h-3 w-3" /> Save File
              </button>
            </div>
          </div>

          <div className="min-h-0 flex-1 overflow-auto custom-scroll">
            <CodeMirror
              value={draft || `// ${profile.name} is standing by.\n// Launch a project or send a 1-on-1 instruction below!`}
              theme="dark"
              height="100%"
              extensions={extensions}
              onChange={(val) => {
                setDraft(val);
                setDirty(true);
              }}
              className="h-full text-[13px]"
            />
          </div>

          {/* 1-on-1 Direct Command Input */}
          {profile.isBuilder && (
            <form
              onSubmit={handleSendDirect}
              className="flex items-center gap-2 border-t border-slate-800 bg-slate-900/90 p-3"
            >
              <input
                type="text"
                aria-label={`Direct command for ${profile.name}`}
                value={directPrompt}
                onChange={(e) => setDirectPrompt(e.target.value)}
                placeholder={`Give a direct 1-on-1 command to ${profile.name} (e.g. "Switch to a warm minimalist palette")...`}
                className="flex-1 rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-sky-500 focus:outline-none"
              />
              <button
                type="submit"
                disabled={!directPrompt.trim()}
                className="flex items-center gap-1.5 rounded-xl bg-sky-600 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-sky-500 disabled:opacity-40 cursor-pointer"
              >
                <Send className="h-3.5 w-3.5" />
                Instruct {profile.shortRole}
              </button>
            </form>
          )}
        </section>
      </div>
    </div>
  );
};
