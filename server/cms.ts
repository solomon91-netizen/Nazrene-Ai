import { randomUUID } from 'node:crypto';
import {
  BUILT_IN_MEDIA_ASSETS,
  CANONICAL_SITE_CONTENT_ID,
  DEFAULT_SITE_CONTENT,
  sanitizeHref,
  sanitizeMediaUrl,
} from '../src/data/defaultSiteContent.ts';
import type {
  AboutContent,
  AboutPrincipleItem,
  AdminActivityRecord,
  CmsServiceItem,
  CmsStateResponse,
  ContactContent,
  FaqItem,
  FooterLinkItem,
  HomepageContent,
  HowItHelpsItem,
  MarqueeSettings,
  MediaAssetRecord,
  MediaCategory,
  NavigationFooterContent,
  NavLinkItem,
  SeoPageMeta,
  SeoSettingsContent,
  SiteContent,
  SocialLinkItem,
  WhyChooseItem,
  WorkflowComparisonRow,
  WorkflowStage,
} from '../src/types/nazrene.ts';
import { getSupabaseAdminClient, isSupabaseConfigured } from './supabase.ts';

const ALLOWED_IMAGE_MIME_TYPES: Record<string, string> = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/webp': 'webp',
  'image/gif': 'gif',
};

const ALLOWED_MEDIA_CATEGORIES: ReadonlySet<MediaCategory> = new Set([
  'hero',
  'logo',
  'service',
  'illustration',
  'general',
]);

const MAX_UPLOAD_BYTES = 2 * 1024 * 1024; // 2 MB
const STORAGE_BUCKET = 'site-media';

function cleanStr(val: unknown, fallback: string, maxLen = 600): string {
  if (typeof val !== 'string') return fallback;
  return val
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '')
    .trim()
    .slice(0, maxLen);
}

function cleanStrList(val: unknown, fallback: string[], maxItems = 20, maxLen = 280): string[] {
  if (!Array.isArray(val)) return fallback;
  return val
    .map((item) => cleanStr(item, '', maxLen))
    .filter(Boolean)
    .slice(0, maxItems);
}

function cleanPrice(val: unknown, fallback: number): number {
  const num = typeof val === 'number' ? val : Number(val);
  if (!Number.isFinite(num) || num < 0) return fallback;
  return Math.round(Math.min(num, 100_000_000));
}

function cleanOrder(val: unknown, fallback: number): number {
  const num = typeof val === 'number' ? val : Number(val);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(0, Math.min(999, Math.round(num)));
}

function cleanBool(val: unknown, fallback: boolean): boolean {
  return typeof val === 'boolean' ? val : fallback;
}

function makeSafeId(raw: unknown, prefix: string, idx: number): string {
  const cleaned = cleanStr(raw, '', 64).replace(/[^a-zA-Z0-9_-]/g, '');
  return cleaned || `${prefix}-${idx + 1}`;
}

function isMissingTableError(error: { code?: string; message?: string } | null | undefined): boolean {
  if (!error) return false;
  const code = (error.code || '').toUpperCase();
  const msg = (error.message || '').toLowerCase();
  return (
    code === 'PGRST205' ||
    code === '42P01' ||
    msg.includes('could not find the table') ||
    msg.includes('relation') && msg.includes('does not exist') ||
    msg.includes('schema cache')
  );
}

function verifyRasterMagicBytes(buffer: Buffer, mimeType: string): boolean {
  if (buffer.length < 12) return false;
  if (mimeType === 'image/png') {
    return (
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47
    );
  }
  if (mimeType === 'image/jpeg') {
    return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }
  if (mimeType === 'image/gif') {
    const header = buffer.subarray(0, 6).toString('ascii');
    return header === 'GIF87a' || header === 'GIF89a';
  }
  if (mimeType === 'image/webp') {
    return (
      buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buffer.subarray(8, 12).toString('ascii') === 'WEBP'
    );
  }
  return false;
}

export function sanitizeSeoMeta(raw: unknown, fallback: SeoPageMeta): SeoPageMeta {
  const obj = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  return {
    title: cleanStr(obj.title, fallback.title, 120) || fallback.title,
    description: cleanStr(obj.description, fallback.description, 320) || fallback.description,
    ogDescription: cleanStr(obj.ogDescription, fallback.ogDescription, 320) || fallback.ogDescription,
  };
}

