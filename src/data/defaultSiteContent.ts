import type { MediaAssetRecord, SiteContent } from '../types/nazrene.ts';

export const CANONICAL_SITE_CONTENT_ID = 'nazrene_main';

export function sanitizeHref(raw: string | undefined, fallback = '/'): string {
  if (!raw || typeof raw !== 'string') return fallback;
  const trimmed = raw.trim();
  if (!trimmed) return fallback;
  if (trimmed.startsWith('/')) {
    // Reject protocol-relative URLs like //evil.com
    if (trimmed.startsWith('//')) return fallback;
    return trimmed;
  }
  if (trimmed.startsWith('#')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (
      parsed.protocol === 'https:' ||
      parsed.protocol === 'http:' ||
      parsed.protocol === 'mailto:' ||
      parsed.protocol === 'tel:'
    ) {
      return trimmed;
    }
  } catch {
    return fallback;
  }
  return fallback;
}

export function sanitizeMediaUrl(raw: string | undefined, fallback = ''): string {
  if (!raw || typeof raw !== 'string') return fallback;
  const trimmed = raw.trim();
  if (!trimmed) return fallback;
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return trimmed;
    }
  } catch {
    return fallback;
  }
  return fallback;
}

export const BUILT_IN_MEDIA_ASSETS: MediaAssetRecord[] = [
  {
    id: 'builtin-hero-video',
    label: 'Hero Background Video Loop',
    category: 'hero',
    url: '/videos/nazrene-hero-loop.mp4',
    storagePath: null,
    altText: 'Ambient looping background video for the Nazrene AI homepage hero',
    mimeType: 'video/mp4',
    sizeBytes: null,
    createdBy: 'system',
    createdAt: '2026-01-01T00:00:00.000Z',
    builtIn: true,
  },
  {
    id: 'builtin-hero-poster',
    label: 'Hero Video Poster Frame',
    category: 'hero',
    url: '/videos/nazrene-hero-poster.jpg',
    storagePath: null,
    altText: 'Poster frame displayed while the hero video initializes',
    mimeType: 'image/jpeg',
    sizeBytes: null,
    createdBy: 'system',
    createdAt: '2026-01-01T00:00:00.000Z',
    builtIn: true,
  },
  {
    id: 'builtin-automation-visual',
    label: 'Automation Systems Visual',
    category: 'illustration',
    url: '/src/assets/images/nazrene_automation_system_1797598203578.jpg',
    storagePath: null,
    altText: 'Editorial illustration representing structured business automation workflows',
    mimeType: 'image/jpeg',
    sizeBytes: null,
    createdBy: 'system',
    createdAt: '2026-01-01T00:00:00.000Z',
    builtIn: true,
  },
  {
    id: 'builtin-about-studio',
    label: 'About Studio Editorial Photo',
    category: 'general',
    url: '/src/assets/images/nazrene_about_studio_1797596855537.jpg',
    storagePath: null,
    altText: 'Warm architectural studio environment representing Nazrene AI',
    mimeType: 'image/jpeg',
    sizeBytes: null,
    createdBy: 'system',
    createdAt: '2026-01-01T00:00:00.000Z',
    builtIn: true,
  },
  {
    id: 'builtin-hero-workspace',
    label: 'Modern Workspace Visual',
    category: 'service',
    url: '/src/assets/images/nazrene_hero_workspace_1797596856225.jpg',
    storagePath: null,
    altText: 'Calm modern workspace for operations teams',
    mimeType: 'image/jpeg',
    sizeBytes: null,
    createdBy: 'system',
    createdAt: '2026-01-01T00:00:00.000Z',
    builtIn: true,
  },
  {
    id: 'builtin-mara-portrait',
    label: 'Mara Consultant Portrait',
    category: 'general',
    url: '/images/mara-portrait.jpg',
    storagePath: null,
    altText: 'Realistic professional portrait of Mara, Business Solutions Consultant at Nazrene AI',
    mimeType: 'image/jpeg',
    sizeBytes: null,
    createdBy: 'system',
    createdAt: '2026-01-01T00:00:00.000Z',
    builtIn: true,
  },
  {
    id: 'builtin-demo-residence',
    label: 'Use Case Property Visual',
    category: 'service',
    url: '/src/assets/images/demo_lekki_residence_1797596855443.jpg',
    storagePath: null,
    altText: 'Contemporary residential property visual for the real-estate solutions in action example',
    mimeType: 'image/jpeg',
    sizeBytes: null,
    createdBy: 'system',
    createdAt: '2026-01-01T00:00:00.000Z',
    builtIn: true,
  },
];

