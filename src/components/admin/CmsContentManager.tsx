import { useState, type ReactNode } from 'react';
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Eye,
  Plus,
  RotateCcw,
  Save,
  Send,
  Trash2,
} from 'lucide-react';
import type {
  CmsServiceItem,
  CmsStateResponse,
  FaqItem,
  FooterLinkItem,
  NavLinkItem,
  SeoPageMeta,
  SiteContent,
  SocialLinkItem,
} from '../../types/nazrene.ts';

export type ContentSectionKey =
  | 'homepage'
  | 'services'
  | 'pricing'
  | 'about'
  | 'contact'
  | 'navigation'
  | 'faq'
  | 'marquee'
  | 'seo';

const SECTION_TABS: Array<{ id: ContentSectionKey; label: string }> = [
  { id: 'homepage', label: 'Homepage' },
  { id: 'services', label: 'Services' },
  { id: 'pricing', label: 'Pricing' },
  { id: 'about', label: 'About' },
  { id: 'contact', label: 'Contact' },
  { id: 'navigation', label: 'Navigation & Footer' },
  { id: 'faq', label: 'FAQ Manager' },
  { id: 'marquee', label: 'Marquee Manager' },
  { id: 'seo', label: 'SEO Settings' },
];

interface CmsContentManagerProps {
  draft: SiteContent;
  activeSection: ContentSectionKey;
  cmsState: CmsStateResponse | null;
  saving: boolean;
  publishing: boolean;
  feedback: { type: 'success' | 'error'; text: string } | null;
  onChangeSection: (section: ContentSectionKey) => void;
  onChangeDraft: (next: SiteContent) => void;
  onSaveDraft: (section: string) => void;
  onPublish: (section: string) => void;
  onDiscard: () => void;
  onOpenPreview: (page?: string) => void;
}

function FieldLabel({ label, hint }: { label: string; hint?: string }) {
  return (
    <div className="mb-1.5">
      <label className="block text-xs font-bold text-[#242421]">{label}</label>
      {hint && <p className="text-[11px] text-[#3B4732]">{hint}</p>}
    </div>
  );
}

const INPUT_CLASS =
  'w-full px-3.5 py-2.5 text-sm bg-[#F8F5EF] border border-[#DCD6CC] rounded-lg text-[#242421] focus:outline-none focus:bg-[#FFFFFF] focus:border-[#B96850]';