export function validateAndSanitizeSiteContent(input: unknown): SiteContent {
  const def = DEFAULT_SITE_CONTENT;
  const root = input && typeof input === 'object' ? (input as Record<string, unknown>) : {};

  // Homepage
  const rawHome = root.homepage && typeof root.homepage === 'object'
    ? (root.homepage as Record<string, unknown>)
    : {};

  const howItHelpsItems: HowItHelpsItem[] = Array.isArray(rawHome.howItHelpsItems)
    ? rawHome.howItHelpsItems
        .slice(0, 8)
        .map((item, idx) => {
          const r = item && typeof item === 'object' ? (item as Record<string, unknown>) : {};
          return {
            id: makeSafeId(r.id, 'help', idx),
            title: cleanStr(r.title, '', 100),
            description: cleanStr(r.description, '', 420),
          };
        })
        .filter((item) => item.title.length > 0)
    : def.homepage.howItHelpsItems;

  const workflowStages: WorkflowStage[] = Array.isArray(rawHome.workflowStages)
    ? rawHome.workflowStages
        .slice(0, 8)
        .map((item, idx) => {
          const r = item && typeof item === 'object' ? (item as Record<string, unknown>) : {};
          return {
            id: makeSafeId(r.id, 'stage', idx),
            label: cleanStr(r.label, '', 80),
            description: cleanStr(r.description, '', 260),
          };
        })
        .filter((item) => item.label.length > 0)
    : def.homepage.workflowStages;

  const comparisonRows: WorkflowComparisonRow[] = Array.isArray(rawHome.comparisonRows)
    ? rawHome.comparisonRows
        .slice(0, 10)
        .map((item, idx) => {
          const r = item && typeof item === 'object' ? (item as Record<string, unknown>) : {};
          return {
            id: makeSafeId(r.id, 'cmp', idx),
            stage: cleanStr(r.stage, '', 80),
            manual: cleanStr(r.manual, '', 280),
            automated: cleanStr(r.automated, '', 280),
          };
        })
        .filter((item) => item.stage.length > 0)
    : def.homepage.comparisonRows;

  const whyChooseItems: WhyChooseItem[] = Array.isArray(rawHome.whyChooseItems)
    ? rawHome.whyChooseItems
        .slice(0, 8)
        .map((item, idx) => {
          const r = item && typeof item === 'object' ? (item as Record<string, unknown>) : {};
          return {
            id: makeSafeId(r.id, 'why', idx),
            title: cleanStr(r.title, '', 100),
            description: cleanStr(r.description, '', 420),
          };
        })
        .filter((item) => item.title.length > 0)
    : def.homepage.whyChooseItems;

  const homepage: HomepageContent = {
    heroEyebrow: cleanStr(rawHome.heroEyebrow, def.homepage.heroEyebrow, 80),
    heroHeadline: cleanStr(rawHome.heroHeadline, def.homepage.heroHeadline, 120) || def.homepage.heroHeadline,
    heroHighlight: cleanStr(rawHome.heroHighlight, def.homepage.heroHighlight, 120),
    heroSupportingText: cleanStr(rawHome.heroSupportingText, def.homepage.heroSupportingText, 480),
    heroPrimaryCtaLabel: cleanStr(rawHome.heroPrimaryCtaLabel, def.homepage.heroPrimaryCtaLabel, 50) || def.homepage.heroPrimaryCtaLabel,
    heroPrimaryCtaTo: sanitizeHref(rawHome.heroPrimaryCtaTo as string | undefined, def.homepage.heroPrimaryCtaTo),
    heroSecondaryCtaLabel: cleanStr(rawHome.heroSecondaryCtaLabel, def.homepage.heroSecondaryCtaLabel, 50),
    heroSecondaryCtaTo: sanitizeHref(rawHome.heroSecondaryCtaTo as string | undefined, def.homepage.heroSecondaryCtaTo),
    heroMediaUrl: sanitizeMediaUrl(rawHome.heroMediaUrl as string | undefined, def.homepage.heroMediaUrl),
    heroPosterUrl: sanitizeMediaUrl(rawHome.heroPosterUrl as string | undefined, def.homepage.heroPosterUrl),
    introEyebrow: cleanStr(rawHome.introEyebrow, def.homepage.introEyebrow, 80),
    introHeadline: cleanStr(rawHome.introHeadline, def.homepage.introHeadline, 160),
    introBody: cleanStr(rawHome.introBody, def.homepage.introBody, 800),
    introSubtext: cleanStr(rawHome.introSubtext, def.homepage.introSubtext, 500),
    introPoints: cleanStrList(rawHome.introPoints, def.homepage.introPoints, 8, 220),
    howItHelpsEyebrow: cleanStr(rawHome.howItHelpsEyebrow, def.homepage.howItHelpsEyebrow, 80),
    howItHelpsHeadline: cleanStr(rawHome.howItHelpsHeadline, def.homepage.howItHelpsHeadline, 160),
    howItHelpsSubtitle: cleanStr(rawHome.howItHelpsSubtitle, def.homepage.howItHelpsSubtitle, 420),
    howItHelpsItems: howItHelpsItems.length > 0 ? howItHelpsItems : def.homepage.howItHelpsItems,
    workflowEyebrow: cleanStr(rawHome.workflowEyebrow, def.homepage.workflowEyebrow, 80),
    workflowHeadline: cleanStr(rawHome.workflowHeadline, def.homepage.workflowHeadline, 160),
    workflowSupportingText: cleanStr(rawHome.workflowSupportingText, def.homepage.workflowSupportingText, 480),
    workflowStages: workflowStages.length > 0 ? workflowStages : def.homepage.workflowStages,
    workflowBenefitsHeading: cleanStr(rawHome.workflowBenefitsHeading, def.homepage.workflowBenefitsHeading, 120),
    workflowBenefits: cleanStrList(rawHome.workflowBenefits, def.homepage.workflowBenefits, 12, 220),
    comparisonHeadline: cleanStr(rawHome.comparisonHeadline, def.homepage.comparisonHeadline, 140),
    comparisonSubtitle: cleanStr(rawHome.comparisonSubtitle, def.homepage.comparisonSubtitle, 400),
    comparisonRows: comparisonRows.length > 0 ? comparisonRows : def.homepage.comparisonRows,
    servicesOverviewEyebrow: cleanStr(rawHome.servicesOverviewEyebrow, def.homepage.servicesOverviewEyebrow, 80),
    servicesOverviewHeadline: cleanStr(rawHome.servicesOverviewHeadline, def.homepage.servicesOverviewHeadline, 160),
    servicesOverviewSubtitle: cleanStr(rawHome.servicesOverviewSubtitle, def.homepage.servicesOverviewSubtitle, 420),
    whyChooseEyebrow: cleanStr(rawHome.whyChooseEyebrow, def.homepage.whyChooseEyebrow, 80),
    whyChooseHeadline: cleanStr(rawHome.whyChooseHeadline, def.homepage.whyChooseHeadline, 160),
    whyChooseSubtitle: cleanStr(rawHome.whyChooseSubtitle, def.homepage.whyChooseSubtitle, 420),
    whyChooseItems: whyChooseItems.length > 0 ? whyChooseItems : def.homepage.whyChooseItems,
    maraEyebrow: cleanStr(rawHome.maraEyebrow, def.homepage.maraEyebrow, 80),
    maraHeadline: cleanStr(rawHome.maraHeadline, def.homepage.maraHeadline, 160),
    maraDescription: cleanStr(rawHome.maraDescription, def.homepage.maraDescription, 480),
    maraHighlights: cleanStrList(rawHome.maraHighlights, def.homepage.maraHighlights, 8, 220),
    faqEyebrow: cleanStr(rawHome.faqEyebrow, def.homepage.faqEyebrow, 80),
    faqHeadline: cleanStr(rawHome.faqHeadline, def.homepage.faqHeadline, 160),
    faqSubtitle: cleanStr(rawHome.faqSubtitle, def.homepage.faqSubtitle, 400),
    pricingEyebrow: cleanStr(rawHome.pricingEyebrow, def.homepage.pricingEyebrow, 80),
    pricingHeadline: cleanStr(rawHome.pricingHeadline, def.homepage.pricingHeadline, 160),
    pricingSubtitle: cleanStr(rawHome.pricingSubtitle, def.homepage.pricingSubtitle, 420),
    pricingDisclaimer: cleanStr(rawHome.pricingDisclaimer, def.homepage.pricingDisclaimer, 600),
    finalCtaEyebrow: cleanStr(rawHome.finalCtaEyebrow, def.homepage.finalCtaEyebrow, 80),
    finalCtaHeadline: cleanStr(rawHome.finalCtaHeadline, def.homepage.finalCtaHeadline, 160),
    finalCtaBody: cleanStr(rawHome.finalCtaBody, def.homepage.finalCtaBody, 480),
    finalCtaPrimaryLabel: cleanStr(rawHome.finalCtaPrimaryLabel, def.homepage.finalCtaPrimaryLabel, 50) || def.homepage.finalCtaPrimaryLabel,
    finalCtaPrimaryTo: sanitizeHref(rawHome.finalCtaPrimaryTo as string | undefined, def.homepage.finalCtaPrimaryTo),
    finalCtaSecondaryLabel: cleanStr(rawHome.finalCtaSecondaryLabel, def.homepage.finalCtaSecondaryLabel, 50),
    finalCtaSecondaryTo: sanitizeHref(rawHome.finalCtaSecondaryTo as string | undefined, def.homepage.finalCtaSecondaryTo),
  };

  // Marquee
  const rawMarquee = root.marquee && typeof root.marquee === 'object'
    ? (root.marquee as Record<string, unknown>)
    : {};
  const marquee: MarqueeSettings = {
    enabled: cleanBool(rawMarquee.enabled, def.marquee.enabled),
    phrases: cleanStrList(rawMarquee.phrases, def.marquee.phrases, 20, 80),
  };
  if (marquee.phrases.length === 0) {
    marquee.phrases = [...def.marquee.phrases];
  }

  // Services
  const services: CmsServiceItem[] = Array.isArray(root.services)
    ? root.services
        .slice(0, 20)
        .map((item, idx) => {
          const r = item && typeof item === 'object' ? (item as Record<string, unknown>) : {};
          const fallbackSvc = def.services[idx] ?? def.services[0];
          return {
            id: makeSafeId(r.id, 'service', idx),
            code: cleanStr(r.code, String.fromCharCode(65 + (idx % 26)), 6),
            name: cleanStr(r.name, '', 140),
            shortTitle: cleanStr(r.shortTitle, '', 80) || cleanStr(r.name, '', 80),
            summary: cleanStr(r.summary, '', 600),
            idealFor: cleanStr(r.idealFor, '', 360),
            deliverables: cleanStrList(r.deliverables, [], 12, 240),
            workflowSteps: cleanStrList(r.workflowSteps, [], 8, 240),
            setupPriceNgn: cleanPrice(r.setupPriceNgn, fallbackSvc.setupPriceNgn),
            monthlyPriceNgn: cleanPrice(r.monthlyPriceNgn, fallbackSvc.monthlyPriceNgn),
            pricingDescription: cleanStr(r.pricingDescription, '', 240),
            pricingNote: cleanStr(r.pricingNote, '', 240),
            visible: cleanBool(r.visible, true),
            pricingVisible: cleanBool(r.pricingVisible, true),
            displayOrder: cleanOrder(r.displayOrder, idx + 1),
            imageUrl: sanitizeMediaUrl(r.imageUrl as string | undefined, ''),
          };
        })
        .filter((s) => s.name.length > 0)
        .sort((a, b) => a.displayOrder - b.displayOrder)
    : def.services;

  // FAQs
  const faqs: FaqItem[] = Array.isArray(root.faqs)
    ? root.faqs
        .slice(0, 40)
        .map((item, idx) => {
          const r = item && typeof item === 'object' ? (item as Record<string, unknown>) : {};
          return {
            id: makeSafeId(r.id, 'faq', idx),
            question: cleanStr(r.question, '', 240),
            answer: cleanStr(r.answer, '', 1200),
            visible: cleanBool(r.visible, true),
            order: cleanOrder(r.order, idx + 1),
          };
        })
        .filter((f) => f.question.length > 0 && f.answer.length > 0)
        .sort((a, b) => a.order - b.order)
    : def.faqs;

  // About
  const rawAbout = root.about && typeof root.about === 'object'
    ? (root.about as Record<string, unknown>)
    : {};
  const aboutPrinciples: AboutPrincipleItem[] = Array.isArray(rawAbout.principles)
    ? rawAbout.principles
        .slice(0, 8)
        .map((item, idx) => {
          const r = item && typeof item === 'object' ? (item as Record<string, unknown>) : {};
          return {
            id: makeSafeId(r.id, 'prin', idx),
            title: cleanStr(r.title, '', 100),
            description: cleanStr(r.description, '', 420),
          };
        })
        .filter((p) => p.title.length > 0)
    : def.about.principles;

  const about: AboutContent = {
    eyebrow: cleanStr(rawAbout.eyebrow, def.about.eyebrow, 80),
    headline: cleanStr(rawAbout.headline, def.about.headline, 160),
    intro: cleanStr(rawAbout.intro, def.about.intro, 800),
    positioningHeading: cleanStr(rawAbout.positioningHeading, def.about.positioningHeading, 160),
    positioningBody: cleanStr(rawAbout.positioningBody, def.about.positioningBody, 1000),
    missionHeading: cleanStr(rawAbout.missionHeading, def.about.missionHeading, 120),
    missionBody: cleanStr(rawAbout.missionBody, def.about.missionBody, 700),
    valuesHeading: cleanStr(rawAbout.valuesHeading, def.about.valuesHeading, 120),
    values: cleanStrList(rawAbout.values, def.about.values, 10, 260),
    principles: aboutPrinciples.length > 0 ? aboutPrinciples : def.about.principles,
    imageUrl: sanitizeMediaUrl(rawAbout.imageUrl as string | undefined, def.about.imageUrl),
    ctaHeading: cleanStr(rawAbout.ctaHeading, def.about.ctaHeading, 160),
    ctaBody: cleanStr(rawAbout.ctaBody, def.about.ctaBody, 400),
    ctaPrimaryLabel: cleanStr(rawAbout.ctaPrimaryLabel, def.about.ctaPrimaryLabel, 50) || def.about.ctaPrimaryLabel,
    ctaSecondaryLabel: cleanStr(rawAbout.ctaSecondaryLabel, def.about.ctaSecondaryLabel, 50) || def.about.ctaSecondaryLabel,
  };

  // Contact
  const rawContact = root.contact && typeof root.contact === 'object'
    ? (root.contact as Record<string, unknown>)
    : {};
  const contact: ContactContent = {
    eyebrow: cleanStr(rawContact.eyebrow, def.contact.eyebrow, 80),
    headline: cleanStr(rawContact.headline, def.contact.headline, 160),
    intro: cleanStr(rawContact.intro, def.contact.intro, 700),
    email: cleanStr(rawContact.email, def.contact.email, 160),
    phone: cleanStr(rawContact.phone, def.contact.phone, 80),
    location: cleanStr(rawContact.location, def.contact.location, 140),
    businessHours: cleanStr(rawContact.businessHours, def.contact.businessHours, 140),
    enquiryInstructions: cleanStr(rawContact.enquiryInstructions, def.contact.enquiryInstructions, 500),
    formHeading: cleanStr(rawContact.formHeading, def.contact.formHeading, 120),
    formSubtitle: cleanStr(rawContact.formSubtitle, def.contact.formSubtitle, 260),
    submitButtonLabel: cleanStr(rawContact.submitButtonLabel, def.contact.submitButtonLabel, 60) || def.contact.submitButtonLabel,
    confirmationMessage: cleanStr(rawContact.confirmationMessage, def.contact.confirmationMessage, 320),
    showPhoneField: cleanBool(rawContact.showPhoneField, def.contact.showPhoneField),
    showCompanyField: cleanBool(rawContact.showCompanyField, def.contact.showCompanyField),
    showBudgetField: cleanBool(rawContact.showBudgetField, def.contact.showBudgetField),
  };

  // Navigation & Footer (explicitly prevent /admin links from being published into public nav/footer)
  const rawNav = root.navigation && typeof root.navigation === 'object'
    ? (root.navigation as Record<string, unknown>)
    : {};

  const isForbiddenPublicRoute = (href: string): boolean => {
    const normalized = href.trim().toLowerCase();
    return normalized === '/admin' || normalized.startsWith('/admin/') || normalized.startsWith('/admin?');
  };

  const navLinks: NavLinkItem[] = Array.isArray(rawNav.navLinks)
    ? rawNav.navLinks
        .slice(0, 8)
        .map((item, idx) => {
          const r = item && typeof item === 'object' ? (item as Record<string, unknown>) : {};
          const safeTo = sanitizeHref(r.to as string | undefined, '/');
          return {
            id: makeSafeId(r.id, 'nav', idx),
            label: cleanStr(r.label, '', 40),
            to: isForbiddenPublicRoute(safeTo) ? '/' : safeTo,
            visible: cleanBool(r.visible, true),
          };
        })
        .filter((n) => n.label.length > 0 && !isForbiddenPublicRoute(n.to))
    : def.navigation.navLinks;

  const footerLinks: FooterLinkItem[] = Array.isArray(rawNav.footerLinks)
    ? rawNav.footerLinks
        .slice(0, 16)
        .map((item, idx) => {
          const r = item && typeof item === 'object' ? (item as Record<string, unknown>) : {};
          const safeTo = sanitizeHref(r.to as string | undefined, '/');
          return {
            id: makeSafeId(r.id, 'ft', idx),
            label: cleanStr(r.label, '', 50),
            to: isForbiddenPublicRoute(safeTo) ? '/' : safeTo,
            column: (r.column === 'company' ? 'company' : 'solutions') as FooterLinkItem['column'],
            visible: cleanBool(r.visible, true),
          };
        })
        .filter((f) => f.label.length > 0 && !isForbiddenPublicRoute(f.to))
    : def.navigation.footerLinks;

  const socialLinks: SocialLinkItem[] = Array.isArray(rawNav.socialLinks)
    ? rawNav.socialLinks
        .slice(0, 8)
        .map((item, idx) => {
          const r = item && typeof item === 'object' ? (item as Record<string, unknown>) : {};
          const safeUrl = sanitizeHref(r.url as string | undefined, '');
          return {
            id: makeSafeId(r.id, 'soc', idx),
            platform: cleanStr(r.platform, '', 40),
            url: safeUrl,
            visible: cleanBool(r.visible, true),
          };
        })
        .filter((s) => s.platform.length > 0 && s.url.length > 0)
    : def.navigation.socialLinks;

  const navigation: NavigationFooterContent = {
    brandName: cleanStr(rawNav.brandName, def.navigation.brandName, 50) || def.navigation.brandName,
    brandTagline: cleanStr(rawNav.brandTagline, def.navigation.brandTagline, 100),
    primaryCtaLabel: cleanStr(rawNav.primaryCtaLabel, def.navigation.primaryCtaLabel, 40) || def.navigation.primaryCtaLabel,
    navLinks: navLinks.length > 0 ? navLinks : def.navigation.navLinks,
    footerDescription: cleanStr(rawNav.footerDescription, def.navigation.footerDescription, 420),
    footerSubline: cleanStr(rawNav.footerSubline, def.navigation.footerSubline, 180),
    footerPricingNote: cleanStr(rawNav.footerPricingNote, def.navigation.footerPricingNote, 260),
    footerSolutionsHeading: cleanStr(rawNav.footerSolutionsHeading, def.navigation.footerSolutionsHeading, 50) || def.navigation.footerSolutionsHeading,
    footerCompanyHeading: cleanStr(rawNav.footerCompanyHeading, def.navigation.footerCompanyHeading, 50) || def.navigation.footerCompanyHeading,
    footerLinks: footerLinks.length > 0 ? footerLinks : def.navigation.footerLinks,
    socialLinks,
  };

  // SEO
  const rawSeo = root.seo && typeof root.seo === 'object'
    ? (root.seo as Record<string, unknown>)
    : {};
  const seo: SeoSettingsContent = {
    home: sanitizeSeoMeta(rawSeo.home, def.seo.home),
    services: sanitizeSeoMeta(rawSeo.services, def.seo.services),
    pricing: sanitizeSeoMeta(rawSeo.pricing, def.seo.pricing),
    about: sanitizeSeoMeta(rawSeo.about, def.seo.about),
    contact: sanitizeSeoMeta(rawSeo.contact, def.seo.contact),
    demo: sanitizeSeoMeta(rawSeo.demo, def.seo.demo),
  };

  return {
    homepage,
    marquee,
    services: services.length > 0 ? services : def.services,
    faqs,
    about,
    contact,
    navigation,
    seo,
  };
}

