import type { MarqueeSettings } from '../types/nazrene.ts';

interface BrandMarqueeProps {
  settings: MarqueeSettings;
}

const DEFAULT_PHRASES = [
  'Business Solutions',
  'Practical AI',
  'Customer Experience',
  'Smarter Operations',
  'Intelligent Workflows',
  'Business Efficiency',
  'Lead Management',
  'Digital Transformation',
];

function MarqueePhraseGroup({
  phrases,
  prefix,
  duplicate = false,
}: {
  phrases: string[];
  prefix: string;
  duplicate?: boolean;
}) {
  return (
    <div
      aria-hidden={duplicate ? 'true' : undefined}
      className={duplicate ? 'marquee-group marquee-duplicate' : 'marquee-group'}
    >
      {phrases.map((phrase, idx) => (
        <span
          key={`${prefix}-${idx}-${phrase}`}
          className="marquee-item text-[13px] sm:text-sm font-bold tracking-[0.09em] uppercase text-[#F8F5EF]"
          style={{ animationDelay: `${(idx % 4) * -0.95}s` }}
        >
          <span className="px-6 sm:px-9">{phrase}</span>
          <span
            aria-hidden="true"
            className="inline-block w-1.5 h-1.5 rotate-45 bg-[#D48269] shrink-0"
          />
        </span>
      ))}
    </div>
  );
}

export function BrandMarquee({ settings }: BrandMarqueeProps) {
  if (!settings.enabled) {
    return null;
  }

  const rawPhrases = settings.phrases?.filter((p) => p.trim().length > 0) ?? [];
  const basePhrases = rawPhrases.length > 0 ? rawPhrases : DEFAULT_PHRASES;

  // Ensure each half is comfortably wider than desktop viewports for a seamless loop
  const trackItems =
    basePhrases.length < 6 ? [...basePhrases, ...basePhrases] : [...basePhrases];

  return (
    <section
      aria-label="Core business capabilities"
      className="marquee-viewport bg-[#242421] border-y border-[#3A3A35] py-5 sm:py-6 select-none"
    >
      {/* Soft edge fades */}
      <div
        aria-hidden="true"
        className="pointer-events-none hidden sm:block absolute inset-y-0 left-0 w-24 z-10 bg-gradient-to-r from-[#242421] to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none hidden sm:block absolute inset-y-0 right-0 w-24 z-10 bg-gradient-to-l from-[#242421] to-transparent"
      />

      {/* Subtle warm ambient band */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(60% 140% at 50% 50%, rgba(185,104,80,0.14) 0%, rgba(235,221,200,0.06) 45%, transparent 80%)',
        }}
      />

      {/* Animated Inner Track (duplicated groups -> seamless -50% loop) */}
      <div className="marquee-track">
        <MarqueePhraseGroup phrases={trackItems} prefix="mq1" />
        <MarqueePhraseGroup phrases={trackItems} prefix="mq2" duplicate />
      </div>
    </section>
  );
}
