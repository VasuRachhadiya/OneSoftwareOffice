import React from 'react';
import { LEGAL_ROUTES } from './compliance.config';

interface ComplianceFooterProps {
  onNavigate: (path: string) => void;
  onOpenPrivacyChoices: () => void;
}

export const ComplianceFooter: React.FC<ComplianceFooterProps> = ({
  onNavigate,
  onOpenPrivacyChoices,
}) => (
  <footer
    aria-label="Legal and privacy links"
    className="pointer-events-auto flex flex-wrap items-center justify-center gap-x-3 gap-y-1 rounded-full bg-white/88 px-3.5 py-1 text-[10px] font-semibold text-slate-800 shadow-sm ring-1 ring-slate-900/10 backdrop-blur-md"
  >
    {LEGAL_ROUTES.map((route) => (
      <button
        key={route.path}
        type="button"
        onClick={() => onNavigate(route.path)}
        className="hover:text-indigo-700 hover:underline underline-offset-2 cursor-pointer"
      >
        {route.label}
      </button>
    ))}
    <span aria-hidden="true" className="text-slate-400">
      •
    </span>
    <button
      type="button"
      onClick={onOpenPrivacyChoices}
      className="font-bold text-slate-900 hover:text-indigo-700 hover:underline underline-offset-2 cursor-pointer"
    >
      Privacy Choices
    </button>
  </footer>
);