export async function logAdminActivity(params: {
  adminEmail: string;
  action: string;
  section: string;
  summary: string;
}): Promise<void> {
  if (!isSupabaseConfigured()) return;
  const supabase = getSupabaseAdminClient();
  if (!supabase) return;
  try {
    await supabase.from('admin_activity_logs').insert({
      admin_email: cleanStr(params.adminEmail, 'admin', 160),
      action: cleanStr(params.action, 'update', 60),
      section: cleanStr(params.section, 'general', 60),
      summary: cleanStr(params.summary, '', 260),
    });
  } catch {
    // Non-blocking audit log write
  }
}

export async function getAdminActivity(limit = 20): Promise<{
  logs: AdminActivityRecord[];
  migrationRequired: boolean;
}> {
  if (!isSupabaseConfigured()) {
    return { logs: [], migrationRequired: false };
  }
  const supabase = getSupabaseAdminClient();
  if (!supabase) return { logs: [], migrationRequired: false };

  const { data, error } = await supabase
    .from('admin_activity_logs')
    .select('id, admin_email, action, section, summary, created_at')
    .order('created_at', { ascending: false })
    .limit(Math.min(Math.max(limit, 1), 100));

  if (error) {
    if (isMissingTableError(error)) {
      return { logs: [], migrationRequired: true };
    }
    return { logs: [], migrationRequired: false };
  }

  return {
    logs: (data ?? []).map((row) => ({
      id: String(row.id),
      adminEmail: String(row.admin_email ?? ''),
      action: String(row.action ?? ''),
      section: String(row.section ?? ''),
      summary: String(row.summary ?? ''),
      createdAt: String(row.created_at ?? ''),
    })),
    migrationRequired: false,
  };
}

