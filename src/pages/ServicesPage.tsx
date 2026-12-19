import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  GitBranch,
  MessageSquareText,
  PhoneCall,
  Target,
} from 'lucide-react';
import { PageTransition, Reveal } from '../components/MotionPrimitives.tsx';
import { AnimatedNairaFigure, SpotlightCard } from '../components/PricingVisuals.tsx';
import { useSiteContent } from '../context/SiteContentContext.tsx';
import type { SiteContent } from '../types/nazrene.ts';

function getServiceIcon(id: string) {
  switch (id) {
    case 'lead-management':
      return Target;
    case 'whatsapp-assistant':
      return MessageSquareText;
    case 'voice-assistant':
      return PhoneCall;
    default:
      return GitBranch;
  }
}

export function ServicesPage({ overrideContent }: { overrideContent?: SiteContent }) {
  const { content: publishedContent } = useSiteContent();
  const content = overrideContent ?? publishedContent;
  const catalog = [...content.services]
    .filter((s) => s.visible)
    .sort((a, b) => a.displayOrder - b.displayOrder);

  const [activeFilter, setActiveFilter] = useState<string>('all');

  const visibleServices =
    activeFilter === 'all' ? catalog : catalog.filter((service) => service.id === activeFilter);

  return (
    <PageTransition>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20 space-y-12">
        {/* Editorial Page Header + Responsive System Filter */}
        <header className="space-y-8 pb-9 border-b border-[#DCD6CC]">
          <div className="max-w-3xl space-y-4">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#B96850]">
              Services · Practical Business Solutions
            </p>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-[-0.03em] text-[#242421] leading-[1.1]">
              Practical systems designed for{' '}
              <span className="font-editorial italic font-normal text-[#B96850]">everyday</span>{' '}
              business operations.
            </h1>
            <p className="text-base sm:text-lg font-semibold text-[#1D1D1A] leading-relaxed">
              {content.homepage.servicesOverviewSubtitle}
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filter business solutions"
            className="flex flex-wrap items-center gap-2"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeFilter === 'all'}
              onClick={() => setActiveFilter('all')}
              className={`min-h-[40px] px-4 py-2 text-xs font-bold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeFilter === 'all'
                  ? 'bg-[#242421] border-[#242421] text-[#F8F5EF]'
                  : 'bg-[#FFFFFF] border-[#DCD6CC] text-[#262622] hover:border-[#242421] hover:text-[#242421]'
              }`}
            >
              All Systems
            </button>
            {catalog.map((service) => (
              <button
                key={service.id}
                type="button"
                role="tab"
                aria-selected={activeFilter === service.id}
                onClick={() => setActiveFilter(service.id)}
                className={`min-h-[40px] px-4 py-2 text-xs font-bold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeFilter === service.id
                    ? 'bg-[#B96850] border-[#B96850] text-[#F8F5EF]'
                    : 'bg-[#FFFFFF] border-[#DCD6CC] text-[#262622] hover:border-[#B96850] hover:text-[#242421]'
                }`}
              >
                {service.code} · {service.shortTitle}
              </button>
            ))}
          </div>
        </header>

        {/* Service Showcases — Unified Aligned Grid for Mobile, iPad, and Desktop */}
        <div className="space-y-8">
          {visibleServices.map((service, idx) => {
            const Icon = getServiceIcon(service.id);
            return (
              <Reveal key={service.id} delay={Math.min(idx * 0.09, 0.36)}>
                <SpotlightCard
                  className="bg-[#FFFFFF] border border-[#DCD6CC] hover:border-[#242421]/35 active:scale-[0.995] transition-all duration-300 shadow-[0_14px_36px_-26px_rgba(36,36,33,0.18)] hover:shadow-[0_24px_48px_-24px_rgba(36,36,33,0.2)]"
                >
                <article className="p-5 sm:p-8 lg:p-10 space-y-8">
                  <div className="flex flex-col xl:flex-row xl:items-start justify-between gap-6 lg:gap-8 pb-8 border-b border-[#DCD6CC]">
                    <div className="space-y-4 max-w-2xl min-w-0">
                      <div className="flex items-center gap-3.5">
                        <div className="w-11 h-11 rounded-xl bg-[#242421] group-hover:bg-[#B96850] text-[#F8F5EF] flex items-center justify-center transition-colors duration-200 shrink-0">
                          <Icon className="w-5 h-5" />
                        </div>
                        <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#3B4732]">
                          {service.shortTitle}
                        </p>
                      </div>

                      <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#242421] leading-[1.15]">
                        {service.name}
                      </h2>

                      <p className="text-[15px] sm:text-base text-[#262622] leading-relaxed">
                        {service.summary}
                      </p>
                    </div>

                    {service.pricingVisible && (
                      <div className="w-full xl:w-[400px] shrink-0 rounded-xl bg-[#242421] text-[#F8F5EF] p-5 sm:p-6 grid grid-cols-1 sm:grid-cols-2 gap-5">
                        <div className="space-y-1.5 min-w-0">
                          <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#C6D1BC]">
                            Starting Setup
                          </p>
                          <div className="text-3xl sm:text-[1.9rem] font-extrabold text-[#F8F5EF] leading-none">
                            <AnimatedNairaFigure
                              amount={service.setupPriceNgn}
                              symbolClassName="text-[#B96850]"
                            />
                          </div>
                          <p className="text-[11px] text-[#EAE5DB]">One-time configuration</p>
                        </div>

                        <div className="space-y-1.5 pt-4 sm:pt-0 border-t sm:border-t-0 sm:pl-5 sm:border-l border-[#3A3A35] min-w-0">
                          <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#C6D1BC]">
                            Starting Monthly
                          </p>
                          <div className="text-3xl sm:text-[1.75rem] font-extrabold text-[#EBDDC8] leading-none">
                            <AnimatedNairaFigure
                              amount={service.monthlyPriceNgn}
                              symbolClassName="text-[#B96850]"
                              suffix="/mo"
                              suffixClassName="text-xs font-semibold text-[#EFEAE1] ml-1"
                            />
                          </div>
                          <p className="text-[11px] text-[#EAE5DB]">Ongoing support</p>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
                    <div className="space-y-4 min-w-0">
                      <h3 className="text-xs font-bold uppercase tracking-[0.12em] text-[#B96850]">
                        Included Deliverables
                      </h3>
                      <ul className="space-y-3.5 text-sm sm:text-[15px] font-medium text-[#242421]">
                        {service.deliverables.map((item) => (
                          <li key={item} className="flex items-start gap-3">
                            <Check className="w-4 h-4 text-[#3B4732] shrink-0 mt-1" />
                            <span className="leading-relaxed">{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="space-y-5 md:pl-8 md:border-l border-[#DCD6CC] min-w-0">
                      <div className="space-y-4">
                        <h3 className="text-xs font-bold uppercase tracking-[0.12em] text-[#B96850]">
                          Operational Flow
                        </h3>
                        <ol className="space-y-3.5 text-sm sm:text-[15px] font-medium text-[#22221E]">
                          {service.workflowSteps.map((step) => (
                            <li key={step} className="flex items-start gap-3">
                              <span
                                aria-hidden="true"
                                className="w-2 h-2 rounded-full bg-[#B96850] mt-2 shrink-0"
                              />
                              <span className="leading-relaxed">{step}</span>
                            </li>
                          ))}
                        </ol>
                      </div>

                      <div className="pt-4 border-t border-[#DCD6CC]">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-[#3B4732] mb-1">
                          Best Suited For
                        </p>
                        <p className="text-xs sm:text-[13px] font-medium text-[#262622] leading-relaxed">
                          {service.idealFor}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="pt-6 border-t border-[#DCD6CC] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <Link
                      to={`/contact?service=${encodeURIComponent(service.name)}`}
                      className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-bold text-[#F8F5EF] bg-[#B96850] hover:bg-[#A3553E] rounded-xl transition-all duration-200 hover:-translate-y-0.5 whitespace-nowrap shrink-0"
                    >
                      <span>Request Scope & Quote</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>

                    <Link
                      to="/pricing"
                      className="inline-flex items-center justify-center sm:justify-end gap-1.5 text-xs font-bold text-[#242421] hover:text-[#B96850] transition-colors whitespace-nowrap shrink-0 py-1"
                    >
                      <span>Add to Pricing Estimator</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </article>
              </SpotlightCard>
              </Reveal>
            );
          })}
        </div>

        <Reveal className="rounded-2xl bg-[#242421] text-[#F8F5EF] p-6 sm:p-8 lg:p-9 flex flex-col lg:flex-row lg:items-center justify-between gap-6 border border-[#363631]">
          <p className="text-sm font-medium text-[#F2EDE4] leading-relaxed max-w-3xl">
            {content.homepage.pricingDisclaimer}
          </p>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              to="/pricing"
              className="inline-flex items-center gap-2 px-5 py-3 text-sm font-bold text-[#F8F5EF] border border-[#4A4A44] hover:border-[#A7B29B] rounded-xl transition-colors whitespace-nowrap shrink-0"
            >
              <span>Pricing Estimator</span>
            </Link>
            <Link
              to="/use-cases"
              className="inline-flex items-center gap-2 px-5 py-3 text-sm font-bold text-[#242421] bg-[#F8F5EF] hover:bg-[#B96850] hover:text-[#F8F5EF] rounded-xl transition-colors whitespace-nowrap shrink-0"
            >
              <span>Explore Use Cases</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </Reveal>
      </div>
    </PageTransition>
  );
}
