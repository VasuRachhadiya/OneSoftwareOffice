/**
 * Central Compliance Configuration for OneSoftwareOffice.
 *
 * NOTE: Legal templates and notices generated from this config are starter
 * engineering templates tailored to detected codebase behavior. Have a
 * qualified legal advisor review them before commercial launch.
 */

export interface DetectedFeatureFlags {
  hasUserAccounts: boolean;
  hasBackendOrDatabase: boolean;
  hasAnalyticsOrAds: boolean;
  hasPaymentsOrSubscriptions: boolean;
  hasAiFeatures: boolean;
  isAndroidOrPlayStore: boolean;
}

export interface StorageInventoryItem {
  key: string;
  type: 'localStorage' | 'cookie' | 'sessionStorage';
  category: 'essential' | 'functional' | 'ai_optional' | 'external_optional';
  purpose: string;
  retention: string;
  thirdParty: string;
}

export interface ThirdPartySdkItem {
  name: string;
  provider: string;
  purpose: string;
  dataShared: string;
  optInRequired: boolean;
  activeWhen: string;
}

export interface LicenseItem {
  name: string;
  version: string;
  license: string;
  repository: string;
}

const resolvePublicBaseUrl = (): string => {
  const fromEnv = import.meta.env.VITE_PUBLIC_BASE_URL as string | undefined;
  if (fromEnv && fromEnv.trim().length > 0) {
    return fromEnv.trim().replace(/\/+$/, '');
  }
  if (typeof window !== 'undefined' && window.location?.origin) {
    return window.location.origin;
  }
  return 'http://localhost';
};

