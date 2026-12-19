export type ServiceId =
  | 'lead-management'
  | 'whatsapp-assistant'
  | 'voice-assistant'
  | 'process-automation';

export interface ServiceOffering {
  id: ServiceId;
  code: string;
  name: string;
  shortTitle: string;
  setupPriceNgn: number;
  monthlyPriceNgn: number;
  summary: string;
  idealFor: string;
  deliverables: string[];
  workflowSteps: string[];
}

export type LeadStatus =
  | 'new'
  | 'qualified'
  | 'contacted'
  | 'proposal_sent'
  | 'closed'
  | 'archived';

export interface ChatMessage {
  id: string;
  conversationId?: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
}

export interface LeadCapturePayload {
  customerName?: string;
  name?: string;
  email?: string;
  phone?: string;
  businessName?: string;
  company?: string;
  businessType?: string;
  industry?: string;
  requestedService?: string;
  serviceInterest?: string;
  businessProblem?: string;
  notes?: string;
  status?: LeadStatus;
  budgetRange?: string;
}

export interface LeadRecord {
  id: string;
  conversationId: string | null;
  name: string;
  email: string;
  phone: string;
  company: string;
  industry: string;
  serviceInterest: string;
  notes: string;
  status: LeadStatus;
  source: string;
  isDemo: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ConversationSummary {
  id: string;
  title: string;
  channel: string;
  visitorName: string;
  status: string;
  messageCount: number;
  lastMessagePreview: string;
  createdAt: string;
  updatedAt: string;
}

export interface AdminDashboardData {
  metrics: {
    totalEnquiries: number;
    newLeads: number;
    qualifiedLeads: number;
    recentConversationsCount: number;
  };
  leads: LeadRecord[];
  conversations: ConversationSummary[];
}

export interface IntegrationHealth {
  deepseekConfigured: boolean;
  supabaseConfigured: boolean;
  model: string;
}

/* -------------------------------------------------------------------------- */
/*                               CMS Data Types                               */
/* -------------------------------------------------------------------------- */

export interface NavLinkItem {
  id: string;
  label: string;
  to: string;
  visible: boolean;
}

export interface FooterLinkItem {
  id: string;
  label: string;
  to: string;
  column: 'solutions' | 'company';
  visible: boolean;
}

export interface SocialLinkItem {
  id: string;
  platform: string;
  url: string;
  visible: boolean;
}

export interface SeoPageMeta {
  title: string;
  description: string;
  ogDescription: string;
}

export interface MarqueeSettings {
  enabled: boolean;
  phrases: string[];
}

export interface WorkflowStage {
  id: string;
  label: string;
  description: string;
}

export interface WorkflowComparisonRow {
  id: string;
  stage: string;
  manual: string;
  automated: string;
}

export interface HowItHelpsItem {
  id: string;
  title: string;
  description: string;
}

export interface WhyChooseItem {
  id: string;
  title: string;
  description: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  visible: boolean;
  order: number;
}

export interface CmsServiceItem {
  id: string;
  code: string;
  name: string;
  shortTitle: string;
  summary: string;
  idealFor: string;
  deliverables: string[];
  workflowSteps: string[];
  setupPriceNgn: number;
  monthlyPriceNgn: number;
  pricingDescription: string;
  pricingNote: string;
  visible: boolean;
  pricingVisible: boolean;
  displayOrder: number;
  imageUrl?: string;
}

export interface HomepageContent {
  heroEyebrow: string;
  heroHeadline: string;
  heroHighlight: string;
  heroSupportingText: string;
  heroPrimaryCtaLabel: string;
  heroPrimaryCtaTo: string;
  heroSecondaryCtaLabel: string;
  heroSecondaryCtaTo: string;
  heroMediaUrl: string;
  heroPosterUrl: string;
  introEyebrow: string;
  introHeadline: string;
  introBody: string;
  introSubtext: string;
  introPoints: string[];
  howItHelpsEyebrow: string;
  howItHelpsHeadline: string;
  howItHelpsSubtitle: string;
  howItHelpsItems: HowItHelpsItem[];
  workflowEyebrow: string;
  workflowHeadline: string;
  workflowSupportingText: string;
  workflowStages: WorkflowStage[];
  workflowBenefitsHeading: string;
  workflowBenefits: string[];
  comparisonHeadline: string;
  comparisonSubtitle: string;
  comparisonRows: WorkflowComparisonRow[];
  servicesOverviewEyebrow: string;
  servicesOverviewHeadline: string;
  servicesOverviewSubtitle: string;
  whyChooseEyebrow: string;
  whyChooseHeadline: string;
  whyChooseSubtitle: string;
  whyChooseItems: WhyChooseItem[];
  maraEyebrow: string;
  maraHeadline: string;
  maraDescription: string;
  maraHighlights: string[];
  faqEyebrow: string;
  faqHeadline: string;
  faqSubtitle: string;
  pricingEyebrow: string;
  pricingHeadline: string;
  pricingSubtitle: string;
  pricingDisclaimer: string;
  finalCtaEyebrow: string;
  finalCtaHeadline: string;
  finalCtaBody: string;
  finalCtaPrimaryLabel: string;
  finalCtaPrimaryTo: string;
  finalCtaSecondaryLabel: string;
  finalCtaSecondaryTo: string;
}

export interface AboutPrincipleItem {
  id: string;
  title: string;
  description: string;
}

export interface AboutContent {
  eyebrow: string;
  headline: string;
  intro: string;
  positioningHeading: string;
  positioningBody: string;
  missionHeading: string;
  missionBody: string;
  valuesHeading: string;
  values: string[];
  principles: AboutPrincipleItem[];
  imageUrl: string;
  ctaHeading: string;
  ctaBody: string;
  ctaPrimaryLabel: string;
  ctaSecondaryLabel: string;
}

export interface ContactContent {
  eyebrow: string;
  headline: string;
  intro: string;
  email: string;
  phone: string;
  location: string;
  businessHours: string;
  enquiryInstructions: string;
  formHeading: string;
  formSubtitle: string;
  submitButtonLabel: string;
  confirmationMessage: string;
  showPhoneField: boolean;
  showCompanyField: boolean;
  showBudgetField: boolean;
}

export interface NavigationFooterContent {
  brandName: string;
  brandTagline: string;
  primaryCtaLabel: string;
  navLinks: NavLinkItem[];
  footerDescription: string;
  footerSubline: string;
  footerPricingNote: string;
  footerSolutionsHeading: string;
  footerCompanyHeading: string;
  footerLinks: FooterLinkItem[];
  socialLinks: SocialLinkItem[];
}

export interface SeoSettingsContent {
  home: SeoPageMeta;
  services: SeoPageMeta;
  pricing: SeoPageMeta;
  about: SeoPageMeta;
  contact: SeoPageMeta;
  demo: SeoPageMeta;
}

export interface SiteContent {
  homepage: HomepageContent;
  marquee: MarqueeSettings;
  services: CmsServiceItem[];
  faqs: FaqItem[];
  about: AboutContent;
  contact: ContactContent;
  navigation: NavigationFooterContent;
  seo: SeoSettingsContent;
}

export type MediaCategory = 'hero' | 'logo' | 'service' | 'illustration' | 'general';

export interface MediaAssetRecord {
  id: string;
  label: string;
  category: MediaCategory;
  url: string;
  storagePath: string | null;
  altText: string;
  mimeType: string | null;
  sizeBytes: number | null;
  createdBy: string | null;
  createdAt: string;
  builtIn?: boolean;
}

export interface AdminActivityRecord {
  id: string;
  adminEmail: string;
  action: string;
  section: string;
  summary: string;
  createdAt: string;
}

export interface CmsStateResponse {
  draft: SiteContent;
  published: SiteContent;
  status: 'draft' | 'published';
  hasUnpublishedChanges: boolean;
  updatedAt: string | null;
  publishedAt: string | null;
  updatedBy: string | null;
  publishedBy: string | null;
  migrationRequired: boolean;
  source: 'supabase' | 'default';
  warning?: string;
}

