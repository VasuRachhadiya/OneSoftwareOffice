import { POD_GRID } from './rooms';
import type { EmployeeStaticProfile } from '../types/office';

/**
 * Exact seat placement inside the 2-row x 4-column connected 2x2 pod grid (32 desks total!).
 */
const podSeat = (row: 0 | 1, col: 0 | 1 | 2 | 3, slotX: 0 | 1, facingSignZ: 1 | -1) => {
  const cx = POD_GRID.colCentersX[col];
  const cz = POD_GRID.rowCentersZ[row];
  const deskX = cx + (slotX === 0 ? -POD_GRID.deskWidth / 2 : POD_GRID.deskWidth / 2);
  const halfOffset = POD_GRID.dividerThickness / 2 + POD_GRID.deskDepth / 2;
  const deskZ = cz - facingSignZ * halfOffset;
  const chairZ = deskZ - facingSignZ * 0.86;
  const monitorZ = deskZ + facingSignZ * 0.24;
  return {
    deskPosition: [deskX, 0, deskZ] as [number, number, number],
    chairPosition: [deskX, 0, chairZ] as [number, number, number],
    homePosition: [deskX, 0, chairZ] as [number, number, number],
    homeRotationY: facingSignZ === 1 ? 0 : Math.PI,
    monitorPosition: [deskX, 1.168, monitorZ] as [number, number, number],
    monitorNormal: [0, 0, -facingSignZ] as [number, number, number],
  };
};

export interface ExtraDeskSlot {
  id: string;
  deskPosition: [number, number, number];
  chairPosition: [number, number, number];
  homeRotationY: number;
  monitorPosition: [number, number, number];
  facingSignZ: 1 | -1;
  memberName: string;
  memberRole: string;
  onLeave: boolean;
  leaveNote?: string;
  look: {
    skin: string;
    hair: string;
    hairStyle: 'crop' | 'bob' | 'sidepart' | 'ponytail' | 'curly' | 'bun' | 'fade' | 'waves';
    top: string;
    innerShirt?: string;
    pants: string;
    shoes: string;
    shoeStyle: 'oxford' | 'sneaker' | 'loafer' | 'boot';
    glasses?: boolean;
  };
}

export const DESK_DIMENSIONS = {
  width: POD_GRID.deskWidth,
  depth: POD_GRID.deskDepth,
  topHeight: POD_GRID.deskTopHeight,
  dividerHeight: 1.18,
} as const;

