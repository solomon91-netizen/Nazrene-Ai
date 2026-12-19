import { Link } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';
import { PageTransition, Reveal } from '../components/MotionPrimitives.tsx';
import { ResilientImage } from '../components/ResilientImage.tsx';
import { useSiteContent } from '../context/SiteContentContext.tsx';
import type { SiteContent } from '../types/nazrene.ts';

export function AboutPage({ overrideContent }: { overrideContent?: SiteContent }) {
  const { content: publishedContent } = useSiteContent();
  const content = overrideContent ?? publishedContent;
  const ab = content.about;

  return (
    <PageTransition>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14 lg:py-20 space-y-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
            <p className="text-xs font-bold uppercase tracking-wider text-[#B96850]">
              {ab.eyebrow}
            </p>
            <h1
              className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#242421] leading-[1.08]"
              style={{ textWrap: 'balance' }}
            >
              {ab.headline}
            </h1>
            <p className="text-base sm:text-lg font-semibold text-[#1D1D1A] leading-relaxed">
              {ab.intro}
            </p>
            <p className="text-[15px] font-medium text-[#22221E] leading-relaxed">{ab.positioningBody}</p>
            <div className="pt-2 flex flex-wrap gap-4">
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-bold text-[#F8F5EF] bg-[#B96850] hover:bg-[#A3553E] rounded-xl transition-all duration-200 hover:-translate-y-0.5 whitespace-nowrap shrink-0"
              >
                <span>{ab.ctaPrimaryLabel}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/services"
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-bold text-[#242421] bg-[#FFFFFF] border border-[#DCD6CC] hover:border-[#242421] rounded-xl transition-colors whitespace-nowrap shrink-0"
              >
                <span>{ab.ctaSecondaryLabel}</span>
              </Link>
            </div>
          </div>

          <Reveal delay={0.1} className="lg:col-span-6 flex items-center">
            <div className="w-full aspect-[4/3] rounded-2xl overflow-hidden border border-[#DCD6CC] bg-[#FFFFFF] p-2 shadow-[0_18px_40px_-26px_rgba(36,36,33,0.22)]">
              <div className="w-full h-full rounded-xl overflow-hidden bg-[#F8F5EF]">
                <ResilientImage
                  src={ab.imageUrl}
                  alt={ab.headline}
                  className="w-full h-full object-cover object-center"
                  fallbackTitle="Nazrene AI"
                />
              </div>
            </div>
          </Reveal>
        </div>

        {/* Mission & Values */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 border-t border-[#DCD6CC] pt-16">
          <Reveal className="lg:col-span-5 space-y-4">
            <p className="text-xs font-bold uppercase tracking-wider text-[#3B4732]">
              {ab.missionHeading}
            </p>
            <h2 className="font-editorial text-2xl sm:text-3xl text-[#242421] leading-snug">
              {ab.positioningHeading}
            </h2>
            <p className="text-[15px] font-medium text-[#22221E] leading-relaxed">{ab.missionBody}</p>
          </Reveal>

          <Reveal delay={0.08} className="lg:col-span-7 rounded-2xl bg-[#FFFFFF] border border-[#DCD6CC] p-7 sm:p-8 space-y-5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#B96850]">
              {ab.valuesHeading}
            </h3>
            <ul className="space-y-3.5">
              {ab.values.map((value, idx) => (
                <li key={`${idx}-${value}`} className="flex items-start gap-3 text-[15px] text-[#242421] font-medium">
                  <Check className="w-4 h-4 text-[#3B4732] shrink-0 mt-1" />
                  <span className="leading-relaxed">{value}</span>
                </li>
              ))}
            </ul>
          </Reveal>
        </section>

        {/* Operating Principles */}
        <section className="border-t border-[#DCD6CC] pt-16 space-y-10">
          <Reveal className="max-w-2xl space-y-3">
            <p className="text-xs font-bold uppercase tracking-wider text-[#3B4732]">
              Operating Principles
            </p>
            <h2 className="text-3xl font-extrabold tracking-tight text-[#242421]">
              How we design and deliver practical systems.
            </h2>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {ab.principles.map((item, idx) => (
              <Reveal key={item.id} delay={Math.min(idx * 0.1, 0.3)}>
                <div className="h-full p-7 rounded-2xl bg-[#FFFFFF] border border-[#DCD6CC] hover:border-[#242421]/30 hover:shadow-[0_14px_30px_-22px_rgba(36,36,33,0.18)] active:scale-[0.99] transition-all duration-300 space-y-3">
                  <span aria-hidden="true" className="block h-[2px] w-7 bg-[#B96850]" />
                  <h3 className="text-xl font-extrabold text-[#242421]">{item.title}</h3>
                  <p className="text-[15px] font-medium text-[#22221E] leading-relaxed">{item.description}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </section>
      </div>
    </PageTransition>
  );
}
