import { useRef, useState } from 'react';
import { Plus } from 'lucide-react';
import type { FaqItem } from '../types/nazrene.ts';
import { Reveal } from './MotionPrimitives.tsx';

interface FaqAccordionProps {
  items: FaqItem[];
}

export function FaqAccordion({ items }: FaqAccordionProps) {
  const visibleItems = items
    .filter((item) => item.visible)
    .sort((a, b) => a.order - b.order);

  const [openId, setOpenId] = useState<string | null>(visibleItems[0]?.id ?? null);
  const triggerRefs = useRef<(HTMLButtonElement | null)[]>([]);

  if (visibleItems.length === 0) return null;

  function handleKeyDown(e: React.KeyboardEvent<HTMLButtonElement>, index: number) {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      const next = (index + 1) % visibleItems.length;
      triggerRefs.current[next]?.focus();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      const prev = (index - 1 + visibleItems.length) % visibleItems.length;
      triggerRefs.current[prev]?.focus();
    } else if (e.key === 'Home') {
      e.preventDefault();
      triggerRefs.current[0]?.focus();
    } else if (e.key === 'End') {
      e.preventDefault();
      triggerRefs.current[visibleItems.length - 1]?.focus();
    }
  }

  return (
    <div className="space-y-3.5 sm:space-y-4">
      {visibleItems.map((item, idx) => {
        const isOpen = openId === item.id;
        const triggerId = `faq-trigger-${item.id}`;
        const panelId = `faq-panel-${item.id}`;

        return (
          <Reveal key={item.id} delay={Math.min(idx * 0.08, 0.36)} duration={0.7}>
            <div
              className={`rounded-2xl border transition-all duration-300 ${
                isOpen
                  ? 'bg-[#FFFFFF] border-[#B96850]/55 shadow-[0_16px_38px_-22px_rgba(36,36,33,0.22)]'
                  : 'bg-[#F8F5EF]/80 border-[#DCD6CC] hover:border-[#242421]/30 hover:bg-[#FFFFFF] shadow-[0_8px_24px_-22px_rgba(36,36,33,0.16)]'
              }`}
            >
              <button
                ref={(el) => {
                  triggerRefs.current[idx] = el;
                }}
                id={triggerId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpenId(isOpen ? null : item.id)}
                onKeyDown={(e) => handleKeyDown(e, idx)}
                className="w-full min-h-[64px] px-5 sm:px-6 py-4 sm:py-5 flex items-center justify-between gap-4 text-left cursor-pointer group rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B96850] focus-visible:ring-inset active:scale-[0.995] transition-transform"
              >
                <span className="flex items-start gap-3 min-w-0">
                  <span
                    aria-hidden="true"
                    className={`mt-2 w-1.5 h-1.5 rounded-full shrink-0 transition-colors duration-300 ${
                      isOpen ? 'bg-[#B96850]' : 'bg-[#DCD6CC] group-hover:bg-[#B96850]/65'
                    }`}
                  />
                  <span
                    className={`text-[15px] sm:text-[17px] font-bold leading-snug transition-colors duration-200 ${
                      isOpen
                        ? 'text-[#1D1D1A]'
                        : 'text-[#242421] group-hover:text-[#B96850]'
                    }`}
                  >
                    {item.question}
                  </span>
                </span>

                <span
                  aria-hidden="true"
                  className={`shrink-0 w-9 h-9 rounded-xl border flex items-center justify-center transition-all duration-300 ease-out ${
                    isOpen
                      ? 'bg-[#B96850] border-[#B96850] text-[#FFFFFF] rotate-45 shadow-[0_6px_16px_-8px_rgba(185,104,80,0.75)]'
                      : 'bg-[#FFFFFF] border-[#DCD6CC] text-[#242421] rotate-0 group-hover:border-[#B96850]/50'
                  }`}
                >
                  <Plus className="w-4 h-4 stroke-[2.4]" />
                </span>
              </button>

              <div
                id={panelId}
                role="region"
                aria-labelledby={triggerId}
                data-open={isOpen ? 'true' : 'false'}
                className="faq-answer-grid"
              >
                <div className="faq-answer-inner">
                  <div className="px-5 sm:px-6 pb-5 sm:pb-6 pt-1 pl-9 sm:pl-10">
                    <div className="border-t border-[#EAE4D9] pt-4">
                      <p className="text-[14.5px] sm:text-[15.5px] font-medium text-[#2A2A26] leading-relaxed">
                        {item.answer}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </Reveal>
        );
      })}
    </div>
  );
}
