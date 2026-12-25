import React, { useEffect, useState } from 'react';
import {
  Bell,
  Clock,
  Eye,
  Gauge,
  History,
  Settings,
  Sparkles,
  Sun,
  Sunset,
  Moon,
  Users,
} from 'lucide-react';
import { BUILDER_EMPLOYEES } from '../data/employees';
import { useOfficeStore } from '../store/useOfficeStore';
import type { GraphicsQuality, TimeOfDayMode } from '../types/office';
import { resolveEffectiveTimeMode } from '../utils/timeLighting';

const QUALITY_ORDER: GraphicsQuality[] = ['performance', 'balanced', 'ultra'];
const TIME_ORDER: TimeOfDayMode[] = ['auto', 'day', 'golden', 'evening'];

export const TopHud: React.FC = () => {
  const isBuilding = useOfficeStore((s) => s.isBuilding);
  const currentProject = useOfficeStore((s) => s.currentProject);
  const demoMode = useOfficeStore((s) => s.demoMode);
  const apiKey = useOfficeStore((s) => s.apiKey);
  const graphicsQuality = useOfficeStore((s) => s.graphicsQuality);
  const setGraphicsQuality = useOfficeStore((s) => s.setGraphicsQuality);
  const timeOfDayMode = useOfficeStore((s) => s.timeOfDayMode);
  const setTimeOfDayMode = useOfficeStore((s) => s.setTimeOfDayMode);
  const employees = useOfficeStore((s) => s.employees);
  const projectHistory = useOfficeStore((s) => s.projectHistory);
  const intercomCount = useOfficeStore((s) => s.intercomLog.length);

  const setOpenPreview = useOfficeStore((s) => s.setOpenPreviewModal);
  const setOpenSettings = useOfficeStore((s) => s.setOpenSettingsModal);
  const setOpenHistory = useOfficeStore((s) => s.setOpenHistoryDrawer);
  const setOpenHR = useOfficeStore((s) => s.setOpenHRPanel);
  const setOpenIntercom = useOfficeStore((s) => s.setOpenIntercomDrawer);

  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const doneCount = BUILDER_EMPLOYEES.filter((b) => employees[b.id].status === 'done').length;
  const geminiLive = !demoMode && apiKey.trim().length > 8;
  const effTime = resolveEffectiveTimeMode(timeOfDayMode, now);

  const cycleQuality = () => {
    const next = QUALITY_ORDER[(QUALITY_ORDER.indexOf(graphicsQuality) + 1) % QUALITY_ORDER.length];
    setGraphicsQuality(next);
  };

  const cycleTime = () => {
    const next = TIME_ORDER[(TIME_ORDER.indexOf(timeOfDayMode) + 1) % TIME_ORDER.length];
    setTimeOfDayMode(next);
  };

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-30 flex flex-wrap items-center justify-between gap-2 px-3 py-2.5 sm:px-5">
      {/* Left: Brand & Live Status */}
      <div className="pointer-events-auto glass-panel flex items-center gap-3 rounded-2xl px-3.5 py-2">
        <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500 to-indigo-600 text-sm font-black text-white shadow-sm">
          1
        </div>
        <div className="leading-tight">
          <div className="flex items-center gap-2">
            <span className="text-sm font-extrabold tracking-tight text-slate-900">
              OneSoftwareOffice
            </span>
            <span className="hidden items-center gap-1 rounded-full bg-slate-900/5 px-2 py-0.5 text-[10px] font-semibold text-slate-600 sm:inline-flex">
              <Clock className="h-3 w-3" />
              {now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
            </span>
          </div>
          <div className="flex items-center gap-2 text-[11px] font-medium text-slate-600">
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                isBuilding ? 'animate-pulse bg-sky-500' : geminiLive ? 'bg-emerald-500' : 'bg-amber-500'
              }`}
            />
            {isBuilding
              ? `Building ${currentProject?.name ?? ''} (${doneCount}/10)`
              : currentProject
                ? `Latest: ${currentProject.name}`
                : '34 Active • 3 On Leave'}
          </div>
        </div>
      </div>

      {/* Right: Action Controls */}
      <div className="pointer-events-auto flex flex-wrap items-center gap-1.5 sm:gap-2">
        {/* Gemini / Demo pill */}
        <button
          type="button"
          onClick={() => setOpenSettings(true)}
          className={`glass-panel flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition hover:scale-[1.02] cursor-pointer ${
            geminiLive ? 'text-emerald-700' : 'text-amber-700'
          }`}
          title="Configure Google Gemini API Key & Mode"
        >
          <Sparkles className="h-3.5 w-3.5" />
          <span>{geminiLive ? 'Gemini Live' : 'Demo Mode'}</span>
        </button>

        {/* Lighting / Time of Day */}
        <button
          type="button"
          onClick={cycleTime}
          className="glass-panel flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-white cursor-pointer"
          title="Cycle outdoor lighting (Auto / Day / Golden Hour / Evening)"
        >
          {effTime === 'day' ? (
            <Sun className="h-3.5 w-3.5 text-amber-500" />
          ) : effTime === 'golden' ? (
            <Sunset className="h-3.5 w-3.5 text-orange-500" />
          ) : (
            <Moon className="h-3.5 w-3.5 text-indigo-500" />
          )}
          <span className="hidden capitalize md:inline">
            {timeOfDayMode === 'auto' ? `Auto (${effTime})` : timeOfDayMode}
          </span>
        </button>

        {/* Graphics Quality Toggle */}
        <button
          type="button"
          onClick={cycleQuality}
          className="glass-panel flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-white cursor-pointer"
          title="Graphics Quality: Performance / Balanced / Ultra"
        >
          <Gauge className="h-3.5 w-3.5 text-indigo-600" />
          <span className="hidden capitalize sm:inline">{graphicsQuality}</span>
        </button>

        {/* HR & Team Button */}
        <button
          type="button"
          onClick={() => setOpenHR(true)}
          className="glass-panel flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-purple-700 transition hover:bg-white cursor-pointer"
          title="HR & Sprint Management"
        >
          <Users className="h-3.5 w-3.5" />
          <span className="hidden lg:inline">Team</span>
        </button>

        {/* Project History */}
        <button
          type="button"
          onClick={() => setOpenHistory(true)}
          className="glass-panel flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-white cursor-pointer"
          title="Project History"
        >
          <History className="h-3.5 w-3.5" />
          <span className="hidden lg:inline">History ({projectHistory.length})</span>
        </button>

        {/* Intercom Feed */}
        <button
          type="button"
          onClick={() => setOpenIntercom(true)}
          aria-label="Open office intercom notifications"
          className="glass-panel relative flex items-center rounded-full p-2 text-slate-700 transition hover:bg-white cursor-pointer"
          title="Office Intercom & Notifications"
        >
          <Bell className="h-3.5 w-3.5" aria-hidden="true" />
          {intercomCount > 0 && (
            <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-white" />
          )}
        </button>

        {/* Settings */}
        <button
          type="button"
          onClick={() => setOpenSettings(true)}
          aria-label="Open studio settings and Gemini API configuration"
          className="glass-panel flex items-center rounded-full p-2 text-slate-700 transition hover:bg-white cursor-pointer"
          title="Settings & Gemini API"
        >
          <Settings className="h-3.5 w-3.5" aria-hidden="true" />
        </button>

        {/* Primary CTA: View Built Website */}
        <button
          type="button"
          onClick={() => setOpenPreview(true)}
          className="flex items-center gap-1.5 rounded-full bg-slate-900 px-3.5 py-1.5 text-xs font-bold text-white shadow-lg transition hover:bg-indigo-700 cursor-pointer"
        >
          <Eye className="h-3.5 w-3.5" />
          <span>View Built Website</span>
        </button>
      </div>
    </header>
  );
};
