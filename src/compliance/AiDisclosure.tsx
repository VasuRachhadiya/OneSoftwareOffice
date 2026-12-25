import React, { useState } from 'react';
import { Bot, Sparkles } from 'lucide-react';
import { COMPLIANCE_CONFIG } from './compliance.config';

const AI_ACK_KEY = 'oso_ai_disclosure_ack';

/**
 * EU AI Act Art. 50 disclosure shown on first interaction before using AI features.
 */
export const AiFirstRunDisclosure: React.FC<{ onOpenPrivacy: () => void }> = ({ onOpenPrivacy }) => {
  const [ack, setAck] = useState<boolean>(() => {
    try {
      return localStorage.getItem(AI_ACK_KEY) === 'true';
    } catch {
      return false;
    }
  });

  if (!COMPLIANCE_CONFIG.features.hasAiFeatures || ack) return null;

  const dismiss = () => {
    try {
      localStorage.setItem(AI_ACK_KEY, 'true');
    } catch {
      // ignore
    }
    setAck(true);
  };

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed left-1/2 top-[116px] z-30 w-[min(92vw,540px)] -translate-x-1/2 rounded-2xl border border-indigo-200 bg-white/95 px-4 py-2.5 text-slate-900 shadow-lg backdrop-blur-md"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <Bot className="h-4 w-4 shrink-0 text-indigo-700" aria-hidden="true" />
          <p className="leading-snug">
            <strong>AI Disclosure:</strong> You are interacting with AI agents powered by Google Gemini API
            (when configured) or local simulation. Outputs are <strong>AI-Generated</strong>—review before use.{' '}
            <button
              type="button"
              onClick={onOpenPrivacy}
              className="font-semibold underline underline-offset-2 text-indigo-700 hover:text-indigo-900 cursor-pointer"
            >
              Details
            </button>
          </p>
        </div>
        <button
          type="button"
          onClick={dismiss}
          className="shrink-0 rounded-lg border border-slate-300 bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-900 hover:bg-slate-200 cursor-pointer"
        >
          Understood
        </button>
      </div>
    </div>
  );
};

export const AiGeneratedBadge: React.FC<{ mode?: 'demo' | 'gemini'; className?: string }> = ({
  mode,
  className = '',
}) => (
  <span
    className={`inline-flex items-center gap-1 rounded-full border border-indigo-300 bg-indigo-50 px-2 py-0.5 text-[10px] font-bold text-indigo-900 ${className}`}
    title="Output produced by an automated AI agent or simulation engine"
  >
    <Sparkles className="h-2.5 w-2.5" aria-hidden="true" />
    <span>{mode === 'demo' ? 'AI-Generated (Demo)' : 'AI-Generated'}</span>
  </span>
);
