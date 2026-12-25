import React, { useState } from 'react';
import { Bell, Inbox, PlusCircle, Rocket, X } from 'lucide-react';
import { runOfficeBuild } from '../ai/orchestrator';
import { useOfficeStore } from '../store/useOfficeStore';

export const ReceptionistPanel: React.FC = () => {
  const open = useOfficeStore((s) => s.openReceptionPanel);
  const setOpen = useOfficeStore((s) => s.setOpenReceptionPanel);
  const tickets = useOfficeStore((s) => s.tickets);
  const markTicketStatus = useOfficeStore((s) => s.markTicketStatus);
  const addCustomTicket = useOfficeStore((s) => s.addCustomTicket);
  const intercomLog = useOfficeStore((s) => s.intercomLog);
  const pushIntercom = useOfficeStore((s) => s.pushIntercom);
  const triggerDoor = useOfficeStore((s) => s.triggerDoorAutoCycle);

  const [title, setTitle] = useState('');
  const [brief, setBrief] = useState('');

  if (!open) return null;

  const launchTicket = (id: string, briefText: string, templateId: string, ticketTitle: string) => {
    markTicketStatus(id, 'routed');
    triggerDoor();
    pushIntercom({
      sender: 'receptionist',
      senderName: 'Aanya (Reception)',
      text: `Routing client ticket "${ticketTitle}" straight to Product Architect & team!`,
      kind: 'handoff',
    });
    setOpen(false);
    void runOfficeBuild(briefText, templateId);
  };

  const handleAddTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !brief.trim()) return;
    addCustomTicket({
      clientName: 'CEO Walk-In',
      company: 'Internal Brief',
      title: title.trim(),
      templateId: 'saas',
      brief: brief.trim(),
      priority: 'High',
      budget: 'Internal',
    });
    pushIntercom({
      sender: 'receptionist',
      senderName: 'Aanya (Reception)',
      text: `Logged new ticket: "${title.trim()}"`,
      kind: 'info',
    });
    setTitle('');
    setBrief('');
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/45 p-3 backdrop-blur-sm sm:p-6">
      <div className="glass-panel flex max-h-[88vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl">
        <div className="flex items-center justify-between border-b border-slate-200/80 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-rose-500 text-white">
              <Inbox className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-slate-900">Reception Desk — Aanya Sharma</h2>
              <p className="text-xs text-slate-500">
                Client Requests & Project Tickets Inbox • Office Intercom Log
              </p>
            </div>
          </div>
          <button
            type="button"
            aria-label="Close reception desk panel"
            onClick={() => setOpen(false)}
            className="rounded-xl p-2 text-slate-500 hover:bg-slate-200/60 cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="grid min-h-0 flex-1 grid-cols-1 gap-0 md:grid-cols-[1.25fr_0.75fr]">
          {/* Tickets inbox */}
          <div className="overflow-y-auto border-r border-slate-200/70 p-5 custom-scroll">
            <h3 className="mb-3 text-xs font-extrabold uppercase tracking-wider text-slate-500">
              Incoming Client Website Briefs
            </h3>
            <div className="space-y-3">
              {tickets.map((t) => (
                <div key={t.id} className="rounded-2xl border border-slate-200/80 bg-white/85 p-4 shadow-xs">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <strong className="text-sm text-slate-900">{t.title}</strong>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            t.priority === 'Urgent'
                              ? 'bg-rose-100 text-rose-700'
                              : t.priority === 'High'
                                ? 'bg-amber-100 text-amber-700'
                                : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {t.priority}
                        </span>
                      </div>
                      <div className="text-[11px] font-medium text-slate-500">
                        {t.clientName} • {t.company} • {t.budget} • {t.receivedAt}
                      </div>
                    </div>
                    <span className="rounded-full bg-slate-900/5 px-2 py-0.5 text-[10px] font-bold uppercase text-slate-600">
                      {t.status}
                    </span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600">{t.brief}</p>
                  <div className="mt-3 flex justify-end">
                    <button
                      type="button"
                      onClick={() => launchTicket(t.id, t.brief, t.templateId, t.title)}
                      className="flex items-center gap-1.5 rounded-xl bg-rose-600 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-rose-500 cursor-pointer"
                    >
                      <Rocket className="h-3.5 w-3.5" /> Route & Build Now
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Quick new ticket form */}
            <form onSubmit={handleAddTicket} className="mt-5 space-y-2 rounded-2xl bg-slate-900/5 p-4">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                <PlusCircle className="h-4 w-4 text-rose-600" /> Log New Brief at Front Desk
              </div>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Project title..."
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs focus:border-rose-400 focus:outline-none"
              />
              <textarea
                rows={2}
                value={brief}
                onChange={(e) => setBrief(e.target.value)}
                placeholder="Short website brief for the Product Architect..."
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs focus:border-rose-400 focus:outline-none"
              />
              <button
                type="submit"
                className="rounded-xl bg-slate-900 px-3 py-1.5 text-xs font-bold text-white hover:bg-slate-800 cursor-pointer"
              >
                Add Ticket
              </button>
            </form>
          </div>

          {/* Live Intercom log */}
          <div className="flex flex-col overflow-hidden bg-slate-50/70 p-5">
            <h3 className="mb-3 flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-slate-500">
              <Bell className="h-3.5 w-3.5 text-rose-500" /> Intercom Announcements
            </h3>
            <div className="flex-1 space-y-2 overflow-y-auto custom-scroll">
              {intercomLog.map((msg) => (
                <div key={msg.id} className="rounded-xl bg-white p-2.5 text-xs shadow-xs">
                  <div className="flex items-center justify-between text-[10px] font-bold text-slate-500">
                    <span>{msg.senderName}</span>
                    <span>{new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                  <p className="mt-1 text-slate-700">{msg.text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
