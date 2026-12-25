import { COMPLIANCE_CONFIG } from './compliance.config';

export const CONSENT_STORAGE_KEY = 'oso_consent_state';
const FONTS_LINK_ID = 'oso-optional-google-fonts';
const GOOGLE_FONTS_URL =
  'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&display=swap';

export interface ConsentState {
  policyVersion: string;
  decided: boolean;
  timestampUtc: string;
  gpcDetected: boolean;
  essential: true;
  /** Optional external Google Fonts CDN (off by default; blocked until opt-in) */
  externalFonts: boolean;
  /** Optional transmission of prompts to Google Gemini API when Live Mode is used */
  externalAiProcessing: boolean;
}

export function detectGlobalPrivacyControl(): boolean {
  if (typeof navigator === 'undefined') return false;
  return Boolean((navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl);
}

export function getDefaultConsentState(): ConsentState {
  return {
    policyVersion: COMPLIANCE_CONFIG.policyVersion,
    decided: false,
    timestampUtc: new Date().toISOString(),
    gpcDetected: detectGlobalPrivacyControl(),
    essential: true,
    externalFonts: false,
    externalAiProcessing: false,
  };
}

export function loadConsentState(): ConsentState {
  const gpc = detectGlobalPrivacyControl();
  try {
    const raw = localStorage.getItem(CONSENT_STORAGE_KEY);
    if (!raw) {
      return getDefaultConsentState();
    }
    const parsed = JSON.parse(raw) as Partial<ConsentState>;
    // Re-prompt if policy version changed
    if (parsed.policyVersion !== COMPLIANCE_CONFIG.policyVersion) {
      return { ...getDefaultConsentState(), gpcDetected: gpc };
    }
    return {
      policyVersion: COMPLIANCE_CONFIG.policyVersion,
      decided: Boolean(parsed.decided),
      timestampUtc: typeof parsed.timestampUtc === 'string' ? parsed.timestampUtc : new Date().toISOString(),
      gpcDetected: gpc,
      essential: true,
      // Honor CCPA/CPRA Global Privacy Control automatically
      externalFonts: gpc ? false : Boolean(parsed.externalFonts),
      externalAiProcessing: Boolean(parsed.externalAiProcessing),
    };
  } catch {
    return getDefaultConsentState();
  }
}

export function saveConsentState(next: Omit<ConsentState, 'policyVersion' | 'timestampUtc' | 'essential' | 'gpcDetected'>): ConsentState {
  const gpc = detectGlobalPrivacyControl();
  const state: ConsentState = {
    policyVersion: COMPLIANCE_CONFIG.policyVersion,
    decided: true,
    timestampUtc: new Date().toISOString(),
    gpcDetected: gpc,
    essential: true,
    externalFonts: gpc ? false : next.externalFonts,
    externalAiProcessing: next.externalAiProcessing,
  };
  try {
    localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore quota issues
  }
  applyConsentEffects(state);
  return state;
}

/** Dynamically enables/removes optional external font stylesheet strictly per consent */
export function applyConsentEffects(state: ConsentState): void {
  if (typeof document === 'undefined') return;
  const existing = document.getElementById(FONTS_LINK_ID);
  if (state.decided && state.externalFonts && !state.gpcDetected) {
    if (!existing) {
      const link = document.createElement('link');
      link.id = FONTS_LINK_ID;
      link.rel = 'stylesheet';
      link.href = GOOGLE_FONTS_URL;
      document.head.appendChild(link);
    }
  } else if (existing) {
    existing.remove();
  }
}
