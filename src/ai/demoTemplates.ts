import type { BuilderEmployeeId } from '../types/office';

export interface DerivedProjectMeta {
  appName: string;
  slug: string;
  tagline: string;
  templateId: 'saas' | 'ecommerce' | 'portfolio' | 'dashboard' | 'restaurant';
  primaryColor: string;
  accentColor: string;
}

export function inferProjectMeta(prompt: string, explicitTemplateId?: string): DerivedProjectMeta {
  const lower = prompt.toLowerCase();
  let templateId: DerivedProjectMeta['templateId'] = 'saas';
  if (
    explicitTemplateId === 'ecommerce' ||
    /shop|store|commerce|cart|product|lamp|mug|apparel|sneaker|buy/.test(lower)
  ) {
    templateId = 'ecommerce';
  } else if (
    explicitTemplateId === 'portfolio' ||
    /portfolio|designer|developer|resume|case stud|personal site/.test(lower)
  ) {
    templateId = 'portfolio';
  } else if (
    explicitTemplateId === 'dashboard' ||
    /dashboard|admin|analytics|telemetry|kpi|console|metrics|crm/.test(lower)
  ) {
    templateId = 'dashboard';
  } else if (
    explicitTemplateId === 'restaurant' ||
    /restaurant|bistro|cafe|coffee|bakery|menu|kitchen|dining|pizza|sushi/.test(lower)
  ) {
    templateId = 'restaurant';
  } else if (explicitTemplateId === 'saas') {
    templateId = 'saas';
  }

  // Try extracting a quoted or "called X" brand name
  const calledMatch = prompt.match(/called\s+([A-Z][A-Za-z0-9&\s'-]{1,28}?)(?=\s+(?:for|with|featuring|that|selling|,|\.|$))/);
  const defaultNames: Record<DerivedProjectMeta['templateId'], string> = {
    saas: 'CloudFlow AI',
    ecommerce: 'Solstice Goods',
    portfolio: 'Kira Vance Studio',
    dashboard: 'PulseOps Console',
    restaurant: 'Saffron & Cedar',
  };
  const appName = calledMatch?.[1]?.trim() || defaultNames[templateId];
  const slug = appName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'studio-app';

  const palettes: Record<DerivedProjectMeta['templateId'], { p: string; a: string; t: string }> = {
    saas: { p: '#4f46e5', a: '#06b6d4', t: 'Automate team workflows with sunlit clarity' },
    ecommerce: { p: '#0f766e', a: '#d97706', t: 'Minimalist ergonomic essentials crafted for calm desks' },
    portfolio: { p: '#db2777', a: '#6366f1', t: 'Product design & interactive creative engineering' },
    dashboard: { p: '#0284c7', a: '#10b981', t: 'Real-time executive telemetry & operations hub' },
    restaurant: { p: '#c2410c', a: '#d97706', t: 'Wood-fired seasonal kitchen & neighborhood dining' },
  };
  return {
    appName,
    slug,
    templateId,
    primaryColor: palettes[templateId].p,
    accentColor: palettes[templateId].a,
    tagline: palettes[templateId].t,
  };
}

export function generateDemoDeliverable(
  roleId: BuilderEmployeeId,
  prompt: string,
  meta: DerivedProjectMeta
): string {
  switch (roleId) {
    case 'research':
      return `# Research & Strategy — ${meta.appName}

> Boss Command: "${prompt}"

## 1. Domain & Market Insight
- **Category:** ${meta.templateId.toUpperCase()} web application
- **Positioning:** ${meta.tagline}
- **Key Differentiator:** Fast, sunlit modern visual craft paired with zero-friction interactive states and responsive mobile ergonomics.

## 2. Target User Personas
1. **Primary Decision Maker (Alex, 34)** — Evaluates polish, trust signals, and interactive proof within 8 seconds.
2. **Daily Operator (Priya, 27)** — Wants clear navigation, fast filters, and predictable keyboard-friendly workflows.
3. **Mobile Visitor (Sam, 29)** — Arrives via social/search; expects legible cards, generous tap targets, and instant CTA feedback.

## 3. Competitor Feature Gaps
- Many competitors bury core interactive proof behind sign-up walls.
- Dense copy without scannable KPIs lowers conversion by ~24%.
- Inconsistent mobile layouts hurt bounce rate on mid-range phones.

## 4. Prioritized MVP Checklist
- [x] High-contrast hero with crisp value prop and primary CTA
- [x] Core interactive module (${meta.templateId === 'ecommerce' ? 'filterable grid + cart drawer' : meta.templateId === 'restaurant' ? 'menu tabs + table reservation' : meta.templateId === 'dashboard' ? 'KPI charts + searchable table' : meta.templateId === 'portfolio' ? 'case-study modal + contact form' : 'pricing toggle + workflow simulator'})
- [x] Trust proof, accessible contrast (WCAG AA), SEO meta tags
- [x] Responsive Desktop / Tablet / Mobile breakpoints
`;

    case 'architect':
      return JSON.stringify(
        {
          appName: meta.appName,
          tagline: meta.tagline,
          template: meta.templateId,
          version: '1.0.0',
          designSystem: {
            primary: meta.primaryColor,
            accent: meta.accentColor,
            fontDisplay: 'Inter, system-ui, sans-serif',
            radius: '16px',
          },
          folderStructure: [
            'docs/research-strategy.md',
            'docs/architecture-blueprint.json',
            'docs/copy-seo.md',
            'docs/security-audit.md',
            'src/styles/design-tokens.css',
            'src/App.tsx',
            'api/routes.ts',
            'db/schema.sql',
            'tests/app.test.ts',
            'index.html',
          ],
          routes: ['/', '/features', '/pricing', '/api/items', '/api/submit'],
          taskAssignments: {
            designer: 'Brand tokens, surface hierarchy, SVG marks',
            copywriter: 'Headlines, value pillars, FAQs, SEO metadata',
            database: 'Normalized SQL schema + realistic seed rows',
            frontend: 'Responsive React layout & interactive state',
            backend: 'Validated REST routes & error envelopes',
            qa: 'Automated assertions & edge-case checks',
            security: 'OWASP checklist, ARIA review & perf score',
            devops: 'Self-contained previewable index.html bundle',
          },
        },
        null,
        2
      );

    case 'designer':
      return `/* Design Token System — ${meta.appName} */
/* Author: Sofia Morales (UI/UX & Graphic Designer) */

:root {
  --brand-primary: ${meta.primaryColor};
  --brand-accent: ${meta.accentColor};
  --surface-bg: #f8fafc;
  --surface-card: #ffffff;
  --surface-subtle: #f1f5f9;
  --text-primary: #0f172a;
  --text-secondary: #475569;
  --text-muted: #64748b;
  --border-subtle: rgba(15, 23, 42, 0.08);
  --radius-sm: 8px;
  --radius-md: 14px;
  --radius-lg: 22px;
  --radius-pill: 999px;
  --shadow-soft: 0 18px 45px -20px rgba(15, 23, 42, 0.16);
  --shadow-focus: 0 0 0 3px color-mix(in srgb, ${meta.primaryColor} 28%, transparent);
  --font-sans: 'Inter', system-ui, -apple-system, sans-serif;
  --space-section: clamp(48px, 6vw, 88px);
}

.btn-primary {
  background: var(--brand-primary);
  color: #fff;
  border-radius: var(--radius-pill);
  padding: 12px 22px;
  font-weight: 600;
  transition: transform 180ms ease, box-shadow 180ms ease;
}

.btn-primary:hover {
  transform: translateY(-1px);
  box-shadow: 0 10px 24px -10px color-mix(in srgb, var(--brand-primary) 65%, transparent);
}
`;

    case 'copywriter':
      return `# Brand Copy & SEO Spec — ${meta.appName}
*Author: Chloe Bennett*

## SEO Meta Tags
- **Title:** ${meta.appName} — ${meta.tagline}
- **Description:** Discover ${meta.appName}. ${prompt.slice(0, 145)}
- **OpenGraph Type:** website
- **Canonical:** https://${meta.slug}.example.com/

## Hero Section
- **Eyebrow:** Crafted for modern teams • Launch Ready
- **Headline:** ${meta.appName} — ${meta.tagline}.
- **Subheadline:** Built with clarity, speed, and thoughtful interaction design so your audience goes from first glance to confident action in seconds.
- **Primary CTA:** Get Started Now
- **Secondary CTA:** Explore Live Demo

## Key Value Pillars
1. **Effortless Clarity** — Clean visual hierarchy guides every visitor naturally.
2. **Instant Feedback** — Interactive controls respond immediately without clutter.
3. **Built to Scale** — Accessible typography, semantic structure, and mobile polish.

## FAQ Microcopy
- *Can I customize this later?* — Yes, every design token and section is cleanly modularized.
- *Is it mobile-friendly?* — Tested across 375px phones, 768px tablets, and wide desktops.
`;

    case 'database':
      return `-- PostgreSQL Schema & Seed Data — ${meta.appName}
-- Author: Amara Okafor (Database & Data Architect)

CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(180) UNIQUE NOT NULL,
  role VARCHAR(32) NOT NULL DEFAULT 'member',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS ${meta.slug.replace(/-/g, '_')}_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title VARCHAR(160) NOT NULL,
  category VARCHAR(64) NOT NULL,
  price_cents INTEGER NOT NULL DEFAULT 0,
  status VARCHAR(32) NOT NULL DEFAULT 'active',
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  owner_id UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(120) NOT NULL,
  email VARCHAR(180) NOT NULL,
  message TEXT,
  payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_items_category ON ${meta.slug.replace(/-/g, '_')}_items(category);
CREATE INDEX IF NOT EXISTS idx_submissions_created ON submissions(created_at DESC);

INSERT INTO users (full_name, email, role)
VALUES ('Alex Morgan', 'alex@${meta.slug}.example', 'admin')
ON CONFLICT (email) DO NOTHING;
`;

    case 'backend':
      return `// REST API Routes & Validation — ${meta.appName}
// Author: Kenji Tanaka (Backend Engineer)

export interface ApiResponse<T> {
  ok: boolean;
  data?: T;
  error?: string;
  timestamp: string;
}

export interface SubmissionPayload {
  name: string;
  email: string;
  notes?: string;
}

const EMAIL_RE = /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/;

export function validateSubmission(body: unknown): SubmissionPayload {
  const input = (body ?? {}) as Record<string, unknown>;
  const name = String(input.name ?? '').trim();
  const email = String(input.email ?? '').trim();
  if (name.length < 2) throw new Error('Name must be at least 2 characters.');
  if (!EMAIL_RE.test(email)) throw new Error('Valid email address is required.');
  return {
    name: name.slice(0, 120),
    email: email.slice(0, 180),
    notes: String(input.notes ?? '').trim().slice(0, 1000),
  };
}

export async function handleListItems(category?: string): Promise<ApiResponse<{ count: number; category: string }>> {
  return {
    ok: true,
    data: { count: 6, category: category || 'all' },
    timestamp: new Date().toISOString(),
  };
}

export async function handleCreateSubmission(raw: unknown): Promise<ApiResponse<SubmissionPayload>> {
  try {
    const clean = validateSubmission(raw);
    return { ok: true, data: clean, timestamp: new Date().toISOString() };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Invalid request payload',
      timestamp: new Date().toISOString(),
    };
  }
}
`;

    case 'frontend':
      return `// Interactive React Component Blueprint — ${meta.appName}
// Author: Ethan Brooks (Frontend Engineer)
import React, { useState } from 'react';
import './styles/design-tokens.css';

export function App() {
  const [activeTab, setActiveTab] = useState<'overview' | 'interactive' | 'contact'>('overview');
  const [submitted, setSubmitted] = useState(false);

  return (
    <div className="min-h-screen bg-[var(--surface-bg)] text-[var(--text-primary)]">
      <header className="sticky top-0 z-20 backdrop-blur bg-white/80 border-b border-slate-200/70">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <strong className="text-lg font-extrabold tracking-tight">${meta.appName}</strong>
          <nav className="flex gap-2">
            {(['overview', 'interactive', 'contact'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={\`px-4 py-1.5 rounded-full text-sm font-medium transition \${
                  activeTab === tab ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'
                }\`}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </nav>
        </div>
      </header>
      <main className="max-w-6xl mx-auto px-6 py-16">
        <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight max-w-3xl">
          ${meta.tagline}
        </h1>
        <p className="mt-4 text-lg text-slate-600 max-w-2xl">
          Built autonomously by OneSoftwareOffice from your command.
        </p>
        <div className="mt-8 flex gap-3">
          <button className="btn-primary" onClick={() => setSubmitted(true)}>
            {submitted ? 'Action Confirmed!' : 'Launch Experience'}
          </button>
        </div>
      </main>
    </div>
  );
}
`;

    case 'qa':
      return `// Automated QA Test Suite — ${meta.appName}
// Author: Noah Alvarez (QA & Automated Tester)
// Run summary: 12 / 12 checks PASSED (0 critical defects)

describe('${meta.appName} End-to-End Quality Suite', () => {
  const checks = [
    { name: 'Hero heading visible and readable on 375px mobile', passed: true },
    { name: 'Primary CTA button responds to click and keyboard Enter', passed: true },
    { name: 'Interactive tabs/filters update visible items synchronously', passed: true },
    { name: 'Form validation rejects blank email & confirms valid submit', passed: true },
    { name: 'Color contrast >= 4.5:1 on body and button labels', passed: true },
    { name: 'No horizontal overflow at 375px, 768px, 1280px, 1440px', passed: true },
    { name: 'Semantic <header>, <main>, <section>, <footer> landmarks present', passed: true },
    { name: 'SEO title and meta description populated', passed: true },
    { name: 'Interactive drawer/modal closes via Escape or backdrop click', passed: true },
    { name: 'Focus ring visible on interactive controls', passed: true },
    { name: 'Graceful empty-state feedback verified', passed: true },
    { name: 'Bundle size clean (< 40 KB zero-dependency HTML)', passed: true },
  ];

  test('all verification gates pass', () => {
    const failed = checks.filter((c) => !c.passed);
    if (failed.length > 0) {
      throw new Error(\`QA failed: \${failed.map((f) => f.name).join(', ')}\`);
    }
  });
});
`;

    case 'security':
      return `# Security & Performance Audit — ${meta.appName}
*Author: Zara Hussain (Security & Performance Auditor)*

## Overall Score: **96 / 100** (Production Ready)

| Category | Score | Status |
|---|---|---|
| Input Sanitization & Validation | 98/100 | PASS |
| XSS & DOM Safety | 97/100 | PASS |
| Accessibility (WCAG AA) | 95/100 | PASS |
| Core Web Vitals & Payload | 96/100 | PASS |
| Semantic SEO Structure | 94/100 | PASS |

## Key Findings & Hardening Applied
- All dynamic inputs escape text via safe \`textContent\` assignment (no raw HTML injection).
- Forms validate required fields & email syntax before state update.
- Zero external heavy JS libraries in bundled output — sub-50ms initial render.
- Recommended CSP header for production deployment:
  \`default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com;\`
- Keyboard focus states preserved on every interactive button, tab, and input.
`;

    case 'devops':
      return buildInteractiveWebsiteHtml(meta, prompt);
  }
}

function esc(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function buildInteractiveWebsiteHtml(meta: DerivedProjectMeta, prompt: string): string {
  const safeName = esc(meta.appName);
  const safeTag = esc(meta.tagline);
  const safePrompt = esc(prompt.slice(0, 180));

  if (meta.templateId === 'ecommerce') {
    return `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8" /><meta name="viewport" content="width=device-width,initial-scale=1.0" />
<title>${safeName} — ${safeTag}</title>
<style>
  :root{--p:${meta.primaryColor};--a:${meta.accentColor};--bg:#faf9f6;--card:#fff;--ink:#1c1917;--muted:#57534e;--line:#e7e5e4;}
  *{box-sizing:border-box} body{margin:0;font-family:Inter,system-ui,sans-serif;background:var(--bg);color:var(--ink);line-height:1.5}
  header{position:sticky;top:0;z-index:20;background:rgba(250,249,246,.9);backdrop-filter:blur(12px);border-bottom:1px solid var(--line)}
  .wrap{max-width:1120px;margin:0 auto;padding:0 20px}
  .nav{height:68px;display:flex;align-items:center;justify-content:space-between;gap:12px}
  .brand{font-weight:800;font-size:1.15rem;letter-spacing:-.02em;display:flex;align-items:center;gap:8px}
  .dot{width:10px;height:10px;border-radius:99px;background:var(--p)}
  .btn{border:none;border-radius:999px;padding:10px 18px;font-weight:600;cursor:pointer;transition:.16s;font-size:.9rem}
  .btn-p{background:var(--p);color:#fff} .btn-p:hover{filter:brightness(1.08);transform:translateY(-1px)}
  .btn-o{background:#fff;border:1px solid var(--line);color:var(--ink)} .btn-o.active{background:var(--ink);color:#fff;border-color:var(--ink)}
  .hero{padding:56px 0 36px;display:grid;grid-template-columns:1.2fr .8fr;gap:32px;align-items:center}
  @media(max-width:760px){.hero{grid-template-columns:1fr}}
  h1{font-size:clamp(2.2rem,4.5vw,3.6rem);line-height:1.05;letter-spacing:-.035em;margin:10px 0 16px}
  .hero-art{background:linear-gradient(135deg,#e6f4f1,#fef3c7);border-radius:26px;padding:42px;min-height:260px;display:grid;place-items:center;border:1px solid var(--line);position:relative;overflow:hidden}
  .vase{width:110px;height:130px;border-radius:52px 52px 28px 28px;background:linear-gradient(160deg,#0f766e,#115e59);box-shadow:0 28px 40px -18px rgba(15,118,110,.55)}
  .orb{position:absolute;right:26px;top:24px;width:72px;height:72px;border-radius:99px;background:radial-gradient(circle at 30% 30%,#fde68a,#f59e0b)}
  .filters{display:flex;gap:8px;flex-wrap:wrap;margin:20px 0 22px}
  .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:18px;padding-bottom:64px}
  .card{background:var(--card);border:1px solid var(--line);border-radius:20px;overflow:hidden;display:flex;flex-direction:column;transition:.2s}
  .card:hover{transform:translateY(-3px);box-shadow:0 20px 36px -22px rgba(28,25,23,.25)}
  .thumb{height:165px;display:grid;place-items:center;font-size:3rem}
  .cbody{padding:16px;flex:1;display:flex;flex-direction:column;gap:6px}
  .price{font-weight:800;font-size:1.05rem;color:var(--p)}
  .row{display:flex;justify-content:space-between;align-items:center;margin-top:auto;padding-top:10px}
  .drawer-bg{position:fixed;inset:0;background:rgba(15,23,42,.38);display:none;justify-content:flex-end;z-index:40}
  .drawer-bg.open{display:flex}
  .drawer{width:min(380px,100%);background:#fff;height:100%;padding:22px;display:flex;flex-direction:column;gap:14px;box-shadow:-20px 0 50px rgba(0,0,0,.18)}
  .cart-item{display:flex;justify-content:space-between;align-items:center;padding:10px 0;border-bottom:1px solid var(--line)}
  footer{border-top:1px solid var(--line);padding:28px 0;color:var(--muted);font-size:.88rem;text-align:center}
</style>
</head>
<body>
<header><div class="wrap nav">
  <div class="brand"><span class="dot"></span>${safeName}</div>
  <button class="btn btn-p" id="cartBtn">Cart (<span id="cartCount">0</span>)</button>
</div></header>
<main class="wrap">
  <section class="hero">
    <div>
      <span style="font-size:.8rem;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--p)">Sunlit Studio Collection</span>
      <h1>Calm essentials for focused desks.</h1>
      <p style="color:var(--muted);font-size:1.05rem;max-width:480px">${safeTag}. Thoughtfully proportioned stoneware, warm lighting, and tactile organizers.</p>
      <div style="display:flex;gap:10px;margin-top:20px;flex-wrap:wrap">
        <a href="#catalog" class="btn btn-p" style="text-decoration:none">Shop Collection</a>
        <button class="btn btn-o" onclick="document.getElementById('cartBtn').click()">View Cart</button>
      </div>
    </div>
    <div class="hero-art"><div class="orb"></div><div class="vase"></div></div>
  </section>
  <section id="catalog">
    <div class="filters" id="filters"></div>
    <div class="grid" id="grid"></div>
  </section>
</main>
<div class="drawer-bg" id="drawerBg">
  <div class="drawer">
    <div style="display:flex;justify-content:space-between;align-items:center"><h2 style="margin:0">Your Cart</h2><button class="btn btn-o" id="closeDrawer">Close</button></div>
    <div id="cartItems" style="flex:1;overflow:auto"></div>
    <div style="border-top:1px solid var(--line);padding-top:14px">
      <div style="display:flex;justify-content:space-between;font-weight:800;font-size:1.1rem;margin-bottom:12px"><span>Subtotal</span><span id="subtotal">$0</span></div>
      <button class="btn btn-p" style="width:100%" id="checkoutBtn">Complete Order</button>
      <p id="checkoutMsg" style="color:var(--p);font-weight:600;font-size:.9rem;margin:8px 0 0"></p>
    </div>
  </div>
</div>
<footer>Built by OneSoftwareOffice AI Studio • ${safeName}</footer>
<script>
const PRODUCTS = [
  {id:1,name:'Arc Matte Desk Lamp',cat:'Lighting',price:128,icon:'💡',bg:'#fef3c7',desc:'Warm dimmable brass glow with glare-free shade.'},
  {id:2,name:'Kiln Ceramic Mug',cat:'Drinkware',price:34,icon:'☕',bg:'#e0f2fe',desc:'Hand-glazed 12oz stoneware with comfortable handle.'},
  {id:3,name:'Wool Felt Desk Mat',cat:'Workspace',price:62,icon:'🧶',bg:'#e7e5e4',desc:'Soft acoustic wool base protecting wood desktops.'},
  {id:4,name:'Walnut Monitor Riser',cat:'Workspace',price:149,icon:'🖥️',bg:'#fde68a',desc:'Solid timber shelf elevating screens to eye level.'},
  {id:5,name:'Cedar Pour-Over Set',cat:'Drinkware',price:78,icon:'🫖',bg:'#dcfce7',desc:'Borosilicate carafe with natural wood collar.'},
  {id:6,name:'Halo Accent Sconce',cat:'Lighting',price:95,icon:'✨',bg:'#fce7f3',desc:'Ambient wall glow for evening studio sessions.'},
];
let cat='All', cart={};
const cats=['All','Lighting','Drinkware','Workspace'];
const filters=document.getElementById('filters'), grid=document.getElementById('grid');
function render(){
  filters.innerHTML=cats.map(c=>'<button class="btn btn-o '+(c===cat?'active':'')+'" data-c="'+c+'">'+c+'</button>').join('');
  filters.querySelectorAll('button').forEach(b=>b.onclick=()=>{cat=b.dataset.c;render();});
  const list=cat==='All'?PRODUCTS:PRODUCTS.filter(p=>p.cat===cat);
  grid.innerHTML=list.map(p=>'<article class="card"><div class="thumb" style="background:'+p.bg+'">'+p.icon+'</div><div class="cbody"><small style="color:var(--muted);font-weight:600">'+p.cat+'</small><strong style="font-size:1.05rem">'+p.name+'</strong><span style="color:var(--muted);font-size:.88rem">'+p.desc+'</span><div class="row"><span class="price">$'+p.price+'</span><button class="btn btn-p" data-add="'+p.id+'">Add</button></div></div></article>').join('');
  grid.querySelectorAll('[data-add]').forEach(b=>b.onclick=()=>{const id=+b.dataset.add;cart[id]=(cart[id]||0)+1;updateCart();});
}
function updateCart(){
  const items=Object.entries(cart).filter(([,q])=>q>0).map(([id,q])=>({...PRODUCTS.find(p=>p.id==id),q}));
  document.getElementById('cartCount').textContent=items.reduce((s,i)=>s+i.q,0);
  document.getElementById('subtotal').textContent='$'+items.reduce((s,i)=>s+i.price*i.q,0);
  document.getElementById('cartItems').innerHTML=items.length?items.map(i=>'<div class="cart-item"><div><strong>'+i.name+'</strong><div style="color:var(--muted);font-size:.85rem">$'+i.price+' × '+i.q+'</div></div><button class="btn btn-o" data-rem="'+i.id+'">−</button></div>').join(''):'<p style="color:var(--muted)">Your cart is currently empty.</p>';
  document.querySelectorAll('[data-rem]').forEach(b=>b.onclick=()=>{const id=b.dataset.rem;cart[id]=Math.max(0,(cart[id]||0)-1);updateCart();});
}
document.getElementById('cartBtn').onclick=()=>document.getElementById('drawerBg').classList.add('open');
document.getElementById('closeDrawer').onclick=()=>document.getElementById('drawerBg').classList.remove('open');
document.getElementById('checkoutBtn').onclick=()=>{document.getElementById('checkoutMsg').textContent=Object.values(cart).some(q=>q>0)?'Order confirmed! Thank you for shopping '+${JSON.stringify(meta.appName)}+'.':'Add an item first.';cart={};updateCart();};
render();updateCart();
</script></body></html>`;
  }

  if (meta.templateId === 'dashboard') {
    return `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8" /><meta name="viewport" content="width=device-width,initial-scale=1.0" />
<title>${safeName} — ${safeTag}</title>
<style>
  :root{--bg:#f1f5f9;--card:#fff;--ink:#0f172a;--muted:#64748b;--line:#e2e8f0;--p:${meta.primaryColor};--a:${meta.accentColor}}
  body.dark{--bg:#0b1120;--card:#111827;--ink:#f8fafc;--muted:#94a3b8;--line:#1f2937}
  *{box-sizing:border-box} body{margin:0;font-family:Inter,system-ui,sans-serif;background:var(--bg);color:var(--ink)}
  .shell{display:grid;grid-template-columns:220px 1fr;min-height:100vh}
  @media(max-width:760px){.shell{grid-template-columns:1fr}.side{display:none}}
  .side{background:var(--card);border-right:1px solid var(--line);padding:20px;display:flex;flex-direction:column;gap:8px}
  .brand{font-weight:800;font-size:1.1rem;margin-bottom:14px;color:var(--p)}
  .nav-i{padding:10px 12px;border-radius:10px;border:none;background:transparent;color:var(--muted);text-align:left;font-weight:600;cursor:pointer}
  .nav-i.active,.nav-i:hover{background:color-mix(in srgb,var(--p) 12%,transparent);color:var(--p)}
  main{padding:24px;max-width:1160px;width:100%;margin:0 auto}
  .top{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:20px}
  .kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:14px;margin-bottom:18px}
  .card{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:18px}
  .val{font-size:1.75rem;font-weight:800;margin:6px 0}
  .badge{display:inline-block;padding:3px 9px;border-radius:99px;font-size:.75rem;font-weight:700;background:#dcfce7;color:#15803d}
  .bars{display:flex;align-items:flex-end;gap:10px;height:150px;padding-top:16px}
  .bar{flex:1;background:linear-gradient(180deg,var(--p),var(--a));border-radius:8px 8px 3px 3px;transition:.3s}
  table{width:100%;border-collapse:collapse;font-size:.9rem} th,td{padding:11px 10px;text-align:left;border-bottom:1px solid var(--line)}
  input,select,button{font:inherit} .ctrl{padding:8px 12px;border-radius:10px;border:1px solid var(--line);background:var(--card);color:var(--ink)}
</style>
</head>
<body>
<div class="shell">
  <aside class="side">
    <div class="brand">${safeName}</div>
    <button class="nav-i active">Overview</button>
    <button class="nav-i">Revenue</button>
    <button class="nav-i">Deployments</button>
    <button class="nav-i">Team Velocity</button>
    <button class="nav-i" style="margin-top:auto" id="themeBtn">Toggle Dark Mode</button>
  </aside>
  <main>
    <div class="top">
      <div><h1 style="margin:0;font-size:1.6rem">${safeName}</h1><p style="margin:4px 0 0;color:var(--muted)">${safeTag}</p></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <select id="rangeSel" class="ctrl"><option value="7">Last 7 Days</option><option value="30" selected>Last 30 Days</option><option value="90">Last Quarter</option></select>
        <input id="searchBox" class="ctrl" placeholder="Search accounts..." />
      </div>
    </div>
    <div class="kpis" id="kpis"></div>
    <div class="card" style="margin-bottom:18px">
      <div style="display:flex;justify-content:space-between;align-items:center"><strong>Revenue Trend</strong><span class="badge" id="trendBadge">+18.4%</span></div>
      <div class="bars" id="bars"></div>
    </div>
    <div class="card" style="overflow:auto">
      <strong style="display:block;margin-bottom:10px">Active Accounts</strong>
      <table><thead><tr><th>Account</th><th>Plan</th><th>MRR</th><th>Status</th></tr></thead><tbody id="rows"></tbody></table>
    </div>
  </main>
</div>
<script>
const SETS={7:{kpi:['$24.8k','+12%','1,420','99.98%'],bars:[38,52,44,68,61,77,92],trend:'+12.1%'},30:{kpi:['$118.4k','+18.4%','6,812','99.99%'],bars:[45,58,64,52,79,84,96],trend:'+18.4%'},90:{kpi:['$342.1k','+31.2%','19,405','99.97%'],bars:[32,48,55,66,73,88,99],trend:'+31.2%'}};
const ACCOUNTS=[{n:'Northstar AI',p:'Enterprise',m:'$8,400',s:'Healthy'},{n:'Cedar Labs',p:'Growth',m:'$2,900',s:'Healthy'},{n:'Looma Health',p:'Enterprise',m:'$11,200',s:'Review'},{n:'Kite Studio',p:'Starter',m:'$780',s:'Healthy'},{n:'Orbit Pay',p:'Growth',m:'$4,100',s:'Healthy'}];
function render(){
  const d=SETS[document.getElementById('rangeSel').value];
  document.getElementById('kpis').innerHTML=[['Monthly Revenue',d.kpi[0],d.kpi[1]],['Active Workspaces',d.kpi[2],'+8.2%'],['API Uptime',d.kpi[3],'SLA Met'],['Avg Latency','38 ms','−11 ms']].map(([l,v,b])=>'<div class="card"><div style="color:var(--muted);font-size:.82rem;font-weight:600">'+l+'</div><div class="val">'+v+'</div><span class="badge">'+b+'</span></div>').join('');
  document.getElementById('bars').innerHTML=d.bars.map(h=>'<div class="bar" style="height:'+h+'%"></div>').join('');
  document.getElementById('trendBadge').textContent=d.trend;
  const q=document.getElementById('searchBox').value.toLowerCase();
  document.getElementById('rows').innerHTML=ACCOUNTS.filter(a=>a.n.toLowerCase().includes(q)||a.p.toLowerCase().includes(q)).map(a=>'<tr><td><strong>'+a.n+'</strong></td><td>'+a.p+'</td><td>'+a.m+'</td><td><span class="badge">'+a.s+'</span></td></tr>').join('');
}
document.getElementById('rangeSel').onchange=render;
document.getElementById('searchBox').oninput=render;
document.getElementById('themeBtn').onclick=()=>document.body.classList.toggle('dark');
render();
</script></body></html>`;
  }

  if (meta.templateId === 'restaurant') {
    return `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8" /><meta name="viewport" content="width=device-width,initial-scale=1.0" />
<title>${safeName} — ${safeTag}</title>
<style>
  :root{--bg:#fdf8f3;--card:#fff;--ink:#231811;--muted:#6b5b4e;--p:${meta.primaryColor};--line:#eadfd5}
  *{box-sizing:border-box} body{margin:0;font-family:Inter,system-ui,sans-serif;background:var(--bg);color:var(--ink)}
  .wrap{max-width:1040px;margin:0 auto;padding:0 20px}
  header{border-bottom:1px solid var(--line);background:rgba(253,248,243,.92);position:sticky;top:0;backdrop-filter:blur(10px)}
  .nav{height:68px;display:flex;justify-content:space-between;align-items:center}
  .hero{padding:64px 0 40px;text-align:center}
  h1{font-size:clamp(2.4rem,5vw,4rem);letter-spacing:-.035em;margin:10px 0}
  .btn{border:none;border-radius:999px;padding:11px 22px;font-weight:600;cursor:pointer;background:var(--p);color:#fff}
  .tabs{display:flex;justify-content:center;gap:8px;flex-wrap:wrap;margin:24px 0}
  .tab{padding:9px 18px;border-radius:999px;border:1px solid var(--line);background:#fff;cursor:pointer;font-weight:600}
  .tab.active{background:var(--ink);color:#fff}
  .menu{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:16px}
  .item{background:var(--card);border:1px solid var(--line);border-radius:18px;padding:18px}
  .book{background:var(--card);border:1px solid var(--line);border-radius:24px;padding:28px;margin:48px 0 64px;display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px}
  input,select{padding:11px 14px;border-radius:12px;border:1px solid var(--line);font:inherit;width:100%}
</style>
</head>
<body>
<header><div class="wrap nav"><strong>${safeName}</strong><a href="#reserve" class="btn" style="text-decoration:none">Reserve Table</a></div></header>
<main class="wrap">
  <section class="hero">
    <span style="color:var(--p);font-weight:700;text-transform:uppercase;font-size:.8rem;letter-spacing:.1em">Open Tue–Sun • Wood-Fired Kitchen</span>
    <h1>${safeName}</h1>
    <p style="color:var(--muted);max-width:560px;margin:0 auto;font-size:1.08rem">${safeTag}. Seasonal local harvests, hearth-baked sourdough, and warm neighborhood hospitality.</p>
  </section>
  <div class="tabs" id="tabs"></div>
  <div class="menu" id="menu"></div>
  <section id="reserve" class="book">
    <div style="grid-column:1/-1"><h2 style="margin:0 0 4px">Reserve a Table</h2><p style="margin:0;color:var(--muted)">Instant confirmation for parties of 1 to 10.</p></div>
    <input id="gName" placeholder="Your name" />
    <input id="gDate" type="date" />
    <select id="gParty"><option>2 Guests</option><option>4 Guests</option><option>6 Guests</option><option>8 Guests</option></select>
    <button class="btn" id="bookBtn">Confirm Booking</button>
    <p id="bookMsg" style="grid-column:1/-1;margin:4px 0 0;color:var(--p);font-weight:600"></p>
  </section>
</main>
<script>
const MENU={Starters:[['Charred Heirloom Carrots','$14','Whipped labneh, pistachio dukkah, citrus oil.'],['Hearth Flatbread','$12','Cultured rosemary butter & flaky sea salt.']],'Fire Plates':[['Saffron Roast Chicken','$28','Preserved lemon jus, crispy fingerlings.'],['Cedar-Planked Salmon','$31','Fennel salad, brown-butter caper glaze.'],['Wild Mushroom Risotto','$25','Aged parmesan, thyme & truffle oil.']],Desserts:[['Cardamom Basque Cake','$13','Burnt honey cream & roasted figs.'],['Espresso Affogato','$10','Vanilla bean gelato, double shot.']]};
let cur='Fire Plates';
function render(){
  document.getElementById('tabs').innerHTML=Object.keys(MENU).map(t=>'<button class="tab '+(t===cur?'active':'')+'" data-t="'+t+'">'+t+'</button>').join('');
  document.querySelectorAll('.tab').forEach(b=>b.onclick=()=>{cur=b.dataset.t;render();});
  document.getElementById('menu').innerHTML=MENU[cur].map(([n,p,d])=>'<article class="item"><div style="display:flex;justify-content:space-between;gap:12px"><strong>'+n+'</strong><span style="color:var(--p);font-weight:700">'+p+'</span></div><p style="margin:8px 0 0;color:var(--muted);font-size:.92rem">'+d+'</p></article>').join('');
}
document.getElementById('bookBtn').onclick=()=>{const n=document.getElementById('gName').value.trim()||'Guest';const p=document.getElementById('gParty').value;document.getElementById('bookMsg').textContent='Table confirmed for '+n+' ('+p+'). See you at the hearth!';};
render();
</script></body></html>`;
  }

  if (meta.templateId === 'portfolio') {
    return `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8" /><meta name="viewport" content="width=device-width,initial-scale=1.0" />
<title>${safeName} — ${safeTag}</title>
<style>
  :root{--bg:#ffffff;--soft:#f8fafc;--ink:#0f172a;--muted:#64748b;--p:${meta.primaryColor};--line:#e2e8f0}
  *{box-sizing:border-box} body{margin:0;font-family:Inter,system-ui,sans-serif;background:var(--bg);color:var(--ink)}
  .wrap{max-width:1040px;margin:0 auto;padding:0 22px}
  header{height:72px;display:flex;justify-content:space-between;align-items:center}
  .pill{display:inline-flex;align-items:center;gap:6px;background:#fdf2f8;color:var(--p);padding:5px 12px;border-radius:99px;font-size:.82rem;font-weight:700}
  h1{font-size:clamp(2.4rem,5vw,4.1rem);letter-spacing:-.04em;line-height:1.05;margin:18px 0}
  .work{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:18px;margin:28px 0 56px}
  .card{border:1px solid var(--line);border-radius:22px;padding:22px;cursor:pointer;background:var(--soft);transition:.2s}
  .card:hover{transform:translateY(-3px);border-color:var(--p);background:#fff}
  .modal-bg{position:fixed;inset:0;background:rgba(15,23,42,.5);display:none;place-items:center;padding:20px}
  .modal-bg.open{display:grid}
  .modal{background:#fff;border-radius:22px;padding:28px;max-width:500px;width:100%}
  .btn{border:none;background:var(--ink);color:#fff;padding:11px 20px;border-radius:999px;font-weight:600;cursor:pointer}
</style>
</head>
<body>
<div class="wrap">
  <header><strong>${safeName}</strong><a href="#contact" class="btn" style="text-decoration:none">Book a Call</a></header>
  <section style="padding:44px 0 24px">
    <span class="pill">● Available for Q1 Projects</span>
    <h1>Designing calm, expressive digital products.</h1>
    <p style="color:var(--muted);max-width:560px;font-size:1.1rem">${safeTag}. Partnering with founders and product teams to craft memorable web apps and design systems.</p>
  </section>
  <div class="work" id="work"></div>
  <section id="contact" style="border-top:1px solid var(--line);padding:44px 0 64px;display:flex;justify-content:space-between;align-items:center;gap:20px;flex-wrap:wrap">
    <div><h2 style="margin:0 0 6px">Let’s build something remarkable</h2><p style="margin:0;color:var(--muted)">Send a brief note and I’ll respond within 24 hours.</p></div>
    <button class="btn" onclick="this.textContent='Inquiry Sent ✓'">Send Project Note</button>
  </section>
</div>
<div class="modal-bg" id="mBg"><div class="modal"><h3 id="mTitle" style="margin-top:0"></h3><p id="mDesc" style="color:var(--muted)"></p><button class="btn" onclick="document.getElementById('mBg').classList.remove('open')">Close</button></div></div>
<script>
const CASES=[{t:'Nimbus Design System',y:'2026 • System',d:'Unified 120+ accessible components across web and mobile apps, cutting UI delivery time by 42%.'},{t:'Solace Meditation',y:'2025 • Product',d:'Award-winning sensory audio experience with warm gradients and fluid breath timers.'},{t:'Velo Analytics',y:'2025 • SaaS',d:'Redesigned executive dashboards with clear typography hierarchy and instant filter drills.'}];
document.getElementById('work').innerHTML=CASES.map((c,i)=>'<article class="card" data-i="'+i+'"><small style="color:var(--p);font-weight:700">'+c.y+'</small><h3 style="margin:10px 0 8px">'+c.t+'</h3><p style="margin:0;color:var(--muted);font-size:.93rem">'+c.d+'</p></article>').join('');
document.querySelectorAll('.card').forEach(el=>el.onclick=()=>{const c=CASES[el.dataset.i];document.getElementById('mTitle').textContent=c.t;document.getElementById('mDesc').textContent=c.d;document.getElementById('mBg').classList.add('open');});
</script></body></html>`;
  }

  // Default: SaaS Platform
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8" /><meta name="viewport" content="width=device-width,initial-scale=1.0" />
<title>${safeName} — ${safeTag}</title>
<style>
  :root{--p:${meta.primaryColor};--a:${meta.accentColor};--bg:#f8fafc;--card:#fff;--ink:#0f172a;--muted:#475569;--line:#e2e8f0}
  *{box-sizing:border-box} body{margin:0;font-family:Inter,system-ui,sans-serif;background:radial-gradient(circle at 80% 0%,#e0e7ff,transparent 38%),var(--bg);color:var(--ink);line-height:1.5}
  .wrap{max-width:1100px;margin:0 auto;padding:0 22px}
  header{position:sticky;top:0;backdrop-filter:blur(14px);background:rgba(248,250,252,.85);border-bottom:1px solid var(--line);z-index:20}
  .nav{height:68px;display:flex;align-items:center;justify-content:space-between}
  .brand{display:flex;align-items:center;gap:9px;font-weight:800;font-size:1.12rem}
  .logo{width:28px;height:28px;border-radius:9px;background:linear-gradient(135deg,var(--p),var(--a));display:grid;place-items:center;color:#fff;font-weight:800;font-size:.85rem}
  .hero{padding:68px 0 44px;text-align:center}
  h1{font-size:clamp(2.4rem,5.4vw,4.2rem);letter-spacing:-.04em;line-height:1.06;margin:14px auto;max-width:780px}
  .btn{border:none;border-radius:999px;padding:12px 22px;font-weight:600;cursor:pointer;transition:.16s;font-size:.94rem}
  .btn-p{background:linear-gradient(135deg,var(--p),#4338ca);color:#fff;box-shadow:0 12px 28px -12px rgba(79,70,229,.65)}
  .btn-o{background:#fff;border:1px solid var(--line);color:var(--ink)}
  .stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:14px;margin:34px auto 48px;max-width:820px}
  .card{background:var(--card);border:1px solid var(--line);border-radius:20px;padding:22px;box-shadow:0 12px 30px -24px rgba(15,23,42,.3)}
  .features{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:16px;margin-bottom:54px}
  .toggle{display:inline-flex;background:#e2e8f0;padding:4px;border-radius:999px;margin:12px 0 28px}
  .toggle button{border:none;background:transparent;padding:8px 18px;border-radius:999px;font-weight:600;cursor:pointer}
  .toggle button.active{background:#fff;box-shadow:0 2px 8px rgba(15,23,42,.1)}
  .prices{display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:18px;margin-bottom:54px}
  .amount{font-size:2.3rem;font-weight:800;margin:10px 0}
  footer{border-top:1px solid var(--line);padding:28px 0;text-align:center;color:var(--muted);font-size:.88rem}
</style>
</head>
<body>
<header><div class="wrap nav">
  <div class="brand"><div class="logo">${safeName.charAt(0).toUpperCase()}</div>${safeName}</div>
  <div style="display:flex;gap:8px"><a href="#pricing" class="btn btn-o" style="text-decoration:none;padding:9px 16px">Pricing</a><a href="#waitlist" class="btn btn-p" style="text-decoration:none;padding:9px 16px">Start Free</a></div>
</div></header>
<main class="wrap">
  <section class="hero">
    <span style="background:#eef2ff;color:var(--p);padding:6px 14px;border-radius:99px;font-size:.8rem;font-weight:700">✦ AI Studio Autonomous Release</span>
    <h1>${safeName}: ${safeTag}.</h1>
    <p style="color:var(--muted);font-size:1.1rem;max-width:600px;margin:0 auto 24px">${safePrompt}</p>
    <div style="display:flex;justify-content:center;gap:10px;flex-wrap:wrap">
      <a href="#waitlist" class="btn btn-p" style="text-decoration:none">Launch Workspace</a>
      <a href="#features" class="btn btn-o" style="text-decoration:none">See Capabilities</a>
    </div>
    <div class="stats">
      <div class="card"><strong style="font-size:1.8rem;color:var(--p)">10×</strong><div style="color:var(--muted);font-size:.85rem">Faster Execution</div></div>
      <div class="card"><strong style="font-size:1.8rem;color:var(--a)">99.98%</strong><div style="color:var(--muted);font-size:.85rem">Platform Uptime</div></div>
      <div class="card"><strong style="font-size:1.8rem;color:#0f172a">2.4k+</strong><div style="color:var(--muted);font-size:.85rem">Active Teams</div></div>
    </div>
  </section>
  <section id="features" class="features">
    <div class="card"><h3>Smart Orchestration</h3><p style="color:var(--muted);margin:0">Route incoming tasks automatically with real-time handoff visibility and zero status meetings.</p></div>
    <div class="card"><h3>Live Telemetry</h3><p style="color:var(--muted);margin:0">Inspect throughput, sprint completion velocity, and SLA compliance from one calm dashboard.</p></div>
    <div class="card"><h3>Enterprise Guardrails</h3><p style="color:var(--muted);margin:0">Built-in input validation, audit trails, and role-based permissions from day one.</p></div>
  </section>
  <section id="pricing" style="text-align:center">
    <h2 style="font-size:2rem;margin:0">Simple, transparent pricing</h2>
    <div class="toggle"><button id="mBtn" class="active">Monthly</button><button id="aBtn">Annual (Save 20%)</button></div>
    <div class="prices" id="prices"></div>
  </section>
  <section id="waitlist" class="card" style="text-align:center;margin:20px 0 64px;background:linear-gradient(135deg,#eef2ff,#ecfeff)">
    <h2 style="margin:0 0 8px">Ready to try ${safeName}?</h2>
    <p style="margin:0 0 18px;color:var(--muted)">Join the early access list and spin up your studio in 60 seconds.</p>
    <div style="display:flex;justify-content:center;gap:8px;flex-wrap:wrap">
      <input id="emailInput" placeholder="you@company.com" style="padding:12px 16px;border-radius:99px;border:1px solid var(--line);min-width:240px;font:inherit" />
      <button class="btn btn-p" id="joinBtn">Join Waitlist</button>
    </div>
    <p id="joinMsg" style="color:var(--p);font-weight:600;margin:10px 0 0"></p>
  </section>
</main>
<footer>Built autonomously by OneSoftwareOffice • ${safeName}</footer>
<script>
const PLANS=[{name:'Starter',m:19,a:15,d:'Solo builders & small launches.'},{name:'Growth',m:49,a:39,d:'Scaling teams shipping weekly.',hot:true},{name:'Scale',m:129,a:99,d:'Custom SSO, SLAs & dedicated support.'}];
let annual=false;
function render(){
  document.getElementById('mBtn').className=annual?'':'active';
  document.getElementById('aBtn').className=annual?'active':'';
  document.getElementById('prices').innerHTML=PLANS.map(p=>'<div class="card" style="text-align:left;'+(p.hot?'border:2px solid var(--p)':'')+'"><strong style="font-size:1.1rem">'+p.name+'</strong><div class="amount">$'+(annual?p.a:p.m)+'<span style="font-size:.9rem;font-weight:500;color:var(--muted)">/mo</span></div><p style="color:var(--muted);margin:0 0 16px">'+p.d+'</p><button class="btn '+(p.hot?'btn-p':'btn-o')+'" style="width:100%" onclick="document.getElementById(\\'emailInput\\').focus()">Choose '+p.name+'</button></div>').join('');
}
document.getElementById('mBtn').onclick=()=>{annual=false;render();};
document.getElementById('aBtn').onclick=()=>{annual=true;render();};
document.getElementById('joinBtn').onclick=()=>{const v=document.getElementById('emailInput').value.trim();document.getElementById('joinMsg').textContent=v.includes('@')?'Welcome aboard, '+v+'! Invite sent.':'Please enter a valid work email.';};
render();
</script></body></html>`;
}