export const DEFAULT_SITE_CONTENT: SiteContent = {
  homepage: {
    heroEyebrow: 'Practical Business Solutions',
    heroHeadline: 'Your business has enough to manage.',
    heroHighlight: 'Let technology handle the repetitive work.',
    heroSupportingText:
      'Better customer experiences. More organised operations. More room to grow. Practical technology that helps your business work better every day.',
    heroPrimaryCtaLabel: 'Explore Solutions',
    heroPrimaryCtaTo: '/services',
    heroSecondaryCtaLabel: 'Speak With Mara',
    heroSecondaryCtaTo: '#meet-mara',
    heroMediaUrl: '/videos/nazrene-hero-loop.mp4',
    heroPosterUrl: '/videos/nazrene-hero-poster.jpg',

    introEyebrow: 'About Nazrene AI',
    introHeadline: 'Practical technology built for the way real businesses operate.',
    introBody:
      'Growing teams lose valuable focus switching between scattered chat threads, unanswered phone calls, and manual spreadsheets. Nazrene AI puts calm, dependable systems in place that connect customer conversations directly to organised operations.',
    introSubtext:
      'We focus on useful outcomes—prompt initial responses, structured lead records, and consistent follow-up—without unnecessary technical complexity.',
    introPoints: [
      'Helpful responses grounded in your approved business information',
      'Direct capture into structured customer and enquiry records',
      'Clear handover to your human team when decisions or quotes are needed',
    ],

    howItHelpsEyebrow: 'How We Help',
    howItHelpsHeadline: 'Remove daily friction across customer handling and operations.',
    howItHelpsSubtitle:
      'From the moment a prospective customer reaches out to the point your team takes action, each step becomes calmer and easier to track.',
    howItHelpsItems: [
      {
        id: 'help-respond',
        title: 'Respond Promptly to Enquiries',
        description:
          'Give customers timely, accurate answers to common service, pricing, and availability questions across web chat, WhatsApp, and phone lines.',
      },
      {
        id: 'help-organise',
        title: 'Keep Customer Details Organised',
        description:
          'Replace scattered notes and copy-pasting with structured contact profiles containing the customer name, requested service, and business need.',
      },
      {
        id: 'help-followup',
        title: 'Support Consistent Follow-Up',
        description:
          'Track every enquiry from initial message to human follow-up so important requests stay clearly visible to your team.',
      },
      {
        id: 'help-handover',
        title: 'Keep People in Control',
        description:
          'Routine qualification runs smoothly while nuanced negotiations, approvals, and custom proposals pass cleanly to your staff.',
      },
    ],

    workflowEyebrow: 'Operational Flow',
    workflowHeadline: 'Less Repetitive Work. More Room to Grow.',
    workflowSupportingText:
      'See how practical technology can help businesses respond clearly, keep customer details organised, and give their teams more room to focus on important work.',
    workflowStages: [
      {
        id: 'stage-enquiry',
        label: 'Customer enquiry',
        description: 'A prospective customer reaches out through web chat, WhatsApp, email, or phone.',
      },
      {
        id: 'stage-understand',
        label: 'Understanding the request',
        description: 'The system identifies what the customer needs, their service interest, and key questions.',
      },
      {
        id: 'stage-response',
        label: 'Responding appropriately',
        description: 'Clear, helpful answers grounded in your approved business details are shared promptly.',
      },
      {
        id: 'stage-capture',
        label: 'Organising customer information',
        description: 'Contact details and enquiry context are saved cleanly inside your central workspace.',
      },
      {
        id: 'stage-handover',
        label: 'Coordinating follow-up',
        description: 'Qualified requests, summaries, and next steps are lined up clearly for your team.',
      },
      {
        id: 'stage-action',
        label: 'Human team takes action',
        description: 'Staff step in with complete context to advise clients, close sales, and deliver service.',
      },
    ],
    workflowBenefitsHeading: 'Where teams experience meaningful value',
    workflowBenefits: [
      'Less time spent answering repetitive questions.',
      'Faster initial responses to enquiries.',
      'Better organised customer information.',
      'Fewer manual administrative tasks.',
      'More consistent follow-up.',
      'More time for employees to focus on higher-value work.',
    ],
    comparisonHeadline: 'Manual vs. Improved Process',
    comparisonSubtitle:
      'A side-by-side look at how structured workflows support improved operational efficiency and potential time savings across everyday enquiries.',
    comparisonRows: [
      {
        id: 'cmp-intake',
        stage: 'First Enquiry Response',
        manual: 'Customers wait for staff availability between calls, meetings, or closing hours.',
        automated: 'Prompt initial acknowledgement and answers to routine questions.',
      },
      {
        id: 'cmp-questions',
        stage: 'Gathering Details',
        manual: 'Back-and-forth messaging with details buried across chat threads.',
        automated: 'Guided, thoughtful questions that clarify what the customer needs.',
      },
      {
        id: 'cmp-logging',
        stage: 'Recording Customer Info',
        manual: 'Manual copy-pasting into spreadsheets or notebooks with risk of missed entries.',
        automated: 'Structured registration linked directly to the conversation history.',
      },
      {
        id: 'cmp-followup',
        stage: 'Team Handover',
        manual: 'Staff re-read long threads to understand context before calling back.',
        automated: 'Organised summaries ready for timely, consistent human follow-up.',
      },
    ],

    servicesOverviewEyebrow: 'Solutions Overview',
    servicesOverviewHeadline: 'Focused systems tailored to everyday business operations.',
    servicesOverviewSubtitle:
      'Start with the single area causing the most friction today, then expand as your operational needs grow.',

    whyChooseEyebrow: 'Why Nazrene AI',
    whyChooseHeadline: 'Designed for dependability, clarity, and real business fit.',
    whyChooseSubtitle:
      'Technology only helps when your team trusts it and your customers find it effortless to use.',
    whyChooseItems: [
      {
        id: 'why-practical',
        title: 'Problem-First Implementation',
        description:
          'Every project begins with a clear operational bottleneck—missed enquiries, slow follow-up, or repetitive admin—never novelty for its own sake.',
      },
      {
        id: 'why-transparent',
        title: 'Clear Starting Pricing',
        description:
          'Upfront setup and monthly support ranges in Nigerian Naira so businesses can plan sensibly before requesting a tailored quotation.',
      },
      {
        id: 'why-controlled',
        title: 'Human Oversight Built In',
        description:
          'Systems stay within your approved facts, avoid inventing commitments, and escalate complex or sensitive requests straight to your staff.',
      },
      {
        id: 'why-connected',
        title: 'Structured Data Ownership',
        description:
          'Every captured enquiry and conversation transcript sits inside one organised workspace where your team can review status and follow-up notes.',
      },
    ],

    maraEyebrow: 'Meet Mara',
    maraHeadline: 'Have a conversation with Mara, our Business Solutions Consultant.',
    maraDescription:
      'Ask Mara how our solutions fit your business, explore starting prices, or share your contact details to register an enquiry directly for our team.',
    maraHighlights: [
      'Grounded strictly in Nazrene AI services and published starting pricing',
      'Asks focused clarifying questions one step at a time',
      'Registers structured enquiry details for human follow-up when you are ready',
    ],

    faqEyebrow: 'Frequently Asked Questions',
    faqHeadline: "Questions? We've Got Clarity.",
    faqSubtitle:
      'Find helpful answers about our solutions, how they work and how we can help your business.',

    pricingEyebrow: 'Transparent Starting Pricing',
    pricingHeadline: 'Practical rates in Nigerian Naira.',
    pricingSubtitle:
      'Every project begins with a focused scope so you know expected setup and ongoing support costs upfront.',
    pricingDisclaimer:
      'All figures shown are starting prices in Nigerian Naira (₦). Final quotations depend on project scope, system integrations, usage volume, and support requirements. Third-party service charges (such as messaging APIs, telephony usage, or external software subscriptions) may be separate.',

    finalCtaEyebrow: 'Ready for Calmer Operations',
    finalCtaHeadline: 'Let’s map out a simpler way for your team to work.',
    finalCtaBody:
      'Tell us where repetitive messages, manual tracking, or missed follow-ups slow your business down. We will recommend a practical starting point with clear next steps.',
    finalCtaPrimaryLabel: 'Send a Business Enquiry',
    finalCtaPrimaryTo: '/contact',
    finalCtaSecondaryLabel: 'Explore Use Cases',
    finalCtaSecondaryTo: '/use-cases',
  },

  marquee: {
    enabled: true,
    phrases: [
      'Business Solutions',
      'Practical AI',
      'Customer Experience',
      'Smarter Operations',
      'Intelligent Workflows',
      'Business Efficiency',
      'Lead Management',
      'Digital Transformation',
    ],
  },

  services: [
    {
      id: 'lead-management',
      code: 'A',
      name: 'Lead Management & Sales System',
      shortTitle: 'Lead & Sales System',
      setupPriceNgn: 45000,
      monthlyPriceNgn: 12000,
      pricingDescription: 'Central enquiry intake, lead qualification, and follow-up pipeline.',
      pricingNote: 'Starting price · Scope & integrations confirmed on consultation',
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
      visible: true,
      pricingVisible: true,
      displayOrder: 1,
      imageUrl: '/src/assets/images/nazrene_automation_system_1797598203578.jpg',
    },
    {
      id: 'whatsapp-assistant',
      code: 'B',
      name: 'WhatsApp AI Assistant',
      shortTitle: 'WhatsApp Assistant',
      setupPriceNgn: 95000,
      monthlyPriceNgn: 25000,
      pricingDescription: 'Business-grounded WhatsApp replies, qualification, and handover.',
      pricingNote: 'Starting price · WhatsApp/Meta API fees billed separately if applicable',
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
      visible: true,
      pricingVisible: true,
      displayOrder: 2,
      imageUrl: '/src/assets/images/nazrene_hero_workspace_1797596856225.jpg',
    },
    {
      id: 'voice-assistant',
      code: 'C',
      name: 'AI Voice Assistant',
      shortTitle: 'AI Voice Assistant',
      setupPriceNgn: 125000,
      monthlyPriceNgn: 30000,
      pricingDescription: 'Inbound call greeting, routine FAQ handling, and callback capture.',
      pricingNote: 'Starting price · Telephony/call minutes billed separately',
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
      visible: true,
      pricingVisible: true,
      displayOrder: 3,
      imageUrl: '/src/assets/images/nazrene_about_studio_1797596855537.jpg',
    },
    {
      id: 'process-automation',
      code: 'D',
      name: 'Business Process & Order Workflows',
      shortTitle: 'Process & Orders',
      setupPriceNgn: 75000,
      monthlyPriceNgn: 18000,
      pricingDescription: 'Structured intake validation, cross-tool sync, and team alerts.',
      pricingNote: 'Starting price · External software subscriptions may be separate',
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
      visible: true,
      pricingVisible: true,
      displayOrder: 4,
      imageUrl: '/src/assets/images/nazrene_automation_system_1797598203578.jpg',
    },
  ],

  faqs: [
    {
      id: 'faq-what-does-nazrene-do',
      question: 'What kinds of businesses are a good fit for Nazrene AI?',
      answer:
        'We work best with growing small and mid-sized businesses—such as real-estate offices, clinics, retailers, logistics teams, and B2B service providers—that handle regular customer enquiries or repetitive administrative tasks and want cleaner systems.',
      visible: true,
      order: 1,
    },
    {
      id: 'faq-human-control',
      question: 'Will an AI assistant replace our staff or make unauthorized promises?',
      answer:
        'No. Our assistants are configured to support your team by handling routine questions and capturing structured enquiry details. They follow clear knowledge boundaries and hand over pricing exceptions, custom negotiations, and sensitive requests to your human staff.',
      visible: true,
      order: 2,
    },
    {
      id: 'faq-pricing-structure',
      question: 'Are the listed Naira prices fixed or starting estimates?',
      answer:
        'All listed figures are starting prices in Nigerian Naira (₦) covering initial setup and monthly support. Final quotations depend on project scope, system integrations, usage volume, and separate third-party charges such as messaging APIs or telephony usage.',
      visible: true,
      order: 3,
    },
    {
      id: 'faq-start-small',
      question: 'Can we start with one workflow and expand later?',
      answer:
        'Yes. Most teams start with a single high-impact area—such as Lead Management or a WhatsApp AI Assistant—validate how comfortably their team uses it, and expand into voice handling or internal order workflows as needs grow.',
      visible: true,
      order: 4,
    },
    {
      id: 'faq-existing-tools',
      question: 'How does captured enquiry information reach our team?',
      answer:
        'Captured customer details, requested services, business problems, and conversation histories are saved into a structured database workspace where authorized team members can search, review transcripts, and update follow-up statuses.',
      visible: true,
      order: 5,
    },
  ],

  about: {
    eyebrow: 'About Nazrene AI',
    headline: 'Practical technology designed for real business operations.',
    intro:
      'Better customer experiences. More organised operations. More room to grow. Nazrene AI helps businesses handle enquiries and daily operations with greater calm and consistency.',
    positioningHeading: 'Focused on operational clarity, not buzzwords.',
    positioningBody:
      'Too many software tools feel disconnected from how teams actually handle enquiries, orders, and daily follow-up. We build grounded systems around your existing processes so staff spend less time re-typing information and more time helping customers.',
    missionHeading: 'Our Mission',
    missionBody:
      'To make reliable, well-structured business technology accessible and practical for growing companies—pairing clear communication tools with organised data and dependable human oversight.',
    valuesHeading: 'Core Values',
    values: [
      'Clarity over hype — explain what a system actually does and what it costs upfront.',
      'Reliability first — build workflows teams can trust day after day.',
      'Human-centered handover — handle repetitive steps smoothly while keeping people in charge of decisions.',
      'Honest communication — never overpromise capabilities or fabricate performance claims.',
    ],
    principles: [
      {
        id: 'prin-1',
        title: 'Clear Starting Scope',
        description:
          'We begin with one well-defined operational area—capturing leads, qualifying WhatsApp enquiries, handling missed calls, or streamlining order intake—before expanding.',
      },
      {
        id: 'prin-2',
        title: 'Grounded Communication',
        description:
          'Assistants stay within your approved services, policies, and pricing. When a question requires judgment or a bespoke quotation, it is escalated smoothly to your team.',
      },
      {
        id: 'prin-3',
        title: 'Organised Enquiry Records',
        description:
          'Conversations and contact details are linked cleanly inside a structured lead workspace so nothing gets lost between chat threads and spreadsheets.',
      },
    ],
    imageUrl: '/src/assets/images/nazrene_about_studio_1797596855537.jpg',
    ctaHeading: 'Want to explore a practical starting point for your team?',
    ctaBody:
      'Share your current workflow challenges with us, or speak with Mara to outline your service needs.',
    ctaPrimaryLabel: 'Send an Enquiry',
    ctaSecondaryLabel: 'View Services',
  },

  contact: {
    eyebrow: 'Contact Nazrene AI',
    headline: 'Tell us where repetitive work slows your team down.',
    intro:
      'Share a brief overview of your business, the enquiries or operations you want to improve, and the best way to reach you. Our team will respond with clear next steps.',
    email: 'hello@nazreneai.com',
    phone: '+234 (Available on enquiry)',
    location: 'Lagos, Nigeria · Serving businesses remotely',
    businessHours: 'Monday – Friday, 9:00 AM – 6:00 PM WAT',
    enquiryInstructions:
      'Include your preferred service area and any tools you currently use (such as WhatsApp, web forms, or spreadsheets) so we can prepare a relevant response.',
    formHeading: 'Business Enquiry Form',
    formSubtitle: 'Provide your details below to register your request directly in our enquiry workspace.',
    submitButtonLabel: 'Submit Business Enquiry',
    confirmationMessage:
      'Thank you. Your enquiry has been recorded and our team will follow up using your provided contact details.',
    showPhoneField: true,
    showCompanyField: true,
    showBudgetField: true,
  },

  navigation: {
    brandName: 'Nazrene AI',
    brandTagline: 'Practical Business Solutions & AI',
    primaryCtaLabel: 'Speak With Mara',
    navLinks: [
      { id: 'nav-home', label: 'Home', to: '/', visible: true },
      { id: 'nav-services', label: 'Services', to: '/services', visible: true },
      { id: 'nav-about', label: 'About', to: '/about', visible: true },
      { id: 'nav-use-cases', label: 'Use Cases', to: '/use-cases', visible: true },
      { id: 'nav-pricing', label: 'Pricing', to: '/pricing', visible: true },
      { id: 'nav-contact', label: 'Contact', to: '/contact', visible: true },
    ],
    footerDescription:
      'Practical technology that helps your business work better. Better customer experiences, more organised operations, and more room to grow.',
    footerSubline: 'Practical Business Solutions · Built for growing teams',
    footerPricingNote:
      'Starting Naira pricing excludes separate third-party messaging or telecom charges.',
    footerSolutionsHeading: 'Solutions',
    footerCompanyHeading: 'Company',
    footerLinks: [
      { id: 'ft-home', label: 'Home', to: '/', column: 'solutions', visible: true },
      { id: 'ft-services', label: 'Services', to: '/services', column: 'solutions', visible: true },
      { id: 'ft-pricing', label: 'Pricing', to: '/pricing', column: 'solutions', visible: true },
      { id: 'ft-use-cases', label: 'Use Cases', to: '/use-cases', column: 'solutions', visible: true },
      { id: 'ft-about', label: 'About Nazrene AI', to: '/about', column: 'company', visible: true },
      { id: 'ft-contact', label: 'Send Business Enquiry', to: '/contact', column: 'company', visible: true },
    ],
    socialLinks: [],
  },

  seo: {
    home: {
      title: 'Nazrene AI — Practical Business Solutions & AI',
      description:
        'Your business has enough to manage. Let technology handle the repetitive work. Better customer experiences, more organised operations, and more room to grow.',
      ogDescription:
        'Practical technology that helps your business work better. Explore customer enquiry systems, WhatsApp & voice assistants, and lead management from Nazrene AI.',
    },
    services: {
      title: 'Services — Nazrene AI',
      description:
        'Explore Lead Management, WhatsApp AI Assistants, AI Voice Assistants, and Business Process Workflows built for growing businesses.',
      ogDescription:
        'Focused systems designed to improve customer enquiries, lead organisation, and daily business operations.',
    },
    pricing: {
      title: 'Pricing — Nazrene AI',
      description:
        'Transparent starting prices in Nigerian Naira (₦) for Nazrene AI setup and monthly operational support.',
      ogDescription:
        'View starting setup and monthly support ranges in Nigerian Naira across all four Nazrene AI services.',
    },
    about: {
      title: 'About — Nazrene AI',
      description:
        'Learn how Nazrene AI designs practical, human-supervised business systems for real daily operations.',
      ogDescription:
        'Our mission, principles, and practical approach to customer experience and business efficiency.',
    },
    contact: {
      title: 'Contact — Nazrene AI',
      description:
        'Send a business enquiry to Nazrene AI and outline the customer enquiry channels or workflows you want to improve.',
      ogDescription:
        'Start a conversation with Nazrene AI about practical solutions for your business.',
    },
    demo: {
      title: 'Use Cases — Solutions in Action | Nazrene AI',
      description:
        'Explore practical use cases showing how Mara and Nazrene AI handle property enquiries, organise customer details, and prepare human follow-up.',
      ogDescription:
        'See solutions in action: how Mara handles real-estate enquiries and organises customer details step by step.',
    },
  },
};
