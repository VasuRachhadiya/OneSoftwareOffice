import React, { useState } from 'react';
import { Award, CheckCircle2, SlidersHorizontal, Users, X } from 'lucide-react';
import { EMPLOYEES, ON_LEAVE_EMPLOYEES } from '../data/employees';
import { getMoodLabel, useOfficeStore } from '../store/useOfficeStore';
import type { EmployeeId } from '../types/office';

export const HRManagerPanel: React.FC = () => {
  const open = useOfficeStore((s) => s.openHRPanel);
  const setOpen = useOfficeStore((s) => s.setOpenHRPanel);
  const employees = useOfficeStore((s) => s.employees);
  const setPromptOverride = useOfficeStore((s) => s.setEmployeePromptOverride);
  const focusMonitor = useOfficeStore((s) => s.focusEmployeeMonitor);
  const setWorkstationOpen = useOfficeStore((s) => s.setWorkstationOpenId);

  const [selectedId, setSelectedId] = useState<EmployeeId>('research');
  if (!open) return null;

  const totalCompleted = EMPLOYEES.reduce((sum, e) => sum + employees[e.id].tasksCompleted, 0);
  const activeCount = EMPLOYEES.filter((e) => employees[e.id].status === 'working').length;
  const selectedProfile = EMPLOYEES.find((e) => e.id === selectedId)!;
  const selectedRuntime = employees[selectedId];

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/45 p-3 backdrop-blur-sm sm:p-6">
      <div className="glass-panel flex max-h-[88vh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200/80 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-purple-600 text-white shadow-sm">
              <Users className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-slate-900">HR &amp; Project Manager Cabins</h2>
              <p className="text-xs font-medium text-slate-500">
                Elena Novak (HR Cabin) &amp; Rohan Mehta (Manager Cabin) • Roster, leave schedule &amp; prompt rules
              </p>
            </div>
          </div>
          <button
            type="button"
            aria-label="Close HR and sprint management panel"
            onClick={() => setOpen(false)}
            className="rounded-xl p-2 text-slate-500 hover:bg-slate-200/60 hover:text-slate-900 cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Summary KPIs */}
        <div className="grid grid-cols-3 gap-3 border-b border-slate-200/70 bg-white/50 px-6 py-3">
          <div className="rounded-xl bg-white/80 p-3 shadow-xs">
            <div className="text-[11px] font-semibold text-slate-500">Office Occupancy</div>
            <div className="text-xl font-extrabold text-slate-900">
              {EMPLOYEES.length + 19} Active • {ON_LEAVE_EMPLOYEES.length} Leave
            </div>
          </div>
          <div className="rounded-xl bg-white/80 p-3 shadow-xs">
            <div className="text-[11px] font-semibold text-slate-500">Active Right Now</div>
            <div className="text-xl font-extrabold text-sky-600">{activeCount} Working</div>
          </div>
          <div className="rounded-xl bg-white/80 p-3 shadow-xs">
            <div className="text-[11px] font-semibold text-slate-500">Deliverables Completed</div>
            <div className="flex items-center gap-1.5 text-xl font-extrabold text-emerald-600">
              <CheckCircle2 className="h-5 w-5" /> {totalCompleted}
            </div>
          </div>
        </div>

        {/* Main split */}
        <div className="grid min-h-0 flex-1 grid-cols-1 md:grid-cols-[310px_1fr]">
          {/* Roster */}
          <div className="overflow-y-auto border-r border-slate-200/70 p-3 custom-scroll">
            {EMPLOYEES.map((emp) => {
              const rt = employees[emp.id];
              const isSelected = emp.id === selectedId;
              return (
                <button
                  key={emp.id}
                  type="button"
                  onClick={() => setSelectedId(emp.id)}
                  className={`mb-1.5 flex w-full items-center justify-between rounded-2xl p-2.5 text-left transition cursor-pointer ${
                    isSelected
                      ? 'bg-slate-900 text-white shadow-md'
                      : 'bg-white/60 text-slate-800 hover:bg-white'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <div
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-xs font-extrabold text-white"
                      style={{ backgroundColor: emp.appearance.outfitColor }}
                    >
                      {emp.name.charAt(0)}
                    </div>
                    <div className="leading-tight">
                      <div className="text-xs font-bold">{emp.name}</div>
                      <div className={`text-[10px] ${isSelected ? 'text-slate-300' : 'text-slate-500'}`}>
                        {emp.shortRole} • {emp.deskLabel}
                      </div>
                    </div>
                  </div>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                      rt.status === 'working'
                        ? 'bg-sky-500/20 text-sky-400'
                        : rt.status === 'done'
                          ? 'bg-emerald-500/20 text-emerald-500'
                          : isSelected
                            ? 'bg-slate-700 text-slate-300'
                            : 'bg-slate-200 text-slate-600'
                    }`}
                  >
                    {rt.status}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Detail & Prompt Editor */}
          <div className="flex flex-col gap-4 overflow-y-auto p-6 custom-scroll">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-xl font-extrabold text-slate-900">{selectedProfile.name}</h3>
                  <span className="rounded-full bg-purple-100 px-2.5 py-0.5 text-xs font-bold text-purple-700">
                    {selectedProfile.department}
                  </span>
                </div>
                <p className="text-sm font-medium text-slate-600">{selectedProfile.role}</p>
              </div>
              {selectedProfile.isBuilder && (
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    focusMonitor(selectedProfile.id);
                    setWorkstationOpen(selectedProfile.id);
                  }}
                  className="rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-bold text-white hover:bg-indigo-700 cursor-pointer"
                >
                  Open Workstation OS
                </button>
              )}
            </div>

            <p className="rounded-2xl bg-white/80 p-3.5 text-sm leading-relaxed text-slate-700">
              {selectedProfile.personalityBio}
            </p>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <div className="rounded-xl bg-white/80 p-3">
                <div className="text-[10px] font-semibold uppercase text-slate-400">Mood</div>
                <div className="text-sm font-bold text-slate-800">{getMoodLabel(selectedRuntime.expression)}</div>
              </div>
              <div className="rounded-xl bg-white/80 p-3">
                <div className="text-[10px] font-semibold uppercase text-slate-400">Zone</div>
                <div className="text-sm font-bold capitalize text-slate-800">{selectedRuntime.targetZone}</div>
              </div>
              <div className="rounded-xl bg-white/80 p-3">
                <div className="text-[10px] font-semibold uppercase text-slate-400">Tasks Done</div>
                <div className="flex items-center gap-1 text-sm font-bold text-emerald-600">
                  <Award className="h-4 w-4" /> {selectedRuntime.tasksCompleted}
                </div>
              </div>
            </div>

            {/* Prompt Rule Customization */}
            <div>
              <label className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-slate-800">
                <SlidersHorizontal className="h-3.5 w-3.5 text-purple-600" />
                Custom Coding Style / System Prompt Rule (persisted locally)
              </label>
              <textarea
                rows={4}
                value={selectedRuntime.customPromptOverride}
                onChange={(e) => setPromptOverride(selectedProfile.id, e.target.value)}
                placeholder={`Default: ${selectedProfile.defaultSystemPrompt}`}
                className="w-full rounded-2xl border border-slate-200 bg-white p-3 text-xs leading-relaxed text-slate-800 focus:border-purple-500 focus:outline-none"
              />
            </div>

            {/* Recent activity */}
            <div>
              <div className="mb-1.5 text-xs font-bold text-slate-800">Activity History</div>
              <div className="space-y-1.5">
                {selectedRuntime.activityHistory.slice(0, 6).map((item, idx) => (
                  <div key={idx} className="rounded-xl bg-white/75 px-3 py-1.5 text-xs text-slate-600">
                    {item}
                  </div>
                ))}
              </div>
            </div>

            {/* Employees currently On Leave (matches the ON LEAVE desks on the pod floor) */}
            <div className="rounded-2xl border border-amber-200 bg-amber-50/75 p-3.5">
              <div className="mb-2 text-xs font-bold text-amber-900">
                Employees Currently On Leave ({ON_LEAVE_EMPLOYEES.length})
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                {ON_LEAVE_EMPLOYEES.map((slot) => (
                  <div key={slot.id} className="rounded-xl bg-white/90 px-3 py-2 text-xs">
                    <div className="font-bold text-slate-900">{slot.memberName}</div>
                    <div className="text-[10px] text-slate-600">{slot.memberRole}</div>
                    <div className="mt-0.5 text-[10px] font-semibold text-amber-800">{slot.leaveNote}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