export const EMPLOYEES: EmployeeStaticProfile[] = [
  // ---- POD (Row 0, Col 1) — Core Strategy & Frontend ----
  {
    id: 'research',
    name: 'Maya Chen',
    role: 'Research & Strategy Analyst',
    shortRole: 'Research',
    department: 'Builders',
    deskLabel: 'P2-A',
    isBuilder: true,
    ...podSeat(0, 1, 0, 1),
    seatedAtHome: true,
    phase: 0,
    dependsOn: [],
    primaryOutputPath: 'docs/research-strategy.md',
    accentColor: '#0ea5e9',
    personalityBio: 'Curious strategist who dissects markets, user personas, and competitor gaps before a single line of code is written.',
    defaultSystemPrompt: 'Analyze the product domain, identify 3 user personas, competitor benchmarks, core value proposition, and a prioritized MVP feature checklist in concise Markdown.',
    skills: ['Market Research', 'Personas', 'MVP Scoping', 'Analytics'],
    appearance: {
      skinTone: '#f1c7a5',
      hairStyle: 'bob',
      hairColor: '#231812',
      outfitType: 'cardigan',
      outfitColor: '#0284c7',
      accentColor: '#f8fafc',
      pantsColor: '#334155',
      pattern: 'knit',
      shoeStyle: 'loafers',
      shoeColor: '#451a03',
      accessories: ['glasses', 'lanyard'],
      heightScale: 0.97,
    },
  },
  {
    id: 'architect',
    name: 'Liam Patel',
    role: 'Product Architect (Tech Lead)',
    shortRole: 'Architect',
    department: 'Builders',
    deskLabel: 'P2-B',
    isBuilder: true,
    ...podSeat(0, 1, 1, 1),
    seatedAtHome: true,
    phase: 1,
    dependsOn: ['research'],
    primaryOutputPath: 'docs/architecture-blueprint.json',
    accentColor: '#6366f1',
    personalityBio: 'Calm systems thinker who translates CEO vision into clean modular blueprints and coordinates every builder on the floor.',
    defaultSystemPrompt: 'Produce a structured JSON engineering blueprint containing appName, tagline, folderStructure, components, routes, apiEndpoints, and taskAssignments.',
    skills: ['System Design', 'Tech Leadership', 'APIs', 'Scalability'],
    appearance: {
      skinTone: '#c68652',
      hairStyle: 'fade',
      hairColor: '#18181b',
      outfitType: 'blazer',
      outfitColor: '#1e3a5f',
      accentColor: '#f8fafc',
      pantsColor: '#1e293b',
      pattern: 'solid',
      shoeStyle: 'formal',
      shoeColor: '#4a2e1a',
      accessories: ['glasses', 'watch'],
      heightScale: 1.02,
    },
  },
  {
    id: 'designer',
    name: 'Sofia Morales',
    role: 'UI/UX & Graphic Designer',
    shortRole: 'Designer',
    department: 'Builders',
    deskLabel: 'P2-C',
    isBuilder: true,
    ...podSeat(0, 1, 0, -1),
    seatedAtHome: true,
    phase: 2,
    dependsOn: ['architect'],
    primaryOutputPath: 'src/styles/design-tokens.css',
    accentColor: '#ec4899',
    personalityBio: 'Visual perfectionist obsessed with typography rhythm, sunlit palettes, micro-interactions, and crisp SVG iconography.',
    defaultSystemPrompt: 'Generate a cohesive CSS design token system (:root variables for palette, typography, spacing, radii, shadows, dark/light surfaces) plus visual wireframe notes.',
    skills: ['Design Systems', 'Figma', 'Typography', 'SVG Art'],
    appearance: {
      skinTone: '#d99b72',
      hairStyle: 'ponytail',
      hairColor: '#3b1f1a',
      outfitType: 'sweater',
      outfitColor: '#6d4c6b',
      accentColor: '#fdf2f8',
      pantsColor: '#1f2937',
      pattern: 'stripe',
      shoeStyle: 'boots',
      shoeColor: '#5c3a21',
      accessories: ['headphones'],
      heightScale: 0.98,
    },
  },
  {
    id: 'frontend',
    name: 'Ethan Brooks',
    role: 'Frontend Engineer',
    shortRole: 'Frontend',
    department: 'Builders',
    deskLabel: 'P2-D',
    isBuilder: true,
    ...podSeat(0, 1, 1, -1),
    seatedAtHome: true,
    phase: 3,
    dependsOn: ['architect', 'designer', 'copywriter'],
    primaryOutputPath: 'src/App.tsx',
    accentColor: '#14b8a6',
    personalityBio: 'Pixel-sharp React craftsperson who turns design tokens and copy into buttery responsive interfaces with smooth states.',
    defaultSystemPrompt: 'Write clean, accessible React + Tailwind CSS UI code implementing the homepage sections, interactive controls, and responsive grid layout.',
    skills: ['React', 'TypeScript', 'Tailwind CSS', 'Motion'],
    appearance: {
      skinTone: '#f0cbb1',
      hairStyle: 'parted',
      hairColor: '#5a3a22',
      outfitType: 'hoodie',
      outfitColor: '#2b5f66',
      accentColor: '#ccfbf1',
      pantsColor: '#1f2937',
      pattern: 'trim',
      shoeStyle: 'sneakers',
      shoeColor: '#e5e7eb',
      accessories: ['headphones', 'lanyard'],
      heightScale: 1.0,
    },
  },

  // ---- POD (Row 0, Col 2) — Platform, Data, Copy & QA ----
  {
    id: 'backend',
    name: 'Kenji Tanaka',
    role: 'Backend Engineer',
    shortRole: 'Backend',
    department: 'Builders',
    deskLabel: 'P3-A',
    isBuilder: true,
    ...podSeat(0, 2, 0, 1),
    seatedAtHome: true,
    phase: 3,
    dependsOn: ['architect', 'database'],
    primaryOutputPath: 'api/routes.ts',
    accentColor: '#f59e0b',
    personalityBio: 'Pragmatic server engineer focused on clean REST API contracts, robust validation, auth flows, and low-latency endpoints.',
    defaultSystemPrompt: 'Write TypeScript REST API route handlers with input validation, error handling, auth middleware stub, and clean response envelopes.',
    skills: ['Node.js', 'REST APIs', 'Auth', 'Validation'],
    appearance: {
      skinTone: '#efd0b1',
      hairStyle: 'parted',
      hairColor: '#141110',
      outfitType: 'collared',
      outfitColor: '#374151',
      accentColor: '#bae6fd',
      pantsColor: '#1e293b',
      pattern: 'solid',
      shoeStyle: 'loafers',
      shoeColor: '#111827',
      accessories: ['glasses'],
      heightScale: 0.99,
    },
  },
  {
    id: 'database',
    name: 'Amara Okafor',
    role: 'Database & Data Architect',
    shortRole: 'Database',
    department: 'Builders',
    deskLabel: 'P3-B',
    isBuilder: true,
    ...podSeat(0, 2, 1, 1),
    seatedAtHome: true,
    phase: 2,
    dependsOn: ['architect'],
    primaryOutputPath: 'db/schema.sql',
    accentColor: '#8b5cf6',
    personalityBio: 'Precision data modeler who crafts normalized schemas, indexes, relationships, and realistic seed datasets.',
    defaultSystemPrompt: 'Design a clean SQL/PostgreSQL schema with primary/foreign keys, indexes, timestamps, and sample INSERT seed statements matching the project domain.',
    skills: ['PostgreSQL', 'Prisma', 'Modeling', 'Migrations'],
    appearance: {
      skinTone: '#8d5524',
      hairStyle: 'curly',
      hairColor: '#120d0a',
      outfitType: 'sweater',
      outfitColor: '#6b2737',
      accentColor: '#f8fafc',
      pantsColor: '#334155',
      pattern: 'solid',
      shoeStyle: 'boots',
      shoeColor: '#3f2e21',
      accessories: ['lanyard', 'watch'],
      heightScale: 1.0,
    },
  },
  {
    id: 'copywriter',
    name: 'Chloe Bennett',
    role: 'Copywriter & SEO Specialist',
    shortRole: 'Copy/SEO',
    department: 'Builders',
    deskLabel: 'P3-C',
    isBuilder: true,
    ...podSeat(0, 2, 0, -1),
    seatedAtHome: true,
    phase: 2,
    dependsOn: ['research', 'architect'],
    primaryOutputPath: 'docs/copy-seo.md',
    accentColor: '#f97316',
    personalityBio: 'Sharp storyteller who turns dry features into punchy headlines, high-converting CTAs, microcopy, and SEO meta tags.',
    defaultSystemPrompt: 'Write persuasive hero headlines, subheadlines, feature copy, testimonials, CTA microcopy, FAQ items, and SEO title/description/OpenGraph meta tags.',
    skills: ['UX Writing', 'SEO', 'Messaging', 'Brand Voice'],
    appearance: {
      skinTone: '#f5d7c4',
      hairStyle: 'bun',
      hairColor: '#4d2f1d',
      outfitType: 'blazer',
      outfitColor: '#9a4f38',
      accentColor: '#fff7ed',
      pantsColor: '#1f2937',
      pattern: 'solid',
      shoeStyle: 'sneakers',
      shoeColor: '#f3f4f6',
      accessories: ['glasses'],
      heightScale: 0.96,
    },
  },
  {
    id: 'qa',
    name: 'Noah Alvarez',
    role: 'QA & Automated Tester',
    shortRole: 'QA Test',
    department: 'Builders',
    deskLabel: 'P3-D',
    isBuilder: true,
    ...podSeat(0, 2, 1, -1),
    seatedAtHome: true,
    phase: 4,
    dependsOn: ['frontend', 'backend'],
    primaryOutputPath: 'tests/app.test.ts',
    accentColor: '#22c55e',
    personalityBio: 'Detail-hunting quality champion who catches broken edge cases, mobile overflows, and regressions before launch.',
    defaultSystemPrompt: 'Generate an automated test suite with unit, accessibility, and responsive edge-case assertions plus a concise pass/fail summary report.',
    skills: ['Playwright', 'Vitest', 'Edge Cases', 'A11y QA'],
    appearance: {
      skinTone: '#c98e68',
      hairStyle: 'curly',
      hairColor: '#1c1917',
      outfitType: 'collared',
      outfitColor: '#3f5a4a',
      accentColor: '#cbd5e1',
      pantsColor: '#8b7355',
      pattern: 'solid',
      shoeStyle: 'boots',
      shoeColor: '#785233',
      accessories: ['lanyard', 'headphones'],
      heightScale: 1.01,
    },
  },

  // ---- POD (Row 1, Col 1 & Col 2) — Security & DevOps ----
  {
    id: 'security',
    name: 'Zara Hussain',
    role: 'Security & Performance Auditor',
    shortRole: 'Security',
    department: 'Builders',
    deskLabel: 'P6-A',
    isBuilder: true,
    ...podSeat(1, 1, 1, 1),
    seatedAtHome: true,
    phase: 4,
    dependsOn: ['frontend', 'backend', 'database'],
    primaryOutputPath: 'docs/security-audit.md',
    accentColor: '#ef4444',
    personalityBio: 'Relentless auditor focused on OWASP hardening, input sanitization, ARIA accessibility, and Core Web Vitals speed.',
    defaultSystemPrompt: 'Audit the architecture for XSS/CSRF/injection risks, input sanitization, accessibility contrast/keyboard nav, and bundle performance optimizations with a numeric score out of 100.',
    skills: ['OWASP', 'CSP', 'Web Vitals', 'A11y Audit'],
    appearance: {
      skinTone: '#cfa07b',
      hairStyle: 'ponytail',
      hairColor: '#0f172a',
      outfitType: 'blazer',
      outfitColor: '#7f1d1d',
      accentColor: '#f8fafc',
      pantsColor: '#111827',
      pattern: 'solid',
      shoeStyle: 'boots',
      shoeColor: '#1c1917',
      accessories: ['glasses', 'badge'],
      heightScale: 0.99,
    },
  },
  {
    id: 'devops',
    name: 'Marcus Reid',
    role: 'DevOps & Deployment Engineer',
    shortRole: 'DevOps',
    department: 'Builders',
    deskLabel: 'P7-A',
    isBuilder: true,
    ...podSeat(1, 2, 0, 1),
    seatedAtHome: true,
    phase: 5,
    dependsOn: ['qa', 'security'],
    primaryOutputPath: 'index.html',
    accentColor: '#06b6d4',
    personalityBio: 'Reliability wizard who packages every team artifact into a runnable web app bundle ready for live preview and download.',
    defaultSystemPrompt: 'Assemble a clean, self-contained, responsive HTML5/CSS/JS previewable web app incorporating the design tokens, copy, and interactive UI features. Return ONLY complete valid HTML starting with <!DOCTYPE html>.',
    skills: ['CI/CD', 'Bundling', 'Docker', 'Vercel'],
    appearance: {
      skinTone: '#7a4b2a',
      hairStyle: 'fade',
      hairColor: '#09090b',
      outfitType: 'blazer',
      outfitColor: '#27272a',
      accentColor: '#94a3b8',
      pantsColor: '#1e293b',
      pattern: 'solid',
      shoeStyle: 'boots',
      shoeColor: '#6e472b',
      accessories: ['watch', 'lanyard'],
      heightScale: 1.03,
    },
  },

  // ---- EXECUTIVE, HR, MANAGER, RECEPTION & DOORMAN ----
  {
    id: 'boss',
    name: 'Vasu Rachhadiya',
    role: 'Founder & Chief Executive Officer',
    shortRole: 'CEO / Boss',
    department: 'Operations',
    deskLabel: 'CEO',
    isBuilder: false,
    homePosition: [-22.2, 0, -14.2],
    homeRotationY: 0, // faces South overlooking the entire sunlit office
    deskPosition: [-22.2, 0, -13.0],
    chairPosition: [-22.2, 0, -14.2],
    monitorPosition: [-22.2, 1.19, -12.76],
    monitorNormal: [0, 0, -1],
    seatedAtHome: true,
    accentColor: '#0ea5e9',
    personalityBio: 'Founder & CEO directing the autonomous AI software studio from the corner glass executive suite.',
    defaultSystemPrompt: 'Lead product vision, approve deliverables, and issue strategic build commands across the floor.',
    skills: ['Leadership', 'Product Vision', 'Strategy', 'AI Systems'],
    appearance: {
      skinTone: '#d8a27e',
      hairStyle: 'executive',
      hairColor: '#171210',
      outfitType: 'blazer',
      outfitColor: '#1e293b',
      accentColor: '#f8fafc',
      pantsColor: '#0f172a',
      pattern: 'solid',
      shoeStyle: 'formal',
      shoeColor: '#3f2716',
      accessories: ['watch'],
      heightScale: 1.06,
    },
  },
  {
    id: 'hr',
    name: 'Elena Novak',
    role: 'HR & People Operations Lead',
    shortRole: 'HR Lead',
    department: 'Operations',
    deskLabel: 'HR CABIN',
    isBuilder: false,
    homePosition: [7.85, 0, -15.6],
    homeRotationY: 0,
    deskPosition: [7.85, 0, -14.7],
    chairPosition: [7.85, 0, -15.6],
    monitorPosition: [7.85, 1.175, -14.48],
    monitorNormal: [0, 0, -1],
    seatedAtHome: true,
    accentColor: '#a855f7',
    personalityBio: 'Dedicated HR Lead inside her private glass cabin managing employee wellness, leave tracking, onboarding, and team prompt standards.',
    defaultSystemPrompt: 'Support employee wellbeing, track On Leave coverage, and maintain coding culture standards.',
    skills: ['People Ops', 'Leave Tracking', 'Culture', 'Hiring'],
    appearance: {
      skinTone: '#f4d5c1',
      hairStyle: 'bun',
      hairColor: '#451a03',
      outfitType: 'blazer',
      outfitColor: '#6b21a8',
      accentColor: '#f3e8ff',
      pantsColor: '#1e293b',
      pattern: 'solid',
      shoeStyle: 'formal',
      shoeColor: '#1f2937',
      accessories: ['glasses', 'badge'],
      heightScale: 0.98,
    },
  },
  {
    id: 'manager',
    name: 'Rohan Mehta',
    role: 'Engineering & Project Manager',
    shortRole: 'Manager',
    department: 'Operations',
    deskLabel: 'PM CABIN',
    isBuilder: false,
    homePosition: [15.05, 0, -15.6],
    homeRotationY: 0,
    deskPosition: [15.05, 0, -14.7],
    chairPosition: [15.05, 0, -15.6],
    monitorPosition: [15.05, 1.175, -14.48],
    monitorNormal: [0, 0, -1],
    seatedAtHome: true,
    accentColor: '#0284c7',
    personalityBio: 'Focused Project Manager in his own adjacent glass cabin overseeing sprint velocity, handoff milestones, and client deadlines.',
    defaultSystemPrompt: 'Track sprint execution, unblock dependencies across pods, and ensure timely quality delivery.',
    skills: ['Sprint Velocity', 'Delivery', 'Agile Ops', 'Risk Mgmt'],
    appearance: {
      skinTone: '#cf9672',
      hairStyle: 'parted',
      hairColor: '#18181b',
      outfitType: 'blazer',
      outfitColor: '#0f4c81',
      accentColor: '#e0f2fe',
      pantsColor: '#1e293b',
      pattern: 'solid',
      shoeStyle: 'formal',
      shoeColor: '#3b2416',
      accessories: ['glasses', 'watch'],
      heightScale: 1.03,
    },
  },
  {
    id: 'receptionist',
    name: 'Aanya Sharma',
    role: 'Front Desk Receptionist',
    shortRole: 'Reception',
    department: 'Operations',
    deskLabel: 'LOBBY',
    isBuilder: false,
    homePosition: [0.0, 0, 12.2],
    homeRotationY: 0,
    deskPosition: [0.0, 0, 12.2],
    chairPosition: [0.0, 0, 12.2],
    monitorPosition: [0.55, 1.57, 13.68],
    monitorNormal: [0, 0, -1],
    seatedAtHome: true,
    accentColor: '#f43f5e',
    personalityBio: 'Warm, ultra-organized front-desk host managing client project tickets, intercom announcements, and smooth CEO briefings.',
    defaultSystemPrompt: 'Triage incoming client website requests, log intercom updates, and route briefs straight to the Product Architect.',
    skills: ['Client Intake', 'Scheduling', 'Intercom', 'Hospitality'],
    appearance: {
      skinTone: '#c98e62',
      hairStyle: 'ponytail',
      hairColor: '#18181b',
      outfitType: 'reception',
      outfitColor: '#be123c',
      accentColor: '#ffe4e6',
      pantsColor: '#1e293b',
      pattern: 'trim',
      shoeStyle: 'loafers',
      shoeColor: '#18181b',
      accessories: ['badge', 'lanyard'],
      heightScale: 0.97,
    },
  },
  {
    id: 'doorman',
    name: 'Victor Kowalski',
    role: 'Main Entrance Doorman',
    shortRole: 'Doorman',
    department: 'Operations',
    deskLabel: 'DOOR',
    isBuilder: false,
    homePosition: [-3.65, 0, 17.0],
    homeRotationY: 0.35,
    seatedAtHome: false,
    accentColor: '#10b981',
    personalityBio: 'Friendly concierge and security guardian welcoming every visitor, monitoring API connectivity, and operating the glass main doors.',
    defaultSystemPrompt: 'Maintain entrance access, announce arriving client briefs, and monitor live office system status.',
    skills: ['Access Control', 'Guest Welcome', 'API Status', 'Safety'],
    appearance: {
      skinTone: '#d29c78',
      hairStyle: 'parted',
      hairColor: '#231812',
      outfitType: 'doorman',
      outfitColor: '#1e3a8a',
      accentColor: '#fbbf24',
      pantsColor: '#172554',
      pattern: 'trim',
      shoeStyle: 'formal',
      shoeColor: '#0b0f17',
      accessories: ['cap', 'badge'],
      heightScale: 1.06,
    },
  },
];