export async function getPublicSiteContent(): Promise<{
  content: SiteContent;
  source: 'supabase' | 'default';
  publishedAt: string | null;
}> {
  if (!isSupabaseConfigured()) {
    return { content: DEFAULT_SITE_CONTENT, source: 'default', publishedAt: null };
  }
  const supabase = getSupabaseAdminClient();
  if (!supabase) {
    return { content: DEFAULT_SITE_CONTENT, source: 'default', publishedAt: null };
  }

  try {
    const { data, error } = await supabase
      .from('site_content')
      .select('published_content, published_at')
      .eq('id', CANONICAL_SITE_CONTENT_ID)
      .maybeSingle();

    if (error || !data || !data.published_content) {
      return { content: DEFAULT_SITE_CONTENT, source: 'default', publishedAt: null };
    }

    return {
      content: validateAndSanitizeSiteContent(data.published_content),
      source: 'supabase',
      publishedAt: data.published_at ? String(data.published_at) : null,
    };
  } catch {
    return { content: DEFAULT_SITE_CONTENT, source: 'default', publishedAt: null };
  }
}

export async function getAdminCmsState(): Promise<CmsStateResponse> {
  if (!isSupabaseConfigured()) {
    return {
      draft: DEFAULT_SITE_CONTENT,
      published: DEFAULT_SITE_CONTENT,
      status: 'published',
      hasUnpublishedChanges: false,
      updatedAt: null,
      publishedAt: null,
      updatedBy: null,
      publishedBy: null,
      migrationRequired: false,
      source: 'default',
      warning: 'Supabase is not configured. Showing default built-in website content.',
    };
  }

  const supabase = getSupabaseAdminClient();
  if (!supabase) {
    return {
      draft: DEFAULT_SITE_CONTENT,
      published: DEFAULT_SITE_CONTENT,
      status: 'published',
      hasUnpublishedChanges: false,
      updatedAt: null,
      publishedAt: null,
      updatedBy: null,
      publishedBy: null,
      migrationRequired: false,
      source: 'default',
      warning: 'Supabase client unavailable.',
    };
  }

  const { data, error } = await supabase
    .from('site_content')
    .select('draft_content, published_content, status, updated_by, published_by, updated_at, published_at')
    .eq('id', CANONICAL_SITE_CONTENT_ID)
    .maybeSingle();

  if (error) {
    const missing = isMissingTableError(error);
    return {
      draft: DEFAULT_SITE_CONTENT,
      published: DEFAULT_SITE_CONTENT,
      status: 'published',
      hasUnpublishedChanges: false,
      updatedAt: null,
      publishedAt: null,
      updatedBy: null,
      publishedBy: null,
      migrationRequired: missing,
      source: 'default',
      warning: missing
        ? 'Run supabase/migrations/20261218_cms_schema.sql in your Supabase SQL Editor to enable persistent CMS saving and publishing.'
        : error.message,
    };
  }

  if (!data) {
    return {
      draft: DEFAULT_SITE_CONTENT,
      published: DEFAULT_SITE_CONTENT,
      status: 'published',
      hasUnpublishedChanges: false,
      updatedAt: null,
      publishedAt: null,
      updatedBy: null,
      publishedBy: null,
      migrationRequired: false,
      source: 'default',
      warning: 'No saved CMS record yet. Saving a draft or publishing will initialize public.site_content.',
    };
  }

  const draft = validateAndSanitizeSiteContent(data.draft_content);
  const published = validateAndSanitizeSiteContent(data.published_content);
  const hasUnpublishedChanges = JSON.stringify(draft) !== JSON.stringify(published);

  return {
    draft,
    published,
    status: data.status === 'draft' || hasUnpublishedChanges ? 'draft' : 'published',
    hasUnpublishedChanges,
    updatedAt: data.updated_at ? String(data.updated_at) : null,
    publishedAt: data.published_at ? String(data.published_at) : null,
    updatedBy: data.updated_by ? String(data.updated_by) : null,
    publishedBy: data.published_by ? String(data.published_by) : null,
    migrationRequired: false,
    source: 'supabase',
  };
}

