import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  GitBranch,
  MessageSquareText,
  PhoneCall,
  Target,
} from 'lucide-react';
import { BrandMarquee } from '../components/BrandMarquee.tsx';
import { FaqAccordion } from '../components/FaqAccordion.tsx';
import { HeroAmbientGlow } from '../components/HeroAmbientGlow.tsx';
import { HeroStarfield } from '../components/HeroStarfield.tsx';
import { MaraAvatar } from '../components/MaraAvatar.tsx';
import { MaraChat } from '../components/MaraChat.tsx';
import { EASE_OUT_EXPO, PageTransition, Reveal } from '../components/MotionPrimitives.tsx';
import { AnimatedNairaFigure, SpotlightCard } from '../components/PricingVisuals.tsx';
import { WorkflowValueSection } from '../components/WorkflowValueSection.tsx';
import { useSiteContent } from '../context/SiteContentContext.tsx';
import { sanitizeHref } from '../data/defaultSiteContent.ts';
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

interface HomePageProps {
  overrideContent?: SiteContent;
  previewMode?: boolean;
}

function ActionLink({
  to,
  className,
  children,
  onAnchorClick,
}: {
  to: string;
  className: string;
  children: React.ReactNode;
  onAnchorClick?: (id: string) => void;
}) {
  const safe = sanitizeHref(to, '/');
  if (safe.startsWith('#')) {
    return (
      <button
        type="button"
        onClick={() => onAnchorClick?.(safe.slice(1))}
        className={className}
      >
        {children}
      </button>
    );
  }
  if (/^https?:\/\//i.test(safe) || /^mailto:/i.test(safe) || /^tel:/i.test(safe)) {
    return (
      <a href={safe} target="_blank" rel="noopener noreferrer" className={className}>
        {children}
      </a>
    );
  }
  return (
    <Link to={safe} className={className}>
      {children}
    </Link>
  );
}

