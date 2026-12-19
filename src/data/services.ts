import type { ServiceOffering } from '../types/nazrene.ts';

export const NAZRENE_OFFICIAL_INTRO =
  'Nazrene AI builds practical technology that helps businesses deliver better customer experiences, keep operations organised, and reduce repetitive daily work.';

export const PRICING_POLICY_NOTE =
  'All figures shown are starting prices in Nigerian Naira (₦). Final quotations depend on project scope, system integrations, usage volume, and support requirements. Third-party service charges (such as messaging APIs, telephony usage, or external software subscriptions) may be separate.';

export const HERO_IMAGE_PATH = '/src/assets/images/nazrene_automation_system_1797598203578.jpg';
export const ABOUT_IMAGE_PATH = '/src/assets/images/nazrene_about_studio_1797596855537.jpg';
export const DEMO_PROPERTY_IMAGE_PATH = '/src/assets/images/demo_lekki_residence_1797596855443.jpg';

export const SERVICES_CATALOG: ServiceOffering[] = [
  {
    id: 'lead-management',
    code: 'A',
    name: 'Lead Management & Sales System',
    shortTitle: 'Lead & Sales System',
    setupPriceNgn: 45000,
    monthlyPriceNgn: 12000,
    summary:
      'Capture, organise, and track every prospective customer enquiry from first contact through qualification and sales follow-up in one structured workspace.',
    idealFor:
      'Real-estate agencies, B2B service providers, clinics, and growing sales desks replacing scattered spreadsheets and chat threads.',
    deliverables: [
      'Structured enquiry intake and organised lead record creation',
      'Helpful qualification summaries before staff follow up',
      'Protected administrative workspace with search and status tracking',
      'Clear pipeline stages from new enquiry to closed outcome',
    ],
    workflowSteps: [
      'Prospective client submits a question via web form or chat',
      'Relevant business needs and contact details are structured cleanly',
      'Team members review qualified leads and assign clear follow-up statuses',
    ],
  },
  {
    id: 'whatsapp-assistant',
    code: 'B',
    name: 'WhatsApp AI Assistant',
    shortTitle: 'WhatsApp Assistant',
    setupPriceNgn: 95000,
    monthlyPriceNgn: 25000,
    summary:
      'Respond promptly to customer messages on WhatsApp, answer common questions accurately, qualify requests step by step, and hand over ready prospects to your team.',
    idealFor:
      'Retailers, logistics firms, hospitality venues, and consultancies managing high daily WhatsApp enquiries.',
    deliverables: [
      'Business-specific knowledge base and conversation boundaries',
      'Single-question-at-a-time customer qualification flow',
      'Structured contact capture synced to your lead table',
      'Human handoff triggers for custom quotes or sensitive requests',
    ],
    workflowSteps: [
      'Customer reaches out on WhatsApp with a service or product question',
      'Assistant provides grounded answers and asks clarifying questions',
      'Captured enquiry details are logged for human confirmation',
    ],
  },
  {
    id: 'voice-assistant',
    code: 'C',
    name: 'AI Voice Assistant',
    shortTitle: 'AI Voice Assistant',
    setupPriceNgn: 125000,
    monthlyPriceNgn: 30000,
    summary:
      'Answer inbound phone enquiries reliably during peak hours or after closing, collect caller details accurately, and log structured callback requests.',
    idealFor:
      'Clinics, property offices, service workshops, and front-desk teams missing high-intent telephone calls.',
    deliverables: [
      'Configured call greeting and approved business FAQ handling',
      'Structured capture of caller name, phone number, and request summary',
      'After-hours coverage and callback queue logging',
      'Warm escalation guidelines to human staff',
    ],
    workflowSteps: [
      'Caller phones your business line and receives a prompt response',
      'Assistant answers routine questions and collects callback details',
      'Summary is logged into your central lead workspace for follow-up',
    ],
  },
  {
    id: 'process-automation',
    code: 'D',
    name: 'Business Process & Order Workflows',
    shortTitle: 'Process & Orders',
    setupPriceNgn: 75000,
    monthlyPriceNgn: 18000,
    summary:
      'Reduce repetitive manual copying between forms, order desks, internal spreadsheets, and team notifications so operations stay consistent.',
    idealFor:
      'E-commerce merchants, wholesale suppliers, dispatch teams, and back-office operations.',
    deliverables: [
      'Structured order intake validation and status workflows',
      'Data synchronization between customer channels and internal tables',
      'Internal alerts for pending approvals or fulfillment steps',
      'Clear operational tracking without manual spreadsheet entry',
    ],
    workflowSteps: [
      'Customer submits an order or operational request',
      'System validates details and writes records to central storage',
      'Operations team receives structured tasks and tracks completion',
    ],
  },
];

export function formatNaira(amount: number): string {
  return `₦${amount.toLocaleString('en-NG')}`;
}

export interface DemoPropertyListing {
  id: string;
  title: string;
  location: string;
  priceLabel: string;
  type: string;
  specs: string;
  starterPrompt: string;
}

export const DEMO_REAL_ESTATE_COMPANY = {
  name: 'Crestline Lagos Properties',
  badgeText: 'Illustrative Use Case · Solutions in Action',
  description:
    'An illustrative real-estate scenario showing how a Nigerian property firm can use Nazrene AI and Mara to handle incoming buyer enquiries, preserve conversation context, and prepare organised details for human follow-up.',
  listings: [
    {
      id: 'lekki-terrace',
      title: '4-Bedroom Semi-Detached Terrace Duplex',
      location: 'Lekki Phase 1, Lagos',
      priceLabel: '₦185,000,000',
      type: 'For Sale',
      specs: '4 Beds · Fitted Kitchen · BQ · 2-Car Parking',
      starterPrompt:
        'Hello, I am interested in the 4-bedroom semi-detached terrace duplex in Lekki Phase 1 listed at ₦185,000,000. Is it available for inspection this week?',
    },
    {
      id: 'vi-apartment',
      title: '3-Bedroom Serviced Residence',
      location: 'Victoria Island, Lagos',
      priceLabel: '₦240,000,000',
      type: 'Purchase or Corporate Lease',
      specs: '3 Beds · 24h Power · Concierge · Gym Access',
      starterPrompt:
        'Hi, we are looking for a 3-bedroom serviced residence in Victoria Island for a corporate lease or purchase. What options do you have?',
    },
    {
      id: 'ikoyi-waterfront',
      title: '5-Bedroom Contemporary Residence',
      location: 'Old Ikoyi, Lagos',
      priceLabel: '₦650,000,000',
      type: 'Private Viewing',
      specs: '5 Beds · Private Jetty Access · Study · Pool',
      starterPrompt:
        'Good day. I would like to request private inspection details for the 5-bedroom residence in Old Ikoyi.',
    },
  ] as DemoPropertyListing[],
};
