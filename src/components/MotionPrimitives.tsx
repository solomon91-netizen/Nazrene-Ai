import { useEffect, useRef, useState, type ReactNode } from 'react';
import { motion } from 'framer-motion';

export const EASE_OUT_EXPO: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function PageTransition({ children }: { children: ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
    >
      {children}
    </motion.div>
  );
}

interface RevealProps {
  children: ReactNode;
  delay?: number;
  duration?: number;
  className?: string;
}

/**
 * Lightweight IntersectionObserver scroll-reveal component.
 * Animates only opacity & transform (translateY 35px + scale 0.97 -> 1),
 * plays once per section, respects prefers-reduced-motion, and guarantees
 * content never stays hidden if JS observer APIs are unavailable.
 */
export function Reveal({
  children,
  delay = 0,
  duration = 0.78,
  className = '',
}: RevealProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [isVisible, setIsVisible] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return true;
    if (typeof IntersectionObserver === 'undefined') return true;
    return false;
  });

  useEffect(() => {
    if (isVisible) return;
    const node = ref.current;
    if (!node) return;

    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || typeof IntersectionObserver === 'undefined') {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting || entry.boundingClientRect.top < window.innerHeight * 0.96) {
            setIsVisible(true);
            observer.disconnect();
            break;
          }
        }
      },
      {
        rootMargin: '0px 0px -36px 0px',
        threshold: 0.06,
      }
    );

    observer.observe(node);

    // Safety fallback so content near the viewport never remains stuck invisible
    const fallbackTimer = window.setTimeout(() => {
      const rect = node.getBoundingClientRect();
      if (rect.top < window.innerHeight * 1.15) {
        setIsVisible(true);
        observer.disconnect();
      }
    }, 650);

    return () => {
      window.clearTimeout(fallbackTimer);
      observer.disconnect();
    };
  }, [isVisible]);

  return (
    <div
      ref={ref}
      className={`nazrene-reveal ${isVisible ? 'nazrene-reveal-visible' : ''} ${className}`}
      style={{
        transitionDuration: `${Math.round(duration * 1000)}ms`,
        transitionDelay: isVisible ? `${Math.round(delay * 1000)}ms` : '0ms',
      }}
    >
      {children}
    </div>
  );
}