const EXTRA_STAFF_PROFILES: Array<{
  name: string;
  role: string;
  onLeave?: boolean;
  leaveNote?: string;
  look: ExtraDeskSlot['look'];
}> = [
  { name: 'Priya Nair', role: 'Senior React Engineer', look: { skin: '#c98e68', hair: '#18181b', hairStyle: 'bun', top: '#0f766e', innerShirt: '#f8fafc', pants: '#1f2937', shoes: '#111827', shoeStyle: 'loafer', glasses: true } },
  { name: 'Daniel Kim', role: 'Full-Stack Engineer', look: { skin: '#efd0b1', hair: '#141110', hairStyle: 'sidepart', top: '#1e3a5f', innerShirt: '#e0f2fe', pants: '#334155', shoes: '#5c3a21', shoeStyle: 'oxford' } },
  { name: 'Ananya Verma', role: 'UI Systems Designer', look: { skin: '#d8a27e', hair: '#2d1c13', hairStyle: 'bob', top: '#6d4c6b', innerShirt: '#f5f0e8', pants: '#1e293b', shoes: '#e5e7eb', shoeStyle: 'sneaker' } },
  { name: 'Lucas Silva', role: 'Cloud SRE Engineer', look: { skin: '#c68652', hair: '#191412', hairStyle: 'fade', top: '#374151', innerShirt: '#bae6fd', pants: '#1f2937', shoes: '#6e472b', shoeStyle: 'boot' } },
  { name: 'Hannah Lee', role: 'Product Analyst', look: { skin: '#f0cbb1', hair: '#3b2416', hairStyle: 'waves', top: '#9a4f38', innerShirt: '#f8fafc', pants: '#334155', shoes: '#f3f4f6', shoeStyle: 'sneaker', glasses: true } },
  { name: 'Omar Farooq', role: 'API Platform Dev', look: { skin: '#b97a52', hair: '#141110', hairStyle: 'crop', top: '#2b5f66', innerShirt: '#cbd5e1', pants: '#1e293b', shoes: '#111827', shoeStyle: 'loafer' } },
  { name: 'Claire Dubois', role: 'UX Researcher', look: { skin: '#f4d5c1', hair: '#5a3a22', hairStyle: 'ponytail', top: '#6b2737', innerShirt: '#f8fafc', pants: '#475569', shoes: '#452b18', shoeStyle: 'loafer' } },
  { name: 'Arjun Joshi', role: 'Mobile Engineer', look: { skin: '#cfa07b', hair: '#18181b', hairStyle: 'curly', top: '#3f5a4a', innerShirt: '#f1f5f9', pants: '#1f2937', shoes: '#785233', shoeStyle: 'boot', glasses: true } },
  { name: 'Mei Lin', role: 'Data Engineer', look: { skin: '#f1c7a5', hair: '#231812', hairStyle: 'bob', top: '#1e40af', innerShirt: '#f8fafc', pants: '#334155', shoes: '#e5e7eb', shoeStyle: 'sneaker' } },
  { name: 'Samuel Boateng', role: 'QA Automation Dev', look: { skin: '#7a4b2a', hair: '#120d0a', hairStyle: 'fade', top: '#27272a', innerShirt: '#94a3b8', pants: '#1e293b', shoes: '#111827', shoeStyle: 'sneaker' } },
  { name: 'Nadia Petrova', role: 'Technical Writer', look: { skin: '#efc5a8', hair: '#4d2f1d', hairStyle: 'bun', top: '#4338ca', innerShirt: '#f8fafc', pants: '#1f2937', shoes: '#4a2e1a', shoeStyle: 'oxford' } },
  { name: 'Kabir Shah', role: 'AI Prompt Engineer', look: { skin: '#c98e62', hair: '#141110', hairStyle: 'sidepart', top: '#0e7490', innerShirt: '#e0f2fe', pants: '#334155', shoes: '#e5e7eb', shoeStyle: 'sneaker', glasses: true } },
  { name: 'Grace Miller', role: 'Accessibility Specialist', look: { skin: '#f5d7c4', hair: '#7c4d32', hairStyle: 'waves', top: '#475569', innerShirt: '#f8fafc', pants: '#1e293b', shoes: '#5c3a21', shoeStyle: 'loafer' } },
  { name: 'Mateo Ruiz', role: 'Performance Engineer', look: { skin: '#d99b72', hair: '#1d1a18', hairStyle: 'crop', top: '#155e75', innerShirt: '#cbd5e1', pants: '#3f4756', shoes: '#1e3a5f', shoeStyle: 'sneaker' } },
  { name: 'Tessa Wong', role: 'Design Engineer', look: { skin: '#efd0b1', hair: '#231812', hairStyle: 'ponytail', top: '#831843', innerShirt: '#fdf2f8', pants: '#1f2937', shoes: '#f3f4f6', shoeStyle: 'sneaker' } },
  { name: 'Ryan Cooper', role: 'Release Coordinator', look: { skin: '#e8bc9c', hair: '#5a3a22', hairStyle: 'sidepart', top: '#3f5a4a', innerShirt: '#f8fafc', pants: '#334155', shoes: '#452b18', shoeStyle: 'boot' } },
  { name: 'Kavya Iyer', role: 'Security Analyst', look: { skin: '#b97a52', hair: '#18181b', hairStyle: 'bun', top: '#1f2937', innerShirt: '#f8fafc', pants: '#334155', shoes: '#111827', shoeStyle: 'oxford', glasses: true } },
  { name: 'Ben Carter', role: 'Support Engineer', look: { skin: '#e5b899', hair: '#3d2817', hairStyle: 'crop', top: '#334155', innerShirt: '#bae6fd', pants: '#1e293b', shoes: '#6e472b', shoeStyle: 'boot' } },
  { name: 'Sora Sato', role: 'Motion Designer', look: { skin: '#f1c7a5', hair: '#1a1412', hairStyle: 'bob', top: '#6d28d9', innerShirt: '#f8fafc', pants: '#1f2937', shoes: '#e5e7eb', shoeStyle: 'sneaker' } },
  // 3 Employees cleanly marked On Leave so zero chairs look randomly abandoned
  { name: 'Aarav Kulkarni', role: 'ML Systems Engineer', onLeave: true, leaveNote: 'Annual Leave • Returns Monday', look: { skin: '#c98e62', hair: '#18181b', hairStyle: 'fade', top: '#334155', pants: '#1e293b', shoes: '#111827', shoeStyle: 'sneaker' } },
  { name: 'Olivia Grant', role: 'Brand Strategist', onLeave: true, leaveNote: 'Medical Leave • Back Dec 29', look: { skin: '#f0cbb1', hair: '#4d2f1d', hairStyle: 'ponytail', top: '#6b2737', pants: '#1f2937', shoes: '#5c3a21', shoeStyle: 'loafer' } },
  { name: 'Devon Brooks', role: 'Database SRE', onLeave: true, leaveNote: 'Conference Travel • Back Dec 28', look: { skin: '#8d5524', hair: '#141110', hairStyle: 'crop', top: '#1e3a5f', pants: '#334155', shoes: '#4a2e1a', shoeStyle: 'boot' } },
];

