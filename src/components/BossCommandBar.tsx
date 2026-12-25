import React, { useState } from 'react';
import { Mic, MicOff, Send, Square, LayoutTemplate, Sparkles } from 'lucide-react';
import { runOfficeBuild, stopActiveBuild } from '../ai/orchestrator';
import { ComplianceFooter } from '../compliance/ComplianceFooter';
import { PROJECT_TEMPLATES } from '../data/templates';
import { useOfficeStore } from '../store/useOfficeStore';
import { useVoiceCommand } from '../utils/speech';

interface BossCommandBarProps {
  onNavigateLegal: (path: string) => void;
  onOpenPrivacyChoices: () => void;
}

export const BossCommandBar: React.FC<BossCommandBarProps> = ({
  onNavigateLegal,
  onOpenPrivacyChoices,
}) => {
  const [command, setCommand] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState<string | undefined>(undefined);
  const [showTemplates, setShowTemplates] = useState(false);

  const isBuilding = useOfficeStore((s) => s.isBuilding);
  const activeRoom = useOfficeStore((s) => s.activeRoom);
  const demoMode = useOfficeStore((s) => s.demoMode);
  const apiKey = useOfficeStore((s) => s.apiKey);

  const voice = useVoiceCommand((text) => setCommand(text));

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!command.trim() || isBuilding) return;
    const text = command.trim();
    setShowTemplates(false);
    void runOfficeBuild(text, selectedTemplate);
  };

  const launchTemplate = (id: string, prompt: string) => {
    setSelectedTemplate(id);
    setCommand(prompt);
    setShowTemplates(false);
  };

  const geminiLive = !demoMode && apiKey.trim().length > 8;

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-3 z-30 flex flex-col items-center gap-2 px-3 sm:bottom-5">
      {/* Quick-start project template chips */}
      {showTemplates && (
        <div className="pointer-events-auto glass-panel grid w-full max-w-3xl grid-cols-1 gap-2 rounded-2xl p-2.5 sm:grid-cols-2 lg:grid-cols-5">
          {PROJECT_TEMPLATES.map((tpl) => (
            <button
              key={tpl.id}
              type="button"
              onClick={() => launchTemplate(tpl.id, tpl.prompt)}
              className="group flex flex-col items-start rounded-xl border border-slate-200/80 bg-white/85 p-2.5 text-left transition hover:-translate-y-0.5 hover:border-indigo-400 hover:shadow-md cursor-pointer"
            >
              <span
                className="mb-1 h-1.5 w-6 rounded-full"
                style={{ backgroundColor: tpl.accentColor }}
              />
              <span className="text-xs font-bold text-slate-900">{tpl.name}</span>
              <span className="mt-0.5 line-clamp-2 text-[10px] leading-snug text-slate-500">
                {tpl.category}
              </span>
            </button>
          ))}
        </div>
      )}

      {/* Main Boss Command Bar */}
      <form
        onSubmit={handleSubmit}
        className="pointer-events-auto glass-panel flex w-full max-w-3xl items-center gap-2 rounded-2xl px-3 py-2 shadow-2xl"
      >
        <button
          type="button"
          onClick={() => setShowTemplates((v) => !v)}
          className={`flex shrink-0 items-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-semibold transition cursor-pointer ${
            showTemplates ? 'bg-indigo-600 text-white' : 'bg-slate-900/5 text-slate-700 hover:bg-slate-900/10'
          }`}
          title="Quick-start Project Templates"
        >
          <LayoutTemplate className="h-4 w-4" />
          <span className="hidden sm:inline">Templates</span>
        </button>

        <div className="relative flex-1">
          <input
            type="text"
            aria-label="Boss build command input"
            value={command}
            onChange={(e) => {
              setCommand(e.target.value);
              if (selectedTemplate) setSelectedTemplate(undefined);
            }}
            placeholder={
              activeRoom === 'boss'
                ? 'Boss Desk ready — command your 10 AI builders...'
                : 'Command your AI office (e.g. "Build a SaaS dashboard called FlowDeck")...'
            }
            className="w-full bg-transparent px-1 py-1.5 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none"
          />
          {voice.error && (
            <span className="absolute -top-6 left-1 rounded bg-rose-600 px-2 py-0.5 text-[10px] font-medium text-white">
              {voice.error}
            </span>
          )}
        </div>

        {/* Voice Command Button */}
        <button
          type="button"
          onClick={voice.toggle}
          aria-label={voice.listening ? 'Stop voice command recording' : 'Start voice command recording'}
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition cursor-pointer ${
            voice.listening
              ? 'animate-pulse bg-rose-500 text-white shadow-md'
              : 'bg-slate-900/5 text-slate-700 hover:bg-slate-900/10'
          }`}
          title={voice.supported ? 'Voice Command (Web Speech API)' : 'Voice API unavailable in this browser'}
        >
          {voice.listening ? <MicOff className="h-4 w-4" aria-hidden="true" /> : <Mic className="h-4 w-4" aria-hidden="true" />}
        </button>

        {isBuilding ? (
          <button
            type="button"
            onClick={() => stopActiveBuild()}
            className="flex shrink-0 items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-rose-500 cursor-pointer"
          >
            <Square className="h-3.5 w-3.5 fill-current" />
            <span>Stop</span>
          </button>
        ) : (
          <button
            type="submit"
            disabled={!command.trim()}
            className="flex shrink-0 items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-sky-500 px-4 py-2 text-xs font-bold text-white shadow-md transition hover:brightness-110 disabled:opacity-45 cursor-pointer"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>{geminiLive ? 'Build (Gemini)' : 'Launch Team'}</span>
            <Send className="h-3 w-3" />
          </button>
        )}
      </form>

      <div className="pointer-events-none hidden text-[10px] font-medium text-slate-800/90 drop-shadow-sm sm:block">
        Drag to orbit 360° • Right-drag or Pan mode to glide • Scroll to zoom • Click any employee or monitor to open their Workstation OS
      </div>
      <ComplianceFooter
        onNavigate={onNavigateLegal}
        onOpenPrivacyChoices={onOpenPrivacyChoices}
      />
    </div>
  );
};