function Card({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  return (
    <div className="rounded-xl border border-[#DCD6CC] bg-[#FFFFFF] p-5 sm:p-6 space-y-5">
      <div className="border-b border-[#DCD6CC] pb-3">
        <h3 className="text-base font-extrabold text-[#242421]">{title}</h3>
        {description && <p className="text-xs text-[#3B4732] mt-0.5 font-semibold">{description}</p>}
      </div>
      {children}
    </div>
  );
}

function StringListEditor({
  items,
  label,
  addLabel,
  placeholder,
  onChange,
}: {
  items: string[];
  label: string;
  addLabel: string;
  placeholder: string;
  onChange: (next: string[]) => void;
}) {
  return (
    <div className="space-y-2.5">
      <FieldLabel label={label} />
      {items.map((item, idx) => (
        <div key={idx} className="flex items-center gap-2">
          <input
            type="text"
            value={item}
            onChange={(e) => {
              const copy = [...items];
              copy[idx] = e.target.value;
              onChange(copy);
            }}
            placeholder={placeholder}
            className={INPUT_CLASS}
          />
          <button
            type="button"
            aria-label="Remove item"
            onClick={() => onChange(items.filter((_, i) => i !== idx))}
            className="p-2.5 rounded-lg border border-[#DCD6CC] text-[#3B4732] hover:text-[#B96850] hover:border-[#B96850] cursor-pointer shrink-0"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={() => onChange([...items, ''])}
        className="inline-flex items-center gap-1.5 text-xs font-bold text-[#B96850] hover:text-[#242421] cursor-pointer pt-1"
      >
        <Plus className="w-3.5 h-3.5" />
        <span>{addLabel}</span>
      </button>
    </div>
  );
}

export function CmsContentManager({
  draft,
  activeSection,
  cmsState,
  saving,
  publishing,
  feedback,
  onChangeSection,
  onChangeDraft,
  onSaveDraft,
  onPublish,
  onDiscard,
  onOpenPreview,
}: CmsContentManagerProps) {
  const [confirmDiscard, setConfirmDiscard] = useState(false);

  const hp = draft.homepage;
  const updateHome = (patch: Partial<SiteContent['homepage']>) =>
    onChangeDraft({ ...draft, homepage: { ...hp, ...patch } });

  const updateService = (index: number, patch: Partial<CmsServiceItem>) => {
    const next = [...draft.services];
    next[index] = { ...next[index], ...patch };
    onChangeDraft({ ...draft, services: next });
  };

  const moveService = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= draft.services.length) return;
    const next = [...draft.services];
    [next[index], next[target]] = [next[target], next[index]];
    onChangeDraft({
      ...draft,
      services: next.map((s, i) => ({ ...s, displayOrder: i + 1 })),
    });
  };

  const updateFaq = (index: number, patch: Partial<FaqItem>) => {
    const next = [...draft.faqs];
    next[index] = { ...next[index], ...patch };
    onChangeDraft({ ...draft, faqs: next });
  };

  const moveFaq = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= draft.faqs.length) return;
    const next = [...draft.faqs];
    [next[index], next[target]] = [next[target], next[index]];
    onChangeDraft({
      ...draft,
      faqs: next.map((f, i) => ({ ...f, order: i + 1 })),
    });
  };

  const updateSeoPage = (page: keyof SiteContent['seo'], patch: Partial<SeoPageMeta>) => {
    onChangeDraft({
      ...draft,
      seo: {
        ...draft.seo,
        [page]: { ...draft.seo[page], ...patch },
      },
    });
  };

  return (
    <div className="space-y-6">
      {/* Sticky Save / Publish Action Bar */}
      <div className="sticky top-0 z-20 rounded-xl border border-[#DCD6CC] bg-[#FFFFFF]/95 backdrop-blur-md p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-sm">
        <div className="space-y-0.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="text-sm font-extrabold text-[#242421]">Website Content Manager</h2>
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#B96850]">
              {cmsState?.hasUnpublishedChanges ? 'Unpublished Draft' : 'Live Synced'}
            </span>
          </div>
          <p className="text-xs text-[#3B4732] font-semibold">
            Save edits as a draft to preview safely before publishing live to the public website.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {confirmDiscard ? (
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-[#B96850]">Discard edits?</span>
              <button
                type="button"
                onClick={() => {
                  setConfirmDiscard(false);
                  onDiscard();
                }}
                className="px-3 py-2 rounded-lg bg-[#B96850] text-[#F8F5EF] text-xs font-bold cursor-pointer"
              >
                Confirm
              </button>
              <button
                type="button"
                onClick={() => setConfirmDiscard(false)}
                className="px-3 py-2 rounded-lg border border-[#DCD6CC] text-xs font-bold text-[#242421] cursor-pointer"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmDiscard(true)}
              disabled={saving || publishing}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#DCD6CC] bg-[#FFFFFF] hover:border-[#242421] text-xs font-bold text-[#2B2B27] whitespace-nowrap cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Discard</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => onOpenPreview(activeSection === 'about' || activeSection === 'contact' || activeSection === 'services' || activeSection === 'pricing' ? activeSection : 'home')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#DCD6CC] bg-[#F8F5EF] hover:border-[#242421] text-xs font-bold text-[#242421] whitespace-nowrap cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Preview</span>
          </button>

          <button
            type="button"
            disabled={saving || publishing}
            onClick={() => onSaveDraft(activeSection)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#242421] hover:bg-[#3A3A35] disabled:bg-[#DCD6CC] text-xs font-bold text-[#F8F5EF] whitespace-nowrap cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{saving ? 'Saving…' : 'Save Draft'}</span>
          </button>

          <button
            type="button"
            disabled={saving || publishing}
            onClick={() => onPublish(activeSection)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#B96850] hover:bg-[#A3553E] disabled:bg-[#DCD6CC] text-xs font-bold text-[#F8F5EF] whitespace-nowrap cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
            <span>{publishing ? 'Publishing…' : 'Publish Live'}</span>
          </button>
        </div>
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div
          role={feedback.type === 'error' ? 'alert' : 'status'}
          className={`rounded-xl border p-4 flex items-start gap-3 text-xs font-medium ${
            feedback.type === 'error'
              ? 'border-[#B96850] bg-[#FFFFFF] text-[#242421]'
              : 'border-[#A7B29B] bg-[#F8F5EF] text-[#242421]'
          }`}
        >
          {feedback.type === 'error' ? (
            <AlertCircle className="w-4 h-4 text-[#B96850] shrink-0 mt-0.5" />
          ) : (
            <CheckCircle2 className="w-4 h-4 text-[#3B4732] shrink-0 mt-0.5" />
          )}
          <span className="leading-relaxed">{feedback.text}</span>
        </div>
      )}

      {/* Sub-navigation tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#DCD6CC] pb-3">
        {SECTION_TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => onChangeSection(tab.id)}
            className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeSection === tab.id
                ? 'bg-[#242421] text-[#F8F5EF]'
                : 'bg-[#FFFFFF] border border-[#DCD6CC] text-[#2B2B27] hover:border-[#242421] hover:text-[#242421]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* ---------------------------- HOMEPAGE ---------------------------- */}
      {activeSection === 'homepage' && (
        <div className="space-y-6">
          <Card title="Hero Section" description="Main headline, supporting copy, buttons, and background media.">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <FieldLabel label="Eyebrow Label" />
                <input
                  type="text"
                  value={hp.heroEyebrow}
                  onChange={(e) => updateHome({ heroEyebrow: e.target.value })}
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <FieldLabel label="Hero Headline" />
                <input
                  type="text"
                  value={hp.heroHeadline}
                  onChange={(e) => updateHome({ heroHeadline: e.target.value })}
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <FieldLabel label="Highlighted Second Line" />
                <input
                  type="text"
                  value={hp.heroHighlight}
                  onChange={(e) => updateHome({ heroHighlight: e.target.value })}
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <FieldLabel label="Hero Video / Image URL" hint="Supports MP4 or image path" />
                <input
                  type="text"
                  value={hp.heroMediaUrl}
                  onChange={(e) => updateHome({ heroMediaUrl: e.target.value })}
                  className={INPUT_CLASS}
                />
              </div>
            </div>
            <div>
              <FieldLabel label="Supporting Text" />
              <textarea
                rows={3}
                value={hp.heroSupportingText}
                onChange={(e) => updateHome({ heroSupportingText: e.target.value })}
                className={INPUT_CLASS}
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <FieldLabel label="Primary Button Label" />
                <input
                  type="text"
                  value={hp.heroPrimaryCtaLabel}
                  onChange={(e) => updateHome({ heroPrimaryCtaLabel: e.target.value })}
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <FieldLabel label="Primary Button Destination" />
                <input
                  type="text"
                  value={hp.heroPrimaryCtaTo}
                  onChange={(e) => updateHome({ heroPrimaryCtaTo: e.target.value })}
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <FieldLabel label="Secondary Button Label" />
                <input
                  type="text"
                  value={hp.heroSecondaryCtaLabel}
                  onChange={(e) => updateHome({ heroSecondaryCtaLabel: e.target.value })}
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <FieldLabel label="Secondary Button Destination" />
                <input
                  type="text"
                  value={hp.heroSecondaryCtaTo}
                  onChange={(e) => updateHome({ heroSecondaryCtaTo: e.target.value })}
                  className={INPUT_CLASS}
                />
              </div>
            </div>
          </Card>

          <Card title="Introduction & How We Help">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <FieldLabel label="Intro Eyebrow" />
                <input
                  type="text"
                  value={hp.introEyebrow}
                  onChange={(e) => updateHome({ introEyebrow: e.target.value })}
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <FieldLabel label="Intro Headline" />
                <input
                  type="text"
                  value={hp.introHeadline}
                  onChange={(e) => updateHome({ introHeadline: e.target.value })}
                  className={INPUT_CLASS}
                />
              </div>
            </div>
            <div>
              <FieldLabel label="Intro Body" />
              <textarea
                rows={3}
                value={hp.introBody}
                onChange={(e) => updateHome({ introBody: e.target.value })}
                className={INPUT_CLASS}
              />
            </div>
            <StringListEditor
              label="Intro Highlights"
              items={hp.introPoints}
              addLabel="Add Highlight"
              placeholder="Practical business benefit..."
              onChange={(introPoints) => updateHome({ introPoints })}
            />
          </Card>

          <Card title="Workflow Section & Business Benefits" description="Avoid inventing unverified percentages, hours saved, or guaranteed ROI figures.">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <FieldLabel label="Workflow Heading" />
                <input
                  type="text"
                  value={hp.workflowHeadline}
                  onChange={(e) => updateHome({ workflowHeadline: e.target.value })}
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <FieldLabel label="Benefits Heading" />
                <input
                  type="text"
                  value={hp.workflowBenefitsHeading}
                  onChange={(e) => updateHome({ workflowBenefitsHeading: e.target.value })}
                  className={INPUT_CLASS}
                />
              </div>
            </div>
            <div>
              <FieldLabel label="Workflow Supporting Text" />
              <textarea
                rows={2}
                value={hp.workflowSupportingText}
                onChange={(e) => updateHome({ workflowSupportingText: e.target.value })}
                className={INPUT_CLASS}
              />
            </div>
            <div className="space-y-3">
              <FieldLabel label="Workflow Pipeline Stages" />
              {hp.workflowStages.map((stage, idx) => (
                <div key={stage.id} className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                  <input
                    type="text"
                    value={stage.label}
                    onChange={(e) => {
                      const next = [...hp.workflowStages];
                      next[idx] = { ...stage, label: e.target.value };
                      updateHome({ workflowStages: next });
                    }}
                    className={`${INPUT_CLASS} sm:col-span-5`}
                  />
                  <input
                    type="text"
                    value={stage.description}
                    onChange={(e) => {
                      const next = [...hp.workflowStages];
                      next[idx] = { ...stage, description: e.target.value };
                      updateHome({ workflowStages: next });
                    }}
                    className={`${INPUT_CLASS} sm:col-span-7`}
                  />
                </div>
              ))}
            </div>
            <StringListEditor
              label="Business Benefits"
              items={hp.workflowBenefits}
              addLabel="Add Benefit"
              placeholder="Qualitative operational benefit..."
              onChange={(workflowBenefits) => updateHome({ workflowBenefits })}
            />
          </Card>

          <Card title="Services Overview, Why Choose & Meet Mara">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <FieldLabel label="Services Overview Headline" />
                <input
                  type="text"
                  value={hp.servicesOverviewHeadline}
                  onChange={(e) => updateHome({ servicesOverviewHeadline: e.target.value })}
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <FieldLabel label="Why Choose Headline" />
                <input
                  type="text"
                  value={hp.whyChooseHeadline}
                  onChange={(e) => updateHome({ whyChooseHeadline: e.target.value })}
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <FieldLabel label="Meet Mara Headline" />
                <input
                  type="text"
                  value={hp.maraHeadline}
                  onChange={(e) => updateHome({ maraHeadline: e.target.value })}
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <FieldLabel label="FAQ Section Headline" />
                <input
                  type="text"
                  value={hp.faqHeadline}
                  onChange={(e) => updateHome({ faqHeadline: e.target.value })}
                  className={INPUT_CLASS}
                />
              </div>
            </div>
            <div>
              <FieldLabel label="Mara Introduction Text" />
              <textarea
                rows={2}
                value={hp.maraDescription}
                onChange={(e) => updateHome({ maraDescription: e.target.value })}
                className={INPUT_CLASS}
              />
            </div>
          </Card>

          <Card title="Final Call to Action">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <FieldLabel label="CTA Headline" />
                <input
                  type="text"
                  value={hp.finalCtaHeadline}
                  onChange={(e) => updateHome({ finalCtaHeadline: e.target.value })}
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <FieldLabel label="CTA Eyebrow" />
                <input
                  type="text"
                  value={hp.finalCtaEyebrow}
                  onChange={(e) => updateHome({ finalCtaEyebrow: e.target.value })}
                  className={INPUT_CLASS}
                />
              </div>
            </div>
            <div>
              <FieldLabel label="CTA Supporting Body" />
              <textarea
                rows={2}
                value={hp.finalCtaBody}
                onChange={(e) => updateHome({ finalCtaBody: e.target.value })}
                className={INPUT_CLASS}
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <FieldLabel label="Primary Button" />
                <input
                  type="text"
                  value={hp.finalCtaPrimaryLabel}
                  onChange={(e) => updateHome({ finalCtaPrimaryLabel: e.target.value })}
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <FieldLabel label="Primary Link" />
                <input
                  type="text"
                  value={hp.finalCtaPrimaryTo}
                  onChange={(e) => updateHome({ finalCtaPrimaryTo: e.target.value })}
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <FieldLabel label="Secondary Button" />
                <input
                  type="text"
                  value={hp.finalCtaSecondaryLabel}
                  onChange={(e) => updateHome({ finalCtaSecondaryLabel: e.target.value })}
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <FieldLabel label="Secondary Link" />
                <input
                  type="text"
                  value={hp.finalCtaSecondaryTo}
                  onChange={(e) => updateHome({ finalCtaSecondaryTo: e.target.value })}
                  className={INPUT_CLASS}
                />
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* ---------------------------- SERVICES ---------------------------- */}
      {activeSection === 'services' && (
        <div className="space-y-5">
          {draft.services.map((svc, idx) => (
            <Card key={svc.id} title={`${svc.code}. ${svc.name}`} description={`Order #${idx + 1}`}>
              <div className="flex flex-wrap items-center justify-between gap-3 pb-2">
                <label className="inline-flex items-center gap-2 text-xs font-bold text-[#242421] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={svc.visible}
                    onChange={(e) => updateService(idx, { visible: e.target.checked })}
                    className="accent-[#B96850]"
                  />
                  <span>Visible on public website</span>
                </label>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveService(idx, -1)}
                    className="p-2 rounded-lg border border-[#DCD6CC] disabled:opacity-40 hover:border-[#242421] cursor-pointer"
                    aria-label="Move service up"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === draft.services.length - 1}
                    onClick={() => moveService(idx, 1)}
                    className="p-2 rounded-lg border border-[#DCD6CC] disabled:opacity-40 hover:border-[#242421] cursor-pointer"
                    aria-label="Move service down"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <FieldLabel label="Code" />
                  <input
                    type="text"
                    value={svc.code}
                    onChange={(e) => updateService(idx, { code: e.target.value })}
                    className={INPUT_CLASS}
                  />
                </div>
                <div className="sm:col-span-2">
                  <FieldLabel label="Service Name" />
                  <input
                    type="text"
                    value={svc.name}
                    onChange={(e) => updateService(idx, { name: e.target.value })}
                    className={INPUT_CLASS}
                  />
                </div>
              </div>

              <div>
                <FieldLabel label="Service Description" />
                <textarea
                  rows={2}
                  value={svc.summary}
                  onChange={(e) => updateService(idx, { summary: e.target.value })}
                  className={INPUT_CLASS}
                />
              </div>

              <div>
                <FieldLabel label="Best Suited For" />
                <input
                  type="text"
                  value={svc.idealFor}
                  onChange={(e) => updateService(idx, { idealFor: e.target.value })}
                  className={INPUT_CLASS}
                />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <StringListEditor
                  label="Deliverables"
                  items={svc.deliverables}
                  addLabel="Add Deliverable"
                  placeholder="Included deliverable..."
                  onChange={(deliverables) => updateService(idx, { deliverables })}
                />
                <StringListEditor
                  label="Operational Workflow Steps"
                  items={svc.workflowSteps}
                  addLabel="Add Step"
                  placeholder="Step description..."
                  onChange={(workflowSteps) => updateService(idx, { workflowSteps })}
                />
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* ---------------------------- PRICING ---------------------------- */}
      {activeSection === 'pricing' && (
        <div className="space-y-6">
          <Card title="Pricing Section Settings">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <FieldLabel label="Section Headline" />
                <input
                  type="text"
                  value={hp.pricingHeadline}
                  onChange={(e) => updateHome({ pricingHeadline: e.target.value })}
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <FieldLabel label="Eyebrow Label" />
                <input
                  type="text"
                  value={hp.pricingEyebrow}
                  onChange={(e) => updateHome({ pricingEyebrow: e.target.value })}
                  className={INPUT_CLASS}
                />
              </div>
            </div>
            <div>
              <FieldLabel label="Section Subtitle" />
              <input
                type="text"
                value={hp.pricingSubtitle}
                onChange={(e) => updateHome({ pricingSubtitle: e.target.value })}
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <FieldLabel label="Commercial Pricing Policy Disclaimer" />
              <textarea
                rows={3}
                value={hp.pricingDisclaimer}
                onChange={(e) => updateHome({ pricingDisclaimer: e.target.value })}
                className={INPUT_CLASS}
              />
            </div>
          </Card>

          <div className="space-y-4">
            {draft.services.map((svc, idx) => (
              <Card key={svc.id} title={`${svc.code}. ${svc.name}`}>
                <div className="flex items-center justify-between gap-4">
                  <label className="inline-flex items-center gap-2 text-xs font-bold text-[#242421] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={svc.pricingVisible}
                      onChange={(e) => updateService(idx, { pricingVisible: e.target.checked })}
                      className="accent-[#B96850]"
                    />
                    <span>Show in public pricing section & estimator</span>
                  </label>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveService(idx, -1)}
                      className="p-2 rounded-lg border border-[#DCD6CC] disabled:opacity-40 cursor-pointer"
                      aria-label="Move pricing item up"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === draft.services.length - 1}
                      onClick={() => moveService(idx, 1)}
                      className="p-2 rounded-lg border border-[#DCD6CC] disabled:opacity-40 cursor-pointer"
                      aria-label="Move pricing item down"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div>
                    <FieldLabel label="Starting Setup Fee (₦)" />
                    <input
                      type="number"
                      min={0}
                      step={1000}
                      value={svc.setupPriceNgn}
                      onChange={(e) =>
                        updateService(idx, { setupPriceNgn: Number(e.target.value) || 0 })
                      }
                      className={`${INPUT_CLASS} tabular-nums`}
                    />
                  </div>
                  <div>
                    <FieldLabel label="Monthly Support Fee (₦)" />
                    <input
                      type="number"
                      min={0}
                      step={1000}
                      value={svc.monthlyPriceNgn}
                      onChange={(e) =>
                        updateService(idx, { monthlyPriceNgn: Number(e.target.value) || 0 })
                      }
                      className={`${INPUT_CLASS} tabular-nums`}
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <FieldLabel label="Pricing Note" />
                    <input
                      type="text"
                      value={svc.pricingNote}
                      onChange={(e) => updateService(idx, { pricingNote: e.target.value })}
                      className={INPUT_CLASS}
                    />
                  </div>
                </div>

                <div>
                  <FieldLabel label="Short Pricing Description" />
                  <input
                    type="text"
                    value={svc.pricingDescription}
                    onChange={(e) => updateService(idx, { pricingDescription: e.target.value })}
                    className={INPUT_CLASS}
                  />
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* ---------------------------- ABOUT ---------------------------- */}
      {activeSection === 'about' && (
        <div className="space-y-6">
          <Card title="About Page Content">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <FieldLabel label="Eyebrow" />
                <input
                  type="text"
                  value={draft.about.eyebrow}
                  onChange={(e) =>
                    onChangeDraft({ ...draft, about: { ...draft.about, eyebrow: e.target.value } })
                  }
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <FieldLabel label="Headline" />
                <input
                  type="text"
                  value={draft.about.headline}
                  onChange={(e) =>
                    onChangeDraft({ ...draft, about: { ...draft.about, headline: e.target.value } })
                  }
                  className={INPUT_CLASS}
                />
              </div>
            </div>
            <div>
              <FieldLabel label="Company Introduction" />
              <textarea
                rows={3}
                value={draft.about.intro}
                onChange={(e) =>
                  onChangeDraft({ ...draft, about: { ...draft.about, intro: e.target.value } })
                }
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <FieldLabel label="Business Positioning" />
              <textarea
                rows={3}
                value={draft.about.positioningBody}
                onChange={(e) =>
                  onChangeDraft({
                    ...draft,
                    about: { ...draft.about, positioningBody: e.target.value },
                  })
                }
                className={INPUT_CLASS}
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <FieldLabel label="Mission Statement" />
                <textarea
                  rows={3}
                  value={draft.about.missionBody}
                  onChange={(e) =>
                    onChangeDraft({
                      ...draft,
                      about: { ...draft.about, missionBody: e.target.value },
                    })
                  }
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <FieldLabel label="About Image URL" />
                <input
                  type="text"
                  value={draft.about.imageUrl}
                  onChange={(e) =>
                    onChangeDraft({ ...draft, about: { ...draft.about, imageUrl: e.target.value } })
                  }
                  className={INPUT_CLASS}
                />
              </div>
            </div>
            <StringListEditor
              label="Core Values"
              items={draft.about.values}
              addLabel="Add Value"
              placeholder="Core company value..."
              onChange={(values) =>
                onChangeDraft({ ...draft, about: { ...draft.about, values } })
              }
            />
          </Card>
        </div>
      )}

      {/* ---------------------------- CONTACT ---------------------------- */}
      {activeSection === 'contact' && (
        <Card title="Contact Page & Form Settings">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <FieldLabel label="Headline" />
              <input
                type="text"
                value={draft.contact.headline}
                onChange={(e) =>
                  onChangeDraft({
                    ...draft,
                    contact: { ...draft.contact, headline: e.target.value },
                  })
                }
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <FieldLabel label="Contact Email" />
              <input
                type="email"
                value={draft.contact.email}
                onChange={(e) =>
                  onChangeDraft({
                    ...draft,
                    contact: { ...draft.contact, email: e.target.value },
                  })
                }
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <FieldLabel label="Contact Phone" />
              <input
                type="text"
                value={draft.contact.phone}
                onChange={(e) =>
                  onChangeDraft({
                    ...draft,
                    contact: { ...draft.contact, phone: e.target.value },
                  })
                }
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <FieldLabel label="Location" />
              <input
                type="text"
                value={draft.contact.location}
                onChange={(e) =>
                  onChangeDraft({
                    ...draft,
                    contact: { ...draft.contact, location: e.target.value },
                  })
                }
                className={INPUT_CLASS}
              />
            </div>
          </div>
          <div>
            <FieldLabel label="Contact Introduction" />
            <textarea
              rows={2}
              value={draft.contact.intro}
              onChange={(e) =>
                onChangeDraft({
                  ...draft,
                  contact: { ...draft.contact, intro: e.target.value },
                })
              }
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <FieldLabel label="Enquiry Instructions" />
            <textarea
              rows={2}
              value={draft.contact.enquiryInstructions}
              onChange={(e) =>
                onChangeDraft({
                  ...draft,
                  contact: { ...draft.contact, enquiryInstructions: e.target.value },
                })
              }
              className={INPUT_CLASS}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <FieldLabel label="Submit Button Label" />
              <input
                type="text"
                value={draft.contact.submitButtonLabel}
                onChange={(e) =>
                  onChangeDraft({
                    ...draft,
                    contact: { ...draft.contact, submitButtonLabel: e.target.value },
                  })
                }
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <FieldLabel label="Confirmation Message" />
              <input
                type="text"
                value={draft.contact.confirmationMessage}
                onChange={(e) =>
                  onChangeDraft({
                    ...draft,
                    contact: { ...draft.contact, confirmationMessage: e.target.value },
                  })
                }
                className={INPUT_CLASS}
              />
            </div>
          </div>
          <div className="flex flex-wrap gap-6 pt-2">
            {(
              [
                ['showPhoneField', 'Show Phone / WhatsApp field'],
                ['showCompanyField', 'Show Company Name field'],
                ['showBudgetField', 'Show Budget Range field'],
              ] as const
            ).map(([key, label]) => (
              <label key={key} className="inline-flex items-center gap-2 text-xs font-bold text-[#242421] cursor-pointer">
                <input
                  type="checkbox"
                  checked={draft.contact[key]}
                  onChange={(e) =>
                    onChangeDraft({
                      ...draft,
                      contact: { ...draft.contact, [key]: e.target.checked },
                    })
                  }
                  className="accent-[#B96850]"
                />
                <span>{label}</span>
              </label>
            ))}
          </div>
        </Card>
      )}

      {/* ---------------------- NAVIGATION & FOOTER ----------------------- */}
      {activeSection === 'navigation' && (
        <div className="space-y-6">
          <Card title="Header Navigation" description="Administrator routes are automatically blocked from public navigation menus.">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <FieldLabel label="Brand Name" />
                <input
                  type="text"
                  value={draft.navigation.brandName}
                  onChange={(e) =>
                    onChangeDraft({
                      ...draft,
                      navigation: { ...draft.navigation, brandName: e.target.value },
                    })
                  }
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <FieldLabel label="Header CTA Label" />
                <input
                  type="text"
                  value={draft.navigation.primaryCtaLabel}
                  onChange={(e) =>
                    onChangeDraft({
                      ...draft,
                      navigation: { ...draft.navigation, primaryCtaLabel: e.target.value },
                    })
                  }
                  className={INPUT_CLASS}
                />
              </div>
            </div>

            <div className="space-y-2.5">
              <FieldLabel label="Top Navigation Links" />
              {draft.navigation.navLinks.map((link: NavLinkItem, idx: number) => (
                <div key={link.id} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                  <input
                    type="text"
                    value={link.label}
                    onChange={(e) => {
                      const next = [...draft.navigation.navLinks];
                      next[idx] = { ...link, label: e.target.value };
                      onChangeDraft({
                        ...draft,
                        navigation: { ...draft.navigation, navLinks: next },
                      });
                    }}
                    placeholder="Label"
                    className={`${INPUT_CLASS} sm:col-span-4`}
                  />
                  <input
                    type="text"
                    value={link.to}
                    onChange={(e) => {
                      const next = [...draft.navigation.navLinks];
                      next[idx] = { ...link, to: e.target.value };
                      onChangeDraft({
                        ...draft,
                        navigation: { ...draft.navigation, navLinks: next },
                      });
                    }}
                    placeholder="/services"
                    className={`${INPUT_CLASS} sm:col-span-5`}
                  />
                  <label className="sm:col-span-2 inline-flex items-center gap-1.5 text-xs font-bold text-[#242421] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={link.visible}
                      onChange={(e) => {
                        const next = [...draft.navigation.navLinks];
                        next[idx] = { ...link, visible: e.target.checked };
                        onChangeDraft({
                          ...draft,
                          navigation: { ...draft.navigation, navLinks: next },
                        });
                      }}
                      className="accent-[#B96850]"
                    />
                    <span>Visible</span>
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      onChangeDraft({
                        ...draft,
                        navigation: {
                          ...draft.navigation,
                          navLinks: draft.navigation.navLinks.filter((_, i) => i !== idx),
                        },
                      })
                    }
                    className="sm:col-span-1 p-2.5 rounded-lg border border-[#DCD6CC] text-[#3B4732] hover:text-[#B96850] cursor-pointer flex justify-center"
                    aria-label="Remove nav link"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={() =>
                  onChangeDraft({
                    ...draft,
                    navigation: {
                      ...draft.navigation,
                      navLinks: [
                        ...draft.navigation.navLinks,
                        { id: `nav-${Date.now()}`, label: 'New Link', to: '/', visible: true },
                      ],
                    },
                  })
                }
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#B96850] cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Navigation Link</span>
              </button>
            </div>
          </Card>

          <Card title="Footer & Social Media Links">
            <div>
              <FieldLabel label="Footer Description" />
              <textarea
                rows={2}
                value={draft.navigation.footerDescription}
                onChange={(e) =>
                  onChangeDraft({
                    ...draft,
                    navigation: { ...draft.navigation, footerDescription: e.target.value },
                  })
                }
                className={INPUT_CLASS}
              />
            </div>

            <div className="space-y-2.5">
              <FieldLabel label="Footer Links" />
              {draft.navigation.footerLinks.map((link: FooterLinkItem, idx: number) => (
                <div key={link.id} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                  <input
                    type="text"
                    value={link.label}
                    onChange={(e) => {
                      const next = [...draft.navigation.footerLinks];
                      next[idx] = { ...link, label: e.target.value };
                      onChangeDraft({
                        ...draft,
                        navigation: { ...draft.navigation, footerLinks: next },
                      });
                    }}
                    className={`${INPUT_CLASS} sm:col-span-4`}
                  />
                  <input
                    type="text"
                    value={link.to}
                    onChange={(e) => {
                      const next = [...draft.navigation.footerLinks];
                      next[idx] = { ...link, to: e.target.value };
                      onChangeDraft({
                        ...draft,
                        navigation: { ...draft.navigation, footerLinks: next },
                      });
                    }}
                    className={`${INPUT_CLASS} sm:col-span-4`}
                  />
                  <select
                    value={link.column}
                    onChange={(e) => {
                      const next = [...draft.navigation.footerLinks];
                      next[idx] = {
                        ...link,
                        column: e.target.value === 'company' ? 'company' : 'solutions',
                      };
                      onChangeDraft({
                        ...draft,
                        navigation: { ...draft.navigation, footerLinks: next },
                      });
                    }}
                    className={`${INPUT_CLASS} sm:col-span-3`}
                  >
                    <option value="solutions">Solutions</option>
                    <option value="company">Company</option>
                  </select>
                  <button
                    type="button"
                    onClick={() =>
                      onChangeDraft({
                        ...draft,
                        navigation: {
                          ...draft.navigation,
                          footerLinks: draft.navigation.footerLinks.filter((_, i) => i !== idx),
                        },
                      })
                    }
                    className="sm:col-span-1 p-2.5 rounded-lg border border-[#DCD6CC] text-[#3B4732] hover:text-[#B96850] cursor-pointer flex justify-center"
                    aria-label="Remove footer link"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>

            <div className="space-y-2.5 pt-2 border-t border-[#DCD6CC]">
              <FieldLabel label="Social Media Links" hint="Only valid https:// URLs will be rendered." />
              {draft.navigation.socialLinks.map((soc: SocialLinkItem, idx: number) => (
                <div key={soc.id} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                  <input
                    type="text"
                    value={soc.platform}
                    placeholder="LinkedIn"
                    onChange={(e) => {
                      const next = [...draft.navigation.socialLinks];
                      next[idx] = { ...soc, platform: e.target.value };
                      onChangeDraft({
                        ...draft,
                        navigation: { ...draft.navigation, socialLinks: next },
                      });
                    }}
                    className={`${INPUT_CLASS} sm:col-span-4`}
                  />
                  <input
                    type="url"
                    value={soc.url}
                    placeholder="https://linkedin.com/company/..."
                    onChange={(e) => {
                      const next = [...draft.navigation.socialLinks];
                      next[idx] = { ...soc, url: e.target.value };
                      onChangeDraft({
                        ...draft,
                        navigation: { ...draft.navigation, socialLinks: next },
                      });
                    }}
                    className={`${INPUT_CLASS} sm:col-span-7`}
                  />
                  <button
                    type="button"
                    onClick={() =>
                      onChangeDraft({
                        ...draft,
                        navigation: {
                          ...draft.navigation,
                          socialLinks: draft.navigation.socialLinks.filter((_, i) => i !== idx),
                        },
                      })
                    }
                    className="sm:col-span-1 p-2.5 rounded-lg border border-[#DCD6CC] text-[#3B4732] hover:text-[#B96850] cursor-pointer flex justify-center"
                    aria-label="Remove social link"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={() =>
                  onChangeDraft({
                    ...draft,
                    navigation: {
                      ...draft.navigation,
                      socialLinks: [
                        ...draft.navigation.socialLinks,
                        { id: `soc-${Date.now()}`, platform: 'LinkedIn', url: 'https://', visible: true },
                      ],
                    },
                  })
                }
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#B96850] cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Social Link</span>
              </button>
            </div>
          </Card>
        </div>
      )}

      {/* --------------------------- FAQ MANAGER --------------------------- */}
      {activeSection === 'faq' && (
        <Card title="FAQ Manager" description="Add, edit, reorder, hide, or remove questions shown on the homepage.">
          <div className="space-y-4">
            {draft.faqs.map((faq, idx) => (
              <div key={faq.id} className="rounded-xl border border-[#DCD6CC] bg-[#F8F5EF]/60 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="inline-flex items-center gap-2 text-xs font-bold text-[#242421] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={faq.visible}
                      onChange={(e) => updateFaq(idx, { visible: e.target.checked })}
                      className="accent-[#B96850]"
                    />
                    <span>Visible</span>
                  </label>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveFaq(idx, -1)}
                      className="p-1.5 rounded border border-[#DCD6CC] bg-[#FFFFFF] disabled:opacity-40 cursor-pointer"
                      aria-label="Move FAQ up"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === draft.faqs.length - 1}
                      onClick={() => moveFaq(idx, 1)}
                      className="p-1.5 rounded border border-[#DCD6CC] bg-[#FFFFFF] disabled:opacity-40 cursor-pointer"
                      aria-label="Move FAQ down"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onChangeDraft({
                          ...draft,
                          faqs: draft.faqs.filter((_, i) => i !== idx),
                        })
                      }
                      className="p-1.5 rounded border border-[#DCD6CC] bg-[#FFFFFF] text-[#3B4732] hover:text-[#B96850] cursor-pointer"
                      aria-label="Delete FAQ"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <input
                  type="text"
                  value={faq.question}
                  placeholder="Question"
                  onChange={(e) => updateFaq(idx, { question: e.target.value })}
                  className={INPUT_CLASS}
                />
                <textarea
                  rows={2}
                  value={faq.answer}
                  placeholder="Answer"
                  onChange={(e) => updateFaq(idx, { answer: e.target.value })}
                  className={INPUT_CLASS}
                />
              </div>
            ))}

            <button
              type="button"
              onClick={() =>
                onChangeDraft({
                  ...draft,
                  faqs: [
                    ...draft.faqs,
                    {
                      id: `faq-${Date.now()}`,
                      question: '',
                      answer: '',
                      visible: true,
                      order: draft.faqs.length + 1,
                    },
                  ],
                })
              }
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-[#242421] bg-[#FFFFFF] text-xs font-bold text-[#242421] hover:bg-[#242421] hover:text-[#F8F5EF] transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Question</span>
            </button>
          </div>
        </Card>
      )}

      {/* ------------------------- MARQUEE MANAGER ------------------------- */}
      {activeSection === 'marquee' && (
        <Card title="Marquee Manager" description="Configure the continuous scrolling strip below the homepage hero.">
          <label className="inline-flex items-center gap-2.5 text-sm font-bold text-[#242421] cursor-pointer">
            <input
              type="checkbox"
              checked={draft.marquee.enabled}
              onChange={(e) =>
                onChangeDraft({
                  ...draft,
                  marquee: { ...draft.marquee, enabled: e.target.checked },
                })
              }
              className="accent-[#B96850] w-4 h-4"
            />
            <span>Enable scrolling marquee on homepage</span>
          </label>

          <StringListEditor
            label="Scrolling Phrases"
            items={draft.marquee.phrases}
            addLabel="Add Phrase"
            placeholder="e.g. Smarter Workflows"
            onChange={(phrases) =>
              onChangeDraft({
                ...draft,
                marquee: { ...draft.marquee, phrases },
              })
            }
          />
        </Card>
      )}

      {/* -------------------------- SEO SETTINGS --------------------------- */}
      {activeSection === 'seo' && (
        <div className="space-y-4">
          {(
            [
              ['home', 'Homepage (/)'],
              ['services', 'Services (/services)'],
              ['pricing', 'Pricing (/pricing)'],
              ['about', 'About (/about)'],
              ['contact', 'Contact (/contact)'],
              ['demo', 'Use Cases (/use-cases)'],
            ] as const
          ).map(([key, label]) => (
            <Card key={key} title={label}>
              <div className="space-y-3">
                <div>
                  <FieldLabel label="Page Title" />
                  <input
                    type="text"
                    value={draft.seo[key].title}
                    onChange={(e) => updateSeoPage(key, { title: e.target.value })}
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <FieldLabel label="Meta Description" />
                  <textarea
                    rows={2}
                    value={draft.seo[key].description}
                    onChange={(e) => updateSeoPage(key, { description: e.target.value })}
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <FieldLabel label="Social Sharing Description (OpenGraph)" />
                  <textarea
                    rows={2}
                    value={draft.seo[key].ogDescription}
                    onChange={(e) => updateSeoPage(key, { ogDescription: e.target.value })}
                    className={INPUT_CLASS}
                  />
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