const OCCUPIED_KEYS = new Set(
  EMPLOYEES.filter((e) => e.isBuilder).map((e) => `${e.deskPosition?.[0].toFixed(2)}_${e.deskPosition?.[2].toFixed(2)}`)
);

/** All remaining 22 pod desks filled with 19 active seated team members + 3 clearly marked On Leave desks! */
export const EXTRA_DESK_SLOTS: ExtraDeskSlot[] = (() => {
  const slots: ExtraDeskSlot[] = [];
  let idx = 0;
  ([0, 1] as const).forEach((row) => {
    ([0, 1, 2, 3] as const).forEach((col) => {
      ([0, 1] as const).forEach((slotX) => {
        ([1, -1] as const).forEach((facingSignZ) => {
          const seat = podSeat(row, col, slotX, facingSignZ);
          const key = `${seat.deskPosition[0].toFixed(2)}_${seat.deskPosition[2].toFixed(2)}`;
          if (!OCCUPIED_KEYS.has(key)) {
            const profile = EXTRA_STAFF_PROFILES[idx % EXTRA_STAFF_PROFILES.length];
            idx += 1;
            slots.push({
              id: `extra-r${row}c${col}s${slotX}f${facingSignZ > 0 ? 'n' : 's'}`,
              deskPosition: seat.deskPosition,
              chairPosition: seat.chairPosition,
              homeRotationY: seat.homeRotationY,
              monitorPosition: seat.monitorPosition,
              facingSignZ,
              memberName: profile.name,
              memberRole: profile.role,
              onLeave: Boolean(profile.onLeave),
              leaveNote: profile.leaveNote,
              look: profile.look,
            });
          }
        });
      });
    });
  });
  return slots;
})();

export const ON_LEAVE_EMPLOYEES = EXTRA_DESK_SLOTS.filter((s) => s.onLeave);

export const EMPLOYEE_MAP = Object.fromEntries(
  EMPLOYEES.map((e) => [e.id, e])
) as Record<EmployeeStaticProfile['id'], EmployeeStaticProfile>;

export const BUILDER_EMPLOYEES = EMPLOYEES.filter((e) => e.isBuilder);