export async function saveCmsDraft(params: {
  content: unknown;
  adminEmail: string;
  section?: string;
}): Promise<{ ok: boolean; state?: CmsStateResponse; error?: string; migrationRequired?: boolean }> {
  if (!isSupabaseConfigured()) {
    return {
      ok: false,
      error: 'Supabase is not configured. Add a valid SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.',
    };
  }
  const supabase = getSupabaseAdminClient();
  if (!supabase) {
    return { ok: false, error: 'Supabase admin client unavailable.' };
  }

  const sanitizedDraft = validateAndSanitizeSiteContent(params.content);
  const existing = await supabase
    .from('site_content')
    .select('published_content, published_at, published_by')
    .eq('id', CANONICAL_SITE_CONTENT_ID)
    .maybeSingle();

  if (existing.error && isMissingTableError(existing.error)) {
    return {
      ok: false,
      migrationRequired: true,
      error:
        'Table public.site_content does not exist yet. Run supabase/migrations/20261218_cms_schema.sql in Supabase SQL Editor.',
    };
  }

  const publishedContent = existing.data?.published_content
    ? validateAndSanitizeSiteContent(existing.data.published_content)
    : DEFAULT_SITE_CONTENT;

  const { error } = await supabase.from('site_content').upsert(
    {
      id: CANONICAL_SITE_CONTENT_ID,
      draft_content: sanitizedDraft,
      published_content: publishedContent,
      status: 'draft',
      updated_by: params.adminEmail,
      updated_at: new Date().toISOString(),
      published_at: existing.data?.published_at ?? null,
      published_by: existing.data?.published_by ?? null,
    },
    { onConflict: 'id' }
  );

  if (error) {
    return {
      ok: false,
      migrationRequired: isMissingTableError(error),
      error: isMissingTableError(error)
        ? 'Run supabase/migrations/20261218_cms_schema.sql in Supabase SQL Editor to enable saving.'
        : error.message,
    };
  }

  await logAdminActivity({
    adminEmail: params.adminEmail,
    action: 'save_draft',
    section: params.section || 'content',
    summary: `Saved draft changes${params.section ? ` in ${params.section}` : ''}.`,
  });

  const state = await getAdminCmsState();
  return { ok: true, state };
}