export const COMPLIANCE_CONFIG = {
  appName: 'OneSoftwareOffice',
  appVersion: '1.0.0',
  legalEntityName: (import.meta.env.VITE_LEGAL_ENTITY_NAME as string | undefined) || 'TODO_LEGAL_NAME',
  registeredLocation:
    (import.meta.env.VITE_REGISTERED_LOCATION as string | undefined) || 'TODO_CITY_STATE_INDIA',
  supportEmail:
    (import.meta.env.VITE_SUPPORT_EMAIL as string | undefined) || 'TODO_SUPPORT_EMAIL@example.com',
  grievanceOfficerName:
    (import.meta.env.VITE_GRIEVANCE_OFFICER_NAME as string | undefined) || 'TODO_GRIEVANCE_OFFICER_NAME',
  grievanceOfficerEmail:
    (import.meta.env.VITE_GRIEVANCE_OFFICER_EMAIL as string | undefined) || 'TODO_GRIEVANCE_EMAIL@example.com',
  publicBaseUrl: resolvePublicBaseUrl(),
  policyVersion: '1.0.0',
  effectiveDate: new Date().toISOString().slice(0, 10),

  // Auto-detected strictly from repository scan
  features: {
    hasUserAccounts: false,
    hasBackendOrDatabase: false,
    hasAnalyticsOrAds: false,
    hasPaymentsOrSubscriptions: false,
    hasAiFeatures: true, // @google/genai + Web Speech API voice input
    isAndroidOrPlayStore: false,
  } satisfies DetectedFeatureFlags,

  // Actual storage keys detected in codebase (zero cookies are used)
  storageInventory: [
    {
      key: 'oso_consent_state',
      type: 'localStorage',
      category: 'essential',
      purpose: 'Stores your privacy consent choices, policy version, and GPC detection status.',
      retention: 'Until withdrawn or browser storage cleared',
      thirdParty: 'None (browser-local)',
    },
    {
      key: 'oso_ai_disclosure_ack',
      type: 'localStorage',
      category: 'essential',
      purpose: 'Remembers dismissal of the first-interaction AI transparency notice.',
      retention: 'Until browser storage cleared',
      thirdParty: 'None (browser-local)',
    },
    {
      key: 'oso_graphics_quality',
      type: 'localStorage',
      category: 'functional',
      purpose: 'Saves your chosen 3D rendering quality (Performance / Balanced / Ultra).',
      retention: 'Until browser storage cleared',
      thirdParty: 'None (browser-local)',
    },
    {
      key: 'oso_time_mode',
      type: 'localStorage',
      category: 'functional',
      purpose: 'Saves outdoor lighting mode preference (Auto / Day / Golden / Evening).',
      retention: 'Until browser storage cleared',
      thirdParty: 'None (browser-local)',
    },
    {
      key: 'oso_demo_mode',
      type: 'localStorage',
      category: 'functional',
      purpose: 'Remembers whether Demo / Simulation Mode or live Gemini API mode is selected.',
      retention: 'Until browser storage cleared',
      thirdParty: 'None (browser-local)',
    },
    {
      key: 'oso_gemini_model',
      type: 'localStorage',
      category: 'functional',
      purpose: 'Stores your preferred Gemini model identifier (default: gemini-2.5-flash).',
      retention: 'Until browser storage cleared',
      thirdParty: 'None (browser-local)',
    },
    {
      key: 'oso_employee_prompts',
      type: 'localStorage',
      category: 'functional',
      purpose: 'Stores custom per-agent prompt instructions configured inside the HR Cabin.',
      retention: 'Until cleared in browser or HR panel',
      thirdParty: 'None (browser-local)',
    },
    {
      key: 'oso_project_history',
      type: 'localStorage',
      category: 'functional',
      purpose: 'Stores up to 20 locally generated web-app projects, prompts, and files for History & .zip export.',
      retention: 'Until cleared via Settings → Clear Project History or browser storage cleared',
      thirdParty: 'None (browser-local)',
    },
    {
      key: 'oso_gemini_api_key',
      type: 'localStorage',
      category: 'ai_optional',
      purpose: 'Optional user-supplied Google Gemini API key (only saved locally if user enters it and enables persistent save).',
      retention: 'Until manually cleared in Settings or browser storage cleared',
      thirdParty: 'Sent strictly as auth header to Google Gemini API when Live Mode is triggered',
    },
    {
      key: 'oso_grievance_tickets',
      type: 'localStorage',
      category: 'essential',
      purpose: 'Stores grievance submission receipt IDs created on /grievance while no backend server is attached.',
      retention: 'Until browser storage cleared',
      thirdParty: 'None (browser-local; email/send manually while unpublished)',
    },
  ] satisfies StorageInventoryItem[],

  // Real third-party SDKs / external origins detected
  thirdPartySdks: [
    {
      name: 'Google Gemini API (@google/genai)',
      provider: 'Google LLC',
      purpose: 'Generates streaming code, design tokens, copy, and project deliverables when Live Gemini Mode is enabled.',
      dataShared: 'User prompts, custom agent rules, upstream project snippet context, and client IP over HTTPS.',
      optInRequired: true,
      activeWhen: 'Only when Demo Mode is OFF and you supply your own API key (plus grant AI Processing consent).',
    },
    {
      name: 'Google Fonts (Inter & JetBrains Mono)',
      provider: 'Google LLC',
      purpose: 'Optional webfont loading for typography.',
      dataShared: 'Standard HTTP request metadata (IP address, browser user-agent) when loaded.',
      optInRequired: true,
      activeWhen: 'Blocked by default until you opt into Optional Webfonts in Privacy & Consent Settings.',
    },
    {
      name: 'Web Speech API (Browser Voice Input)',
      provider: 'User Browser Vendor (e.g., Google / Apple / Microsoft)',
      purpose: 'Converts spoken voice commands into text inside the Boss Command Bar.',
      dataShared: 'Microphone audio stream processed by the browser vendor speech engine.',
      optInRequired: true,
      activeWhen: 'Only when you click the Microphone button and allow browser microphone permission.',
    },
  ] satisfies ThirdPartySdkItem[],

  // Open-source dependencies from package.json & node_modules
  openSourceLicenses: [
    { name: '@codemirror/lang-css', version: '6.3.1', license: 'MIT', repository: 'https://github.com/codemirror/lang-css' },
    { name: '@codemirror/lang-html', version: '6.4.12', license: 'MIT', repository: 'https://code.haverbeke.berlin/codemirror/lang-html' },
    { name: '@codemirror/lang-javascript', version: '6.2.5', license: 'MIT', repository: 'https://github.com/codemirror/lang-javascript' },
    { name: '@codemirror/lang-json', version: '6.0.2', license: 'MIT', repository: 'https://github.com/codemirror/lang-json' },
    { name: '@codemirror/lang-markdown', version: '6.5.3', license: 'MIT', repository: 'https://code.haverbeke.berlin/codemirror/lang-markdown' },
    { name: '@codemirror/lang-sql', version: '6.10.0', license: 'MIT', repository: 'https://github.com/codemirror/lang-sql' },
    { name: '@google/genai', version: '3.12.0', license: 'Apache-2.0', repository: 'https://github.com/googleapis/js-genai' },
    { name: '@react-three/drei', version: '10.7.9', license: 'MIT', repository: 'https://github.com/pmndrs/drei' },
    { name: '@react-three/fiber', version: '9.8.2', license: 'MIT', repository: 'https://github.com/pmndrs/react-three-fiber' },
    { name: '@uiw/react-codemirror', version: '4.25.15', license: 'MIT', repository: 'https://github.com/uiwjs/react-codemirror' },
    { name: 'framer-motion', version: '12.43.0', license: 'MIT', repository: 'https://github.com/motiondivision/motion' },
    { name: 'jszip', version: '3.10.2', license: 'MIT OR GPL-3.0-or-later', repository: 'https://github.com/Stuk/jszip' },
    { name: 'lucide-react', version: '0.475.0', license: 'ISC', repository: 'https://github.com/lucide-icons/lucide' },
    { name: 'react', version: '19.3.1', license: 'MIT', repository: 'https://github.com/react/react' },
    { name: 'react-dom', version: '19.3.1', license: 'MIT', repository: 'https://github.com/react/react' },
    { name: 'three', version: '0.174.0', license: 'MIT', repository: 'https://github.com/mrdoob/three.js' },
    { name: 'zustand', version: '5.1.1', license: 'MIT', repository: 'https://github.com/pmndrs/zustand' },
  ] satisfies LicenseItem[],
} as const;

export const LEGAL_ROUTES = [
  { path: '/privacy-policy', label: 'Privacy Policy' },
  { path: '/terms', label: 'Terms' },
  { path: '/cookies', label: 'Cookies & Storage' },
  { path: '/grievance', label: 'Grievance' },
  { path: '/accessibility', label: 'Accessibility' },
  { path: '/licenses', label: 'Licenses' },
] as const;

export type LegalRoutePath = (typeof LEGAL_ROUTES)[number]['path'];

export function buildAbsoluteLegalUrl(path: string): string {
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `${COMPLIANCE_CONFIG.publicBaseUrl}${normalized}`;
}
