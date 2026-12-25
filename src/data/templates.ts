import type { ClientTicket, ProjectTemplate } from '../types/office';

export const PROJECT_TEMPLATES: ProjectTemplate[] = [
  {
    id: 'saas',
    name: 'SaaS Platform',
    tagline: 'CloudFlow AI — Modern B2B analytics & workflow automation SaaS',
    category: 'B2B Web App',
    accentColor: '#6366f1',
    prompt:
      'Build a sleek SaaS marketing & interactive dashboard preview website called CloudFlow AI for team workflow automation, featuring hero metrics, interactive pricing toggle (Monthly/Annual), feature cards, live workflow simulator widget, testimonials, FAQ accordion, and waitlist signup.',
  },
  {
    id: 'ecommerce',
    name: 'E-Commerce Store',
    tagline: 'Solstice Goods — Curated minimalist homeware & desk setup store',
    category: 'Online Store',
    accentColor: '#0d9488',
    prompt:
      'Build a modern minimalist E-Commerce storefront called Solstice Goods selling sunlit ergonomic desk accessories and ceramic mugs, featuring category filters, product grid with quick-add shopping cart drawer, live subtotal calculation, quantity controls, reviews, and checkout confirmation.',
  },
  {
    id: 'portfolio',
    name: 'Portfolio',
    tagline: 'Kira Vance — Creative technologist & product designer showcase',
    category: 'Personal Brand',
    accentColor: '#ec4899',
    prompt:
      'Build a crisp editorial portfolio website for a product designer & creative developer named Kira Vance, with case study filter tabs, interactive project preview modal, skills timeline, client praise, availability badge, and working contact message form.',
  },
  {
    id: 'dashboard',
    name: 'Admin Dashboard',
    tagline: 'PulseOps — Executive telemetry & revenue command console',
    category: 'Internal Tool',
    accentColor: '#0ea5e9',
    prompt:
      'Build an executive Admin Dashboard web app called PulseOps with sidebar navigation, KPI cards with trend badges, interactive canvas/SVG revenue chart, searchable filterable orders/team table with status pills, time-range selector, dark/light theme toggle, and quick action drawer.',
  },
  {
    id: 'restaurant',
    name: 'Restaurant Website',
    tagline: 'Saffron & Cedar — Wood-fired seasonal kitchen & table booking',
    category: 'Hospitality',
    accentColor: '#ea580c',
    prompt:
      'Build an atmospheric Restaurant website called Saffron & Cedar featuring warm wood-fired editorial typography, interactive menu category tabs (Starters, Fire Plates, Desserts, Drinks), chef specials, gallery strip, hours & location card, and live table reservation form with confirmation.',
  },
];

export const INITIAL_CLIENT_TICKETS: ClientTicket[] = [
  {
    id: 'ticket-101',
    clientName: 'Hannah Brooks',
    company: 'CloudFlow Labs',
    title: 'CloudFlow AI SaaS Launch Site',
    templateId: 'saas',
    brief:
      'We are launching our workflow automation platform next month and need a conversion-ready landing page with interactive pricing toggle and workflow preview.',
    priority: 'Urgent',
    budget: '$18,500',
    receivedAt: '09:12 AM',
    status: 'pending',
  },
  {
    id: 'ticket-102',
    clientName: 'Devon Ortiz',
    company: 'Solstice Goods',
    title: 'Minimalist Deskware E-Commerce',
    templateId: 'ecommerce',
    brief:
      'Need a warm, airy storefront for our desk lamps, ceramic coffee mugs, and felt mats with a snappy cart drawer and category filtering.',
    priority: 'High',
    budget: '$24,000',
    receivedAt: '10:04 AM',
    status: 'pending',
  },
  {
    id: 'ticket-103',
    clientName: 'Kira Vance',
    company: 'Independent Studio',
    title: 'Interactive Design Portfolio',
    templateId: 'portfolio',
    brief:
      'Looking for an editorial portfolio showcasing 6 product case studies, smooth modals, and a frictionless inquiry form for Q1 bookings.',
    priority: 'Normal',
    budget: '$9,200',
    receivedAt: '11:28 AM',
    status: 'pending',
  },
  {
    id: 'ticket-104',
    clientName: 'Rajiv Mehta',
    company: 'Saffron & Cedar',
    title: 'Wood-Fired Kitchen & Reservations',
    templateId: 'restaurant',
    brief:
      'Our flagship bistro needs an inviting menu experience with dietary filters and an instant table booking confirmation flow.',
    priority: 'High',
    budget: '$14,000',
    receivedAt: '12:45 PM',
    status: 'pending',
  },
];