export async function publishCmsContent(params: {
  adminEmail: string;
  content?: unknown;
  section?: string;
}): Promise<{ ok: boolean; state?: CmsStateResponse; error?: string; migrationRequired?: boolean }> {
  if (!isSupabaseConfigured()) {
    return {
      ok: false,
      error: 'Supabase is not configured. Add a valid SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.',
    };
  }
  const supabase = getSupabaseAdminClient();
  if (!supabase) {
    return { ok: false, error: 'Supabase admin client unavailable.' };
  }

  let contentToPublish: SiteContent;
  if (params.content) {
    contentToPublish = validateAndSanitizeSiteContent(params.content);
  } else {
    const existing = await supabase
      .from('site_content')
      .select('draft_content')
      .eq('id', CANONICAL_SITE_CONTENT_ID)
      .maybeSingle();
    if (existing.error && isMissingTableError(existing.error)) {
      return {
        ok: false,
        migrationRequired: true,
        error:
          'Table public.site_content does not exist yet. Run supabase/migrations/20261218_cms_schema.sql in Supabase SQL Editor.',
      };
    }
    contentToPublish = existing.data?.draft_content
      ? validateAndSanitizeSiteContent(existing.data.draft_content)
      : DEFAULT_SITE_CONTENT;
  }

  const nowIso = new Date().toISOString();
  const { error } = await supabase.from('site_content').upsert(
    {
      id: CANONICAL_SITE_CONTENT_ID,
      draft_content: contentToPublish,
      published_content: contentToPublish,
      status: 'published',
      updated_by: params.adminEmail,
      published_by: params.adminEmail,
      updated_at: nowIso,
      published_at: nowIso,
    },
    { onConflict: 'id' }
  );

  if (error) {
    return {
      ok: false,
      migrationRequired: isMissingTableError(error),
      error: isMissingTableError(error)
        ? 'Run supabase/migrations/20261218_cms_schema.sql in Supabase SQL Editor to enable publishing.'
        : error.message,
    };
  }

  await logAdminActivity({
    adminEmail: params.adminEmail,
    action: 'publish',
    section: params.section || 'website',
    summary: `Published website content${params.section ? ` (${params.section})` : ''}.`,
  });

  const state = await getAdminCmsState();
  return { ok: true, state };
}

