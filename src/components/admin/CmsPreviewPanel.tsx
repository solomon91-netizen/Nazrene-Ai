import { useState } from 'react';
import { Monitor, Send, Smartphone } from 'lucide-react';
import { AboutPage } from '../../pages/AboutPage.tsx';
import { ContactPage } from '../../pages/ContactPage.tsx';
import { HomePage } from '../../pages/HomePage.tsx';
import { PricingPage } from '../../pages/PricingPage.tsx';
import { ServicesPage } from '../../pages/ServicesPage.tsx';
import type { SiteContent } from '../../types/nazrene.ts';

type PreviewPageKey = 'home' | 'services' | 'pricing' | 'about' | 'contact';

interface CmsPreviewPanelProps {
  draft: SiteContent;
  initialPage?: string;
  hasUnpublishedChanges: boolean;
  publishing: boolean;
  onPublish: () => void;
}

export function CmsPreviewPanel({
  draft,
  initialPage = 'home',
  hasUnpublishedChanges,
  publishing,
  onPublish,
}: CmsPreviewPanelProps) {
  const validInitial: PreviewPageKey =
    initialPage === 'services' ||
    initialPage === 'pricing' ||
    initialPage === 'about' ||
    initialPage === 'contact'
      ? initialPage
      : 'home';

  const [page, setPage] = useState<PreviewPageKey>(validInitial);
  const [viewport, setViewport] = useState<'desktop' | 'mobile'>('desktop');

  return (
    <div className="space-y-4">
      {/* Preview Toolbar */}
      <div className="rounded-xl border border-[#DCD6CC] bg-[#FFFFFF] p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              ['home', 'Homepage'],
              ['services', 'Services'],
              ['pricing', 'Pricing'],
              ['about', 'About'],
              ['contact', 'Contact'],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setPage(key)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer ${
                page === key
                  ? 'bg-[#242421] text-[#F8F5EF]'
                  : 'bg-[#F8F5EF] border border-[#DCD6CC] text-[#4A4A44] hover:border-[#242421]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex rounded-lg border border-[#DCD6CC] bg-[#F8F5EF] p-0.5">
            <button
              type="button"
              onClick={() => setViewport('desktop')}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-bold cursor-pointer ${
                viewport === 'desktop' ? 'bg-[#FFFFFF] text-[#242421] shadow-sm' : 'text-[#5E6B52]'
              }`}
            >
              <Monitor className="w-3.5 h-3.5" />
              <span>Desktop</span>
            </button>
            <button
              type="button"
              onClick={() => setViewport('mobile')}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-bold cursor-pointer ${
                viewport === 'mobile' ? 'bg-[#FFFFFF] text-[#242421] shadow-sm' : 'text-[#5E6B52]'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>Mobile</span>
            </button>
          </div>

          <button
            type="button"
            disabled={publishing}
            onClick={onPublish}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#B96850] hover:bg-[#A3553E] disabled:bg-[#DCD6CC] text-xs font-bold text-[#F8F5EF] whitespace-nowrap cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
            <span>{publishing ? 'Publishing…' : hasUnpublishedChanges ? 'Publish Draft Live' : 'Publish Current'}</span>
          </button>
        </div>
      </div>

      {/* Contained Draft Preview Frame */}
      <div className="rounded-2xl border border-[#DCD6CC] bg-[#EAE4D9] p-3 sm:p-5 overflow-x-auto">
        <div
          className={`mx-auto rounded-xl border border-[#DCD6CC] bg-[#F8F5EF] shadow-xl overflow-hidden transition-all duration-200 ${
            viewport === 'mobile' ? 'max-w-[390px]' : 'w-full'
          }`}
        >
          <div className="px-4 py-2 bg-[#242421] text-[#F8F5EF] flex items-center justify-between text-[11px]">
            <span className="font-mono text-[#A7B29B]">
              Draft Preview · {page === 'home' ? '/' : `/${page}`}
            </span>
            <span className="text-[#DCD6CC]">Not visible to public visitors until published</span>
          </div>

          <div className="max-h-[72vh] overflow-y-auto pointer-events-auto">
            {page === 'home' && <HomePage overrideContent={draft} previewMode />}
            {page === 'services' && <ServicesPage overrideContent={draft} />}
            {page === 'pricing' && <PricingPage overrideContent={draft} />}
            {page === 'about' && <AboutPage overrideContent={draft} />}
            {page === 'contact' && <ContactPage overrideContent={draft} />}
          </div>
        </div>
      </div>
    </div>
  );
}