export function HomePage({ overrideContent, previewMode = false }: HomePageProps) {
  const { content: publishedContent } = useSiteContent();
  const content = overrideContent ?? publishedContent;
  const hp = content.homepage;

  const visibleServices = [...content.services]
    .filter((service) => service.visible)
    .sort((a, b) => a.displayOrder - b.displayOrder);

  const visiblePricingServices = [...content.services]
    .filter((service) => service.visible && service.pricingVisible)
    .sort((a, b) => a.displayOrder - b.displayOrder);

  function scrollToSection(id: string) {
    if (previewMode) return;
    const el = document.getElementById(id) || document.getElementById('meet-mara');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  return (
    <PageTransition>
      {/* 1. HERO SECTION */}
      <section className="relative w-full bg-[#242421] text-[#F8F5EF] overflow-hidden border-b border-[#363631]">
        <HeroStarfield videoUrl={hp.heroMediaUrl} posterUrl={hp.heroPosterUrl} />
        <HeroAmbientGlow />

        <div className="relative z-10 max-w-7xl mx-auto px-6 sm:px-10 lg:px-12 min-h-[540px] sm:min-h-[580px] lg:min-h-[640px] py-20 sm:py-24 lg:py-28 flex items-center justify-center text-center">
          <div className="w-full max-w-6xl mx-auto space-y-7 flex flex-col items-center">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, ease: EASE_OUT_EXPO }}
              className="flex items-center justify-center gap-3"
            >
              <span className="h-[2px] w-8 bg-[#B96850]" aria-hidden="true" />
              <p className="text-xs font-bold tracking-[0.16em] uppercase text-[#EBDDC8]">
                {hp.heroEyebrow}
              </p>
              <span className="h-[2px] w-8 bg-[#B96850]" aria-hidden="true" />
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.06, ease: EASE_OUT_EXPO }}
              className="w-full font-extrabold tracking-[-0.025em] text-[#F8F5EF] leading-[1.09] text-center"
              style={{ fontSize: 'clamp(2.2rem, 4.6vw, 4rem)' }}
            >
              <span className="block">{hp.heroHeadline}</span>
              {hp.heroHighlight && (
                <span className="block text-[#EBDDC8] mt-1.5">
                  <span className="font-editorial italic font-normal text-[#B96850]">
                    {hp.heroHighlight}
                  </span>
                </span>
              )}
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.12, ease: EASE_OUT_EXPO }}
              className="text-base sm:text-lg lg:text-[19px] font-semibold text-[#F5F1EA] leading-relaxed w-full max-w-4xl mx-auto text-center"
            >
              {hp.heroSupportingText}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.18, ease: EASE_OUT_EXPO }}
              className="flex flex-col sm:flex-row sm:items-center justify-center gap-4 pt-2"
            >
              <ActionLink
                to={hp.heroPrimaryCtaTo}
                onAnchorClick={scrollToSection}
                className="group inline-flex items-center justify-center gap-2.5 px-7 py-3.5 text-sm font-bold text-[#F8F5EF] bg-[#B96850] hover:bg-[#A3553E] rounded-xl shadow-[0_12px_28px_-10px_rgba(185,104,80,0.65)] transition-all duration-200 hover:-translate-y-0.5 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>{hp.heroPrimaryCtaLabel}</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
              </ActionLink>

              {hp.heroSecondaryCtaLabel && (
                <ActionLink
                  to={hp.heroSecondaryCtaTo}
                  onAnchorClick={scrollToSection}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-bold text-[#F8F5EF] bg-[#242421]/60 hover:bg-[#242421] border border-[#F8F5EF]/25 hover:border-[#EBDDC8] rounded-xl backdrop-blur-sm transition-all duration-200 hover:-translate-y-0.5 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>{hp.heroSecondaryCtaLabel}</span>
                </ActionLink>
              )}
            </motion.div>
          </div>
        </div>
      </section>

      {/* 2. MOVING BRAND / SERVICE MARQUEE */}
      <Reveal duration={0.65}>
        <BrandMarquee settings={content.marquee} />
      </Reveal>

      {/* 3. INTRODUCTION TO NAZRENE AI */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-20 sm:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          <Reveal className="lg:col-span-5 space-y-4">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#B96850]">
              {hp.introEyebrow}
            </p>
            <h2 className="font-editorial text-3xl sm:text-4xl text-[#242421] leading-[1.12]">
              {hp.introHeadline}
            </h2>
          </Reveal>

          <Reveal delay={0.08} className="lg:col-span-7 space-y-6">
            <p className="text-base sm:text-lg font-medium text-[#242421] leading-relaxed">
              {hp.introBody}
            </p>
            {hp.introSubtext && (
              <p className="text-[15px] text-[#2B2B27] leading-relaxed font-medium">{hp.introSubtext}</p>
            )}
            {hp.introPoints.length > 0 && (
              <ul className="pt-4 border-t border-[#DCD6CC] space-y-3">
                {hp.introPoints.map((point, idx) => (
                  <li key={`${idx}-${point}`} className="flex items-start gap-3 text-[15px] text-[#242421] font-medium">
                    <Check className="w-4 h-4 text-[#B96850] shrink-0 mt-1" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            )}
          </Reveal>
        </div>
      </section>

      {/* 4. HOW NAZRENE AI HELPS BUSINESSES */}
      <section className="border-t border-[#DCD6CC] bg-[#FFFFFF]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-20 sm:py-24 space-y-12">
          <Reveal className="max-w-2xl space-y-3">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#3B4732]">
              {hp.howItHelpsEyebrow}
            </p>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#242421] leading-[1.12]">
              {hp.howItHelpsHeadline}
            </h2>
            <p className="text-[15px] sm:text-base text-[#2B2B27] leading-relaxed font-medium">
              {hp.howItHelpsSubtitle}
            </p>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-0 border-t border-[#DCD6CC]">
            {hp.howItHelpsItems.map((item, idx) => (
              <Reveal
                key={item.id}
                delay={Math.min(idx * 0.09, 0.36)}
                className="py-8 border-b border-[#DCD6CC] flex items-start gap-4"
              >
                <span
                  aria-hidden="true"
                  className="w-2.5 h-2.5 rounded-full bg-[#B96850] mt-2 shrink-0"
                />
                <div className="space-y-2 min-w-0">
                  <h3 className="text-lg sm:text-xl font-bold text-[#242421]">{item.title}</h3>
                  <p className="text-[15px] text-[#2B2B27] leading-relaxed font-medium">{item.description}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 5. WORKFLOW ILLUSTRATION: TIME SAVED, EFFICIENCY & COMPARISON */}
      <WorkflowValueSection content={hp} />

      {/* 6. SERVICES OVERVIEW */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-20 sm:py-24 space-y-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#DCD6CC]">
          <Reveal className="max-w-2xl space-y-3">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#B96850]">
              {hp.servicesOverviewEyebrow}
            </p>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#242421] leading-[1.12]">
              {hp.servicesOverviewHeadline}
            </h2>
            <p className="text-[15px] sm:text-base text-[#2B2B27] leading-relaxed font-medium">
              {hp.servicesOverviewSubtitle}
            </p>
          </Reveal>

          <Link
            to="/services"
            className="inline-flex items-center gap-2 text-sm font-bold text-[#242421] hover:text-[#B96850] transition-colors whitespace-nowrap shrink-0"
          >
            <span>Explore Full Services</span>
            <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-7">
          {visibleServices.map((service, idx) => {
            const Icon = getServiceIcon(service.id);
            return (
              <Reveal key={service.id} delay={Math.min(idx * 0.1, 0.4)}>
                <article className="h-full rounded-2xl bg-[#FFFFFF] border border-[#DCD6CC] hover:border-[#242421]/35 hover:shadow-[0_18px_40px_-24px_rgba(36,36,33,0.22)] hover:-translate-y-0.5 active:scale-[0.99] transition-all duration-300 p-6 sm:p-8 flex flex-col justify-between gap-6">
                  <div className="space-y-4">
                    <div className="flex items-center gap-3.5">
                      <div className="w-10 h-10 rounded-xl bg-[#242421] text-[#F8F5EF] flex items-center justify-center shrink-0">
                        <Icon className="w-5 h-5" />
                      </div>
                      <span className="text-xs font-bold uppercase tracking-[0.12em] text-[#3B4732]">
                        {service.shortTitle}
                      </span>
                    </div>
                    <h3 className="text-xl sm:text-2xl font-extrabold text-[#242421] leading-snug">
                      {service.name}
                    </h3>
                    <p className="text-[15px] text-[#2B2B27] leading-relaxed font-medium">{service.summary}</p>
                  </div>

                  <div className="pt-5 border-t border-[#DCD6CC] flex items-center justify-between gap-4">
                    <span className="text-xs font-medium text-[#3B4732]">{service.idealFor.split(',')[0]}</span>
                    <Link
                      to={`/contact?service=${encodeURIComponent(service.name)}`}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-[#242421] hover:text-[#B96850] transition-colors whitespace-nowrap shrink-0"
                    >
                      <span>Enquire</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* 7. WHY CHOOSE PRACTICAL AI AUTOMATION */}
      <section className="border-y border-[#DCD6CC] bg-[#EFEBE3]/70">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-20 sm:py-24 space-y-12">
          <Reveal className="max-w-2xl space-y-3">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#3B4732]">
              {hp.whyChooseEyebrow}
            </p>
            <h2 className="font-editorial text-3xl sm:text-4xl text-[#242421] leading-[1.12]">
              {hp.whyChooseHeadline}
            </h2>
            <p className="text-[15px] sm:text-base text-[#2B2B27] leading-relaxed font-medium">
              {hp.whyChooseSubtitle}
            </p>
          </Reveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {hp.whyChooseItems.map((item, idx) => (
              <Reveal key={item.id} delay={Math.min(idx * 0.09, 0.36)}>
                <div className="h-full rounded-xl bg-[#FFFFFF] border border-[#DCD6CC] hover:border-[#242421]/30 hover:shadow-[0_14px_30px_-22px_rgba(36,36,33,0.18)] active:scale-[0.99] transition-all duration-300 p-6 space-y-3">
                  <span aria-hidden="true" className="block h-[2px] w-7 bg-[#B96850]" />
                  <h3 className="text-base sm:text-lg font-bold text-[#242421] leading-snug">
                    {item.title}
                  </h3>
                  <p className="text-sm text-[#2B2B27] leading-relaxed font-medium">{item.description}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 8. MEET MARA */}
      <section id="meet-mara" className="max-w-6xl mx-auto px-4 sm:px-6 py-20 sm:py-24 scroll-mt-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          <Reveal className="lg:col-span-5 space-y-6 lg:sticky lg:top-28">
            <div className="flex items-center gap-4">
              <MaraAvatar size="xl" showAvailability />
              <div className="space-y-1 min-w-0">
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#B96850]">
                  {hp.maraEyebrow}
                </p>
                <p className="text-lg font-extrabold text-[#242421]">Mara</p>
                <p className="text-xs font-semibold text-[#3B4732]">
                  Business Solutions Consultant
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#242421] leading-[1.12]">
                {hp.maraHeadline}
              </h2>
              <p className="text-[15px] sm:text-base text-[#2B2B27] leading-relaxed font-medium">
                {hp.maraDescription}
              </p>
            </div>

            {hp.maraHighlights.length > 0 && (
              <ul className="space-y-3 pt-4 border-t border-[#DCD6CC]">
                {hp.maraHighlights.map((highlight, idx) => (
                  <li key={`${idx}-${highlight}`} className="flex items-start gap-3 text-sm font-medium text-[#242421]">
                    <Check className="w-4 h-4 text-[#3B4732] shrink-0 mt-0.5" />
                    <span className="leading-relaxed">{highlight}</span>
                  </li>
                ))}
              </ul>
            )}

            <div className="pt-2">
              <Link
                to="/use-cases"
                className="inline-flex items-center gap-2 text-sm font-bold text-[#242421] hover:text-[#B96850] transition-colors"
              >
                <span>Explore Use Cases — Solutions in Action</span>
                <ArrowUpRight className="w-4 h-4" />
              </Link>
            </div>
          </Reveal>

          <Reveal delay={0.12} className="lg:col-span-7">
            <MaraChat
              mode="standard"
              title="Mara"
              subtitle="Business Solutions Consultant · Nazrene AI"
            />
          </Reveal>
        </div>
      </section>

      {/* 9. FREQUENTLY ASKED QUESTIONS */}
      <section className="border-t border-[#DCD6CC] bg-[#FFFFFF]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-20 sm:py-24 space-y-10">
          <Reveal className="space-y-3">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#3B4732]">
              {hp.faqEyebrow}
            </p>
            <h2 className="font-editorial text-3xl sm:text-4xl text-[#242421] leading-[1.12]">
              {hp.faqHeadline}
            </h2>
            <p className="text-[15px] sm:text-base text-[#2B2B27] leading-relaxed font-medium">
              {hp.faqSubtitle}
            </p>
          </Reveal>

          <FaqAccordion items={content.faqs} />
        </div>
      </section>

      {/* 10. PRICING — FINAL MAIN CONTENT SECTION */}
      {visiblePricingServices.length > 0 && (
        <section id="pricing" className="border-t border-[#DCD6CC] bg-[#F8F5EF]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-20 sm:py-24 space-y-12">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#DCD6CC]">
              <Reveal className="max-w-2xl space-y-3">
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#B96850]">
                  {hp.pricingEyebrow}
                </p>
                <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#242421] leading-[1.12]">
                  {hp.pricingHeadline}
                </h2>
                <p className="text-[15px] sm:text-base text-[#2B2B27] leading-relaxed font-medium">
                  {hp.pricingSubtitle}
                </p>
              </Reveal>

              <Link
                to="/pricing"
                className="inline-flex items-center gap-2 text-sm font-bold text-[#242421] hover:text-[#B96850] transition-colors whitespace-nowrap shrink-0"
              >
                <span>Open Pricing Estimator</span>
                <ArrowUpRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {visiblePricingServices.map((service, idx) => (
                <Reveal key={service.id} delay={Math.min(idx * 0.1, 0.36)}>
                  <SpotlightCard className="h-full bg-[#FFFFFF] border border-[#DCD6CC] hover:border-[#242421]/35 active:scale-[0.99] transition-all duration-300 shadow-[0_12px_32px_-24px_rgba(36,36,33,0.16)]">
                    <div className="h-full p-6 sm:p-8 flex flex-col justify-between gap-6">
                      <div className="space-y-4">
                        <div className="flex items-start justify-between gap-4">
                          <div className="space-y-1">
                            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#3B4732]">
                              {service.shortTitle}
                            </p>
                            <h3 className="text-xl font-extrabold text-[#242421]">
                              {service.name}
                            </h3>
                          </div>
                        </div>

                        <p className="text-sm text-[#2B2B27] leading-relaxed font-medium">
                          {service.pricingDescription || service.summary}
                        </p>

                        <div className="rounded-xl bg-[#242421] text-[#F8F5EF] p-5 grid grid-cols-1 sm:grid-cols-2 gap-5">
                          <div className="space-y-1">
                            <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#C6D1BC]">
                              Starting Setup
                            </p>
                            <div className="text-3xl font-extrabold text-[#F8F5EF] leading-none">
                              <AnimatedNairaFigure
                                amount={service.setupPriceNgn}
                                symbolClassName="text-[#B96850]"
                              />
                            </div>
                          </div>

                          <div className="space-y-1 pt-4 sm:pt-0 border-t sm:border-t-0 sm:pl-5 sm:border-l border-[#3A3A35]">
                            <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#C6D1BC]">
                              Starting Monthly
                            </p>
                            <div className="text-2xl sm:text-[1.65rem] font-extrabold text-[#EBDDC8] leading-none">
                              <AnimatedNairaFigure
                                amount={service.monthlyPriceNgn}
                                symbolClassName="text-[#B96850]"
                                suffix="/mo"
                                suffixClassName="text-xs font-semibold text-[#EFEAE1] ml-1"
                              />
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-4 pt-2">
                        <span className="text-xs text-[#3B4732] font-semibold">
                          {service.pricingNote || 'Starting price'}
                        </span>
                        <Link
                          to={`/contact?service=${encodeURIComponent(service.name)}`}
                          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#242421] hover:text-[#B96850] transition-colors whitespace-nowrap shrink-0"
                        >
                          <span>Request Quote</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    </div>
                  </SpotlightCard>
                </Reveal>
              ))}
            </div>

            <p className="text-xs text-[#3B4732] leading-relaxed max-w-4xl font-semibold">
              {hp.pricingDisclaimer}
            </p>
          </div>
        </section>
      )}

      {/* 11. CONTACT / FINAL CALL TO ACTION */}
      <section className="border-t border-[#363631] bg-[#242421] text-[#F8F5EF]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-20 sm:py-24">
          <div className="rounded-2xl border border-[#3B3B35] bg-[#1C1C19]/90 p-8 sm:p-12 lg:p-14 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <Reveal className="max-w-2xl space-y-4">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#B96850]">
                {hp.finalCtaEyebrow}
              </p>
              <h2 className="font-editorial text-3xl sm:text-5xl text-[#F8F5EF] leading-[1.08]">
                {hp.finalCtaHeadline}
              </h2>
              <p className="text-[15px] sm:text-base text-[#DCD6CC] leading-relaxed">
                {hp.finalCtaBody}
              </p>
            </Reveal>

            <Reveal delay={0.12} className="flex flex-col sm:flex-row lg:flex-col xl:flex-row items-stretch sm:items-center gap-3 shrink-0">
              <ActionLink
                to={hp.finalCtaPrimaryTo}
                onAnchorClick={scrollToSection}
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 text-sm font-bold text-[#F8F5EF] bg-[#B96850] hover:bg-[#A3553E] rounded-xl transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.98] whitespace-nowrap cursor-pointer"
              >
                <span>{hp.finalCtaPrimaryLabel}</span>
                <ArrowRight className="w-4 h-4" />
              </ActionLink>
              {hp.finalCtaSecondaryLabel && (
                <ActionLink
                  to={hp.finalCtaSecondaryTo}
                  onAnchorClick={scrollToSection}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-bold text-[#F8F5EF] border border-[#4A4A44] hover:border-[#A7B29B] active:scale-[0.98] rounded-xl transition-all duration-200 whitespace-nowrap cursor-pointer"
                >
                  <span>{hp.finalCtaSecondaryLabel}</span>
                </ActionLink>
              )}
            </Reveal>
          </div>
        </div>
      </section>
      {/* 12. FOOTER rendered by Layout */}
    </PageTransition>
  );
}