export async function discardCmsDraft(
  adminEmail: string
): Promise<{ ok: boolean; state?: CmsStateResponse; error?: string; migrationRequired?: boolean }> {
  if (!isSupabaseConfigured()) {
    return { ok: false, error: 'Supabase is not configured.' };
  }
  const supabase = getSupabaseAdminClient();
  if (!supabase) return { ok: false, error: 'Supabase admin client unavailable.' };

  const existing = await supabase
    .from('site_content')
    .select('published_content')
    .eq('id', CANONICAL_SITE_CONTENT_ID)
    .maybeSingle();

  if (existing.error) {
    return {
      ok: false,
      migrationRequired: isMissingTableError(existing.error),
      error: existing.error.message,
    };
  }

  const publishedContent = existing.data?.published_content
    ? validateAndSanitizeSiteContent(existing.data.published_content)
    : DEFAULT_SITE_CONTENT;

  const { error } = await supabase
    .from('site_content')
    .update({
      draft_content: publishedContent,
      status: 'published',
      updated_by: adminEmail,
      updated_at: new Date().toISOString(),
    })
    .eq('id', CANONICAL_SITE_CONTENT_ID);

  if (error) {
    return { ok: false, error: error.message };
  }

  await logAdminActivity({
    adminEmail,
    action: 'discard_draft',
    section: 'website',
    summary: 'Reverted unpublished draft changes back to published version.',
  });

  const state = await getAdminCmsState();
  return { ok: true, state };
}

export async function listMediaAssets(): Promise<{
  assets: MediaAssetRecord[];
  migrationRequired: boolean;
  warning?: string;
}> {
  if (!isSupabaseConfigured()) {
    return {
      assets: BUILT_IN_MEDIA_ASSETS,
      migrationRequired: false,
      warning: 'Showing built-in assets. Configure Supabase to upload and persist custom media.',
    };
  }
  const supabase = getSupabaseAdminClient();
  if (!supabase) {
    return { assets: BUILT_IN_MEDIA_ASSETS, migrationRequired: false };
  }

  const { data, error } = await supabase
    .from('media_assets')
    .select('id, label, category, url, storage_path, alt_text, mime_type, size_bytes, created_by, created_at')
    .order('created_at', { ascending: false });

  if (error) {
    const missing = isMissingTableError(error);
    return {
      assets: BUILT_IN_MEDIA_ASSETS,
      migrationRequired: missing,
      warning: missing
        ? 'Run supabase/migrations/20261218_cms_schema.sql to store uploaded media records.'
        : error.message,
    };
  }

  const uploaded: MediaAssetRecord[] = (data ?? []).map((row) => ({
    id: String(row.id),
    label: String(row.label ?? 'Asset'),
    category: ALLOWED_MEDIA_CATEGORIES.has(row.category as MediaCategory)
      ? (row.category as MediaCategory)
      : 'general',
    url: sanitizeMediaUrl(row.url ? String(row.url) : '', ''),
    storagePath: row.storage_path ? String(row.storage_path) : null,
    altText: String(row.alt_text ?? ''),
    mimeType: row.mime_type ? String(row.mime_type) : null,
    sizeBytes: typeof row.size_bytes === 'number' ? row.size_bytes : null,
    createdBy: row.created_by ? String(row.created_by) : null,
    createdAt: String(row.created_at ?? ''),
    builtIn: false,
  }));

  return {
    assets: [...uploaded, ...BUILT_IN_MEDIA_ASSETS],
    migrationRequired: false,
  };
}

