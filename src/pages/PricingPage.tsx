import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Check,
  GitBranch,
  Info,
  MessageSquareText,
  PhoneCall,
  Plus,
  Target,
  X,
} from 'lucide-react';
import { PageTransition, Reveal } from '../components/MotionPrimitives.tsx';
import { AnimatedNairaFigure, SpotlightCard } from '../components/PricingVisuals.tsx';
import { useSiteContent } from '../context/SiteContentContext.tsx';
import { formatNaira } from '../data/services.ts';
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

export function PricingPage({ overrideContent }: { overrideContent?: SiteContent }) {
  const { content: publishedContent } = useSiteContent();
  const content = overrideContent ?? publishedContent;
  const catalog = [...content.services]
    .filter((s) => s.visible && s.pricingVisible)
    .sort((a, b) => a.displayOrder - b.displayOrder);

  const [selectedIds, setSelectedIds] = useState<string[]>(
    catalog[0] ? [catalog[0].id] : []
  );

  function toggleService(id: string) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  function applyPreset(ids: string[]) {
    setSelectedIds(ids.filter((id) => catalog.some((s) => s.id === id)));
  }

  const selectedServices = catalog.filter((s) => selectedIds.includes(s.id));
  const totalSetup = selectedServices.reduce((sum, s) => sum + s.setupPriceNgn, 0);
  const totalMonthly = selectedServices.reduce((sum, s) => sum + s.monthlyPriceNgn, 0);
  const selectedNames = selectedServices.map((s) => s.name).join(', ');

  return (
    <PageTransition>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14 lg:py-20 space-y-14">
        <div className="space-y-7 pb-9 border-b border-[#DCD6CC]">
          <div className="max-w-3xl space-y-4">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#B96850]">
              {content.homepage.pricingEyebrow}
            </p>
            <h1
              className="text-3xl sm:text-5xl font-extrabold tracking-[-0.03em] text-[#242421] leading-[1.08]"
              style={{ textWrap: 'balance' }}
            >
              {content.homepage.pricingHeadline}
            </h1>
            <p className="text-base sm:text-lg font-semibold text-[#1D1D1A] leading-relaxed">
              {content.homepage.pricingSubtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {catalog[0] && (
              <button
                type="button"
                onClick={() => applyPreset([catalog[0].id])}
                className="px-3.5 py-2 rounded-lg border border-[#DCD6CC] bg-[#FFFFFF] hover:border-[#242421] text-xs font-bold text-[#242421] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {catalog[0].shortTitle} Only
              </button>
            )}
            {catalog[0] && catalog[1] && (
              <button
                type="button"
                onClick={() => applyPreset([catalog[0].id, catalog[1].id])}
                className="px-3.5 py-2 rounded-lg border border-[#DCD6CC] bg-[#FFFFFF] hover:border-[#242421] text-xs font-bold text-[#242421] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Starter Pair
              </button>
            )}
            {catalog.length > 1 && (
              <button
                type="button"
                onClick={() => applyPreset(catalog.map((s) => s.id))}
                className="px-3.5 py-2 rounded-lg border border-[#DCD6CC] bg-[#FFFFFF] hover:border-[#B96850] text-xs font-bold text-[#242421] hover:text-[#B96850] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Full {catalog.length}-System Suite
              </button>
            )}
            {selectedIds.length > 0 && (
              <button
                type="button"
                onClick={() => applyPreset([])}
                className="px-3 py-2 rounded-lg text-xs font-bold text-[#3B4732] hover:text-[#B96850] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Monumental Architectural Rate Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-7">
          {catalog.map((service, idx) => {
            const Icon = getServiceIcon(service.id);
            const isSelected = selectedIds.includes(service.id);
            return (
              <Reveal key={service.id} delay={Math.min(idx * 0.1, 0.36)}>
                <SpotlightCard
                  active={isSelected}
                  className={`h-full border transition-all duration-300 active:scale-[0.99] ${
                    isSelected
                      ? 'bg-[#FFFFFF] border-[#242421] shadow-[0_24px_48px_-24px_rgba(36,36,33,0.28)]'
                      : 'bg-[#FFFFFF]/80 hover:bg-[#FFFFFF] border-[#DCD6CC] hover:border-[#242421]/40 shadow-[0_14px_34px_-26px_rgba(36,36,33,0.16)]'
                  }`}
                >
                  <article className="h-full p-6 sm:p-8 flex flex-col justify-between gap-7">
                    <div className="space-y-6">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex items-center gap-3.5">
                          <div
                            className={`w-11 h-11 rounded-xl flex items-center justify-center transition-colors duration-200 shrink-0 ${
                              isSelected
                                ? 'bg-[#B96850] text-[#F8F5EF]'
                                : 'bg-[#242421] group-hover:bg-[#B96850] text-[#F8F5EF]'
                            }`}
                          >
                            <Icon className="w-5 h-5" />
                          </div>
                          <div>
                            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#3B4732]">
                              Service {service.code}
                            </p>
                            <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#242421]">
                              {service.name}
                            </h2>
                          </div>
                        </div>
                      </div>

                      <div
                        className={`rounded-xl p-5 sm:p-6 grid grid-cols-1 sm:grid-cols-2 gap-5 border transition-colors ${
                          isSelected
                            ? 'bg-[#242421] border-[#242421] text-[#F8F5EF]'
                            : 'bg-[#F8F5EF]/80 border-[#DCD6CC] text-[#242421]'
                        }`}
                      >
                        <div className="space-y-1.5">
                          <p
                            className={`text-[11px] font-bold uppercase tracking-[0.12em] ${
                              isSelected ? 'text-[#C6D1BC]' : 'text-[#3B4732]'
                            }`}
                          >
                            Starting Setup
                          </p>
                          <div className="text-3xl sm:text-[2rem] xl:text-[2.25rem] font-extrabold leading-none">
                            <AnimatedNairaFigure
                              amount={service.setupPriceNgn}
                              symbolClassName="text-[#B96850]"
                            />
                          </div>
                          <p
                            className={`text-xs ${
                              isSelected ? 'text-[#EFEAE1]' : 'text-[#3B4732]'
                            }`}
                          >
                            One-time configuration
                          </p>
                        </div>

                        <div
                          className={`space-y-1.5 pt-4 sm:pt-0 border-t sm:border-t-0 sm:pl-5 sm:border-l ${
                            isSelected ? 'border-[#3A3A35]' : 'border-[#DCD6CC]'
                          }`}
                        >
                          <p
                            className={`text-[11px] font-bold uppercase tracking-[0.12em] ${
                              isSelected ? 'text-[#C6D1BC]' : 'text-[#3B4732]'
                            }`}
                          >
                            Starting Monthly
                          </p>
                          <div className="text-2xl sm:text-[1.65rem] xl:text-[1.85rem] font-extrabold leading-none">
                            <AnimatedNairaFigure
                              amount={service.monthlyPriceNgn}
                              symbolClassName="text-[#B96850]"
                              suffix="/mo"
                              suffixClassName={`text-xs font-bold ml-1 ${
                                isSelected ? 'text-[#EFEAE1]' : 'text-[#3B4732]'
                              }`}
                            />
                          </div>
                          <p
                            className={`text-xs ${
                              isSelected ? 'text-[#EFEAE1]' : 'text-[#3B4732]'
                            }`}
                          >
                            Maintenance & support
                          </p>
                        </div>
                      </div>

                      <p className="text-[15px] font-medium text-[#22221E] leading-relaxed">
                        {service.pricingDescription || service.summary}
                      </p>

                      <ul className="space-y-2.5 pt-4 border-t border-[#DCD6CC] text-sm font-medium text-[#242421]">
                        {service.deliverables.slice(0, 3).map((item) => (
                          <li key={item} className="flex items-start gap-2.5">
                            <Check className="w-4 h-4 text-[#3B4732] shrink-0 mt-0.5" />
                            <span className="leading-snug">{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="pt-4 border-t border-[#DCD6CC] flex items-center justify-between gap-4">
                      <Link
                        to={`/contact?service=${encodeURIComponent(service.name)}`}
                        className="text-xs font-bold text-[#2B2B27] hover:text-[#B96850] transition-colors whitespace-nowrap shrink-0"
                      >
                        Direct Quote
                      </Link>

                      <button
                        type="button"
                        onClick={() => toggleService(service.id)}
                        className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer ${
                          isSelected
                            ? 'bg-[#242421] text-[#F8F5EF] hover:bg-[#3A3A35]'
                            : 'bg-[#F8F5EF] border border-[#DCD6CC] text-[#242421] hover:border-[#B96850] hover:text-[#B96850]'
                        }`}
                      >
                        {isSelected ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-[#C6D1BC]" />
                            <span>Included in Estimate</span>
                          </>
                        ) : (
                          <>
                            <Plus className="w-3.5 h-3.5" />
                            <span>Add to Estimate</span>
                          </>
                        )}
                      </button>
                    </div>
                  </article>
                </SpotlightCard>
              </Reveal>
            );
          })}
        </div>

        {/* Live Charcoal Baseline Estimator + Commercial Policy */}
        <Reveal delay={0.08} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-7 rounded-2xl bg-[#242421] text-[#F8F5EF] p-7 sm:p-9 flex flex-col justify-between gap-8 border border-[#363631] shadow-[0_24px_60px_-28px_rgba(36,36,33,0.45)]">
            <div className="space-y-6">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#C6D1BC]">
                  Interactive Baseline Estimator
                </p>
                <h2 className="text-2xl font-extrabold text-[#F8F5EF] mt-1">
                  {selectedServices.length === 0
                    ? 'Select systems above to calculate'
                    : `${selectedServices.length} system${selectedServices.length > 1 ? 's' : ''} in your estimate`}
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 py-6 border-y border-[#3A3A35]">
                <div className="space-y-1.5">
                  <p className="text-xs font-semibold text-[#DCD6CC]">Combined Starting Setup</p>
                  <div className="text-4xl sm:text-[2.75rem] font-extrabold text-[#F8F5EF] leading-none">
                    <AnimatedNairaFigure amount={totalSetup} symbolClassName="text-[#B96850]" />
                  </div>
                </div>
                <div className="space-y-1.5 sm:pl-6 sm:border-l border-[#3A3A35]">
                  <p className="text-xs font-semibold text-[#DCD6CC]">Combined Starting Monthly</p>
                  <div className="text-4xl sm:text-[2.75rem] font-extrabold text-[#EBDDC8] leading-none">
                    <AnimatedNairaFigure
                      amount={totalMonthly}
                      symbolClassName="text-[#C6D1BC]"
                      suffix="/mo"
                      suffixClassName="text-sm font-semibold text-[#EAE5DB] ml-1.5"
                    />
                  </div>
                </div>
              </div>

              {selectedServices.length > 0 ? (
                <ul className="divide-y divide-[#3A3A35]/70">
                  {selectedServices.map((s) => (
                    <li key={s.id} className="py-3 flex items-center justify-between gap-4 text-sm">
                      <div className="min-w-0">
                        <p className="font-bold text-[#F8F5EF] truncate">
                          {s.code}. {s.name}
                        </p>
                        <p className="text-xs text-[#EAE5DB] tabular-nums">
                          {formatNaira(s.setupPriceNgn)} setup · {formatNaira(s.monthlyPriceNgn)}/mo
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleService(s.id)}
                        aria-label={`Remove ${s.name} from estimate`}
                        className="p-1.5 rounded-lg text-[#EAE5DB] hover:text-[#F8F5EF] hover:bg-[#3A3A35] transition-colors cursor-pointer shrink-0"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-[#EFEAE1] py-2">
                  Choose any combination of systems above to compute your starting setup
                  and monthly investment.
                </p>
              )}
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center gap-3 pt-2">
              <Link
                to={`/contact${selectedNames ? `?service=${encodeURIComponent(selectedNames)}` : ''}`}
                className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-bold text-[#F8F5EF] bg-[#B96850] hover:bg-[#A3553E] rounded-xl transition-all duration-200 hover:-translate-y-0.5 whitespace-nowrap"
              >
                <span>Request Formal Quotation</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/use-cases"
                className="inline-flex items-center justify-center gap-2 px-5 py-3.5 text-sm font-bold text-[#F8F5EF] border border-[#4A4A44] hover:border-[#A7B29B] rounded-xl transition-colors whitespace-nowrap shrink-0"
              >
                <span>Explore Use Cases</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 rounded-2xl bg-[#FFFFFF] border border-[#DCD6CC] p-7 sm:p-8 flex flex-col justify-between gap-6">
            <div className="space-y-5">
              <div className="flex items-start gap-3.5">
                <Info className="w-5 h-5 text-[#B96850] shrink-0 mt-0.5" />
                <div className="space-y-3">
                  <h2 className="text-lg font-extrabold text-[#242421]">
                    Commercial Quotation Policy
                  </h2>
                  <p className="text-sm text-[#262622] leading-relaxed">
                    {content.homepage.pricingDisclaimer}
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-5 border-t border-[#DCD6CC] space-y-2">
              <p className="text-xs font-bold uppercase tracking-wider text-[#3B4732]">
                Need guidance choosing?
              </p>
              <p className="text-xs text-[#2B2B27] leading-relaxed font-medium">
                Ask Mara on the Home or Use Cases page to assess your current enquiry channels and
                recommend a practical starting stack.
              </p>
            </div>
          </div>
        </Reveal>

        {/* Comparison Ledger */}
        <Reveal className="space-y-5">
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#242421]">
              Side-by-Side Investment Ledger
            </h2>
            <span className="text-xs font-semibold text-[#3B4732]">All figures in NGN (₦)</span>
          </div>

          <div className="rounded-2xl bg-[#FFFFFF] border border-[#DCD6CC] overflow-hidden shadow-[0_14px_36px_-26px_rgba(36,36,33,0.16)]">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#DCD6CC] bg-[#F8F5EF] text-xs font-bold uppercase tracking-wider text-[#2B2B27]">
                    <th className="py-4 px-6">System</th>
                    <th className="py-4 px-6">Best Suited For</th>
                    <th className="py-4 px-6 text-right">Starting Setup</th>
                    <th className="py-4 px-6 text-right">Starting Monthly</th>
                    <th className="py-4 px-6 text-right">Estimator</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DCD6CC] text-sm">
                  {catalog.map((service) => {
                    const isSelected = selectedIds.includes(service.id);
                    return (
                      <tr key={service.id} className="hover:bg-[#F8F5EF]/60 transition-colors">
                        <td className="py-5 px-6 align-middle">
                          <p className="font-extrabold text-[#242421]">
                            {service.code}. {service.name}
                          </p>
                        </td>
                        <td className="py-5 px-6 align-middle text-xs text-[#2B2B27] max-w-sm leading-relaxed font-medium">
                          {service.idealFor}
                        </td>
                        <td className="py-5 px-6 align-middle text-right font-extrabold text-base text-[#242421] tabular-nums whitespace-nowrap">
                          {formatNaira(service.setupPriceNgn)}
                        </td>
                        <td className="py-5 px-6 align-middle text-right font-extrabold text-base text-[#242421] tabular-nums whitespace-nowrap">
                          {formatNaira(service.monthlyPriceNgn)}
                          <span className="text-xs font-semibold text-[#3B4732] ml-0.5">/mo</span>
                        </td>
                        <td className="py-5 px-6 align-middle text-right">
                          <button
                            type="button"
                            onClick={() => toggleService(service.id)}
                            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                              isSelected
                                ? 'bg-[#242421] text-[#F8F5EF]'
                                : 'border border-[#DCD6CC] bg-[#FFFFFF] text-[#242421] hover:border-[#B96850] hover:text-[#B96850]'
                            }`}
                          >
                            {isSelected ? 'Included' : 'Add'}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </Reveal>
      </div>
    </PageTransition>
  );
}