export async function uploadMediaAsset(params: {
  label: string;
  category: MediaCategory;
  altText: string;
  mimeType: string;
  base64Data: string;
  adminEmail: string;
}): Promise<{ ok: boolean; asset?: MediaAssetRecord; error?: string; migrationRequired?: boolean }> {
  if (!isSupabaseConfigured()) {
    return { ok: false, error: 'Supabase is not configured for media uploads.' };
  }
  const supabase = getSupabaseAdminClient();
  if (!supabase) return { ok: false, error: 'Supabase admin client unavailable.' };

  const mimeType = params.mimeType.trim().toLowerCase();
  const ext = ALLOWED_IMAGE_MIME_TYPES[mimeType];
  if (!ext) {
    return {
      ok: false,
      error: 'Only PNG, JPEG, WebP, or GIF image uploads are supported for security.',
    };
  }

  const cleanedBase64 = params.base64Data.replace(/^data:[^;]+;base64,/, '').trim();
  const buffer = Buffer.from(cleanedBase64, 'base64');
  if (buffer.length === 0 || buffer.length > MAX_UPLOAD_BYTES) {
    return {
      ok: false,
      error: 'Image size must be between 1 byte and 2 MB.',
    };
  }

  if (!verifyRasterMagicBytes(buffer, mimeType)) {
    return {
      ok: false,
      error: 'Uploaded file contents do not match the declared image format.',
    };
  }

  const safeCategory: MediaCategory = ALLOWED_MEDIA_CATEGORIES.has(params.category)
    ? params.category
    : 'general';
  const storagePath = `${safeCategory}/${randomUUID()}.${ext}`;

  const uploadRes = await supabase.storage.from(STORAGE_BUCKET).upload(storagePath, buffer, {
    contentType: mimeType,
    cacheControl: '3600',
    upsert: false,
  });

  if (uploadRes.error) {
    return {
      ok: false,
      error: `Storage upload failed: ${uploadRes.error.message}. Ensure the 'site-media' bucket exists (see migration SQL).`,
    };
  }

  const { data: pubData } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(storagePath);
  const publicUrl = pubData.publicUrl;

  const insertRes = await supabase
    .from('media_assets')
    .insert({
      label: cleanStr(params.label, 'Uploaded Image', 120) || 'Uploaded Image',
      category: safeCategory,
      url: publicUrl,
      storage_path: storagePath,
      alt_text: cleanStr(params.altText, '', 240),
      mime_type: mimeType,
      size_bytes: buffer.length,
      created_by: params.adminEmail,
    })
    .select('id, label, category, url, storage_path, alt_text, mime_type, size_bytes, created_by, created_at')
    .single();

  if (insertRes.error) {
    // Clean up uploaded object if DB insert failed
    await supabase.storage.from(STORAGE_BUCKET).remove([storagePath]).catch(() => {});
    return {
      ok: false,
      migrationRequired: isMissingTableError(insertRes.error),
      error: isMissingTableError(insertRes.error)
        ? 'Run supabase/migrations/20261218_cms_schema.sql in Supabase SQL Editor.'
        : insertRes.error.message,
    };
  }

  await logAdminActivity({
    adminEmail: params.adminEmail,
    action: 'upload_media',
    section: 'media',
    summary: `Uploaded "${insertRes.data.label}" (${safeCategory}).`,
  });

  return {
    ok: true,
    asset: {
      id: String(insertRes.data.id),
      label: String(insertRes.data.label),
      category: safeCategory,
      url: String(insertRes.data.url),
      storagePath: insertRes.data.storage_path ? String(insertRes.data.storage_path) : null,
      altText: String(insertRes.data.alt_text ?? ''),
      mimeType: insertRes.data.mime_type ? String(insertRes.data.mime_type) : null,
      sizeBytes: typeof insertRes.data.size_bytes === 'number' ? insertRes.data.size_bytes : null,
      createdBy: insertRes.data.created_by ? String(insertRes.data.created_by) : null,
      createdAt: String(insertRes.data.created_at),
      builtIn: false,
    },
  };
}

export async function registerExternalMediaAsset(params: {
  label: string;
  category: MediaCategory;
  url: string;
  altText: string;
  adminEmail: string;
}): Promise<{ ok: boolean; asset?: MediaAssetRecord; error?: string; migrationRequired?: boolean }> {
  const safeUrl = sanitizeMediaUrl(params.url, '');
  if (!safeUrl) {
    return { ok: false, error: 'Enter a valid https://, http://, or relative / image path.' };
  }
  if (!isSupabaseConfigured()) {
    return { ok: false, error: 'Supabase is not configured.' };
  }
  const supabase = getSupabaseAdminClient();
  if (!supabase) return { ok: false, error: 'Supabase admin client unavailable.' };

  const safeCategory: MediaCategory = ALLOWED_MEDIA_CATEGORIES.has(params.category)
    ? params.category
    : 'general';

  const insertRes = await supabase
    .from('media_assets')
    .insert({
      label: cleanStr(params.label, 'Linked Asset', 120) || 'Linked Asset',
      category: safeCategory,
      url: safeUrl,
      storage_path: null,
      alt_text: cleanStr(params.altText, '', 240),
      mime_type: null,
      size_bytes: null,
      created_by: params.adminEmail,
    })
    .select('id, label, category, url, storage_path, alt_text, mime_type, size_bytes, created_by, created_at')
    .single();

  if (insertRes.error) {
    return {
      ok: false,
      migrationRequired: isMissingTableError(insertRes.error),
      error: isMissingTableError(insertRes.error)
        ? 'Run supabase/migrations/20261218_cms_schema.sql in Supabase SQL Editor.'
        : insertRes.error.message,
    };
  }

  await logAdminActivity({
    adminEmail: params.adminEmail,
    action: 'register_media',
    section: 'media',
    summary: `Added linked asset "${insertRes.data.label}".`,
  });

  return {
    ok: true,
    asset: {
      id: String(insertRes.data.id),
      label: String(insertRes.data.label),
      category: safeCategory,
      url: String(insertRes.data.url),
      storagePath: null,
      altText: String(insertRes.data.alt_text ?? ''),
      mimeType: null,
      sizeBytes: null,
      createdBy: insertRes.data.created_by ? String(insertRes.data.created_by) : null,
      createdAt: String(insertRes.data.created_at),
      builtIn: false,
    },
  };
}

export async function deleteMediaAsset(
  id: string,
  adminEmail: string
): Promise<{ ok: boolean; error?: string }> {
  if (!isSupabaseConfigured()) {
    return { ok: false, error: 'Supabase is not configured.' };
  }
  const supabase = getSupabaseAdminClient();
  if (!supabase) return { ok: false, error: 'Supabase admin client unavailable.' };

  const existing = await supabase
    .from('media_assets')
    .select('id, label, storage_path')
    .eq('id', id)
    .maybeSingle();

  if (existing.error) {
    return { ok: false, error: existing.error.message };
  }
  if (!existing.data) {
    return { ok: false, error: 'Media asset not found.' };
  }

  if (existing.data.storage_path) {
    await supabase.storage
      .from(STORAGE_BUCKET)
      .remove([String(existing.data.storage_path)])
      .catch(() => {});
  }

  const delRes = await supabase.from('media_assets').delete().eq('id', id);
  if (delRes.error) {
    return { ok: false, error: delRes.error.message };
  }

  await logAdminActivity({
    adminEmail,
    action: 'delete_media',
    section: 'media',
    summary: `Removed media asset "${existing.data.label}".`,
  });

  return { ok: true };
}
