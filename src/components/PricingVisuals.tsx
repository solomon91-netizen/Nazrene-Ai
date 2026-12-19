import { useEffect, useRef, useState, type ReactNode } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { EASE_OUT_EXPO } from './MotionPrimitives.tsx';

/**
 * Smoothly interpolates and displays Nigerian Naira figures in bold, tabular typography.
 */
export function AnimatedNairaFigure({
  amount,
  className = '',
  symbolClassName = 'text-[#B96850]',
  suffix,
  suffixClassName = 'text-sm font-semibold opacity-70 ml-1',
}: {
  amount: number;
  className?: string;
  symbolClassName?: string;
  suffix?: string;
  suffixClassName?: string;
}) {
  const prefersReducedMotion = useReducedMotion();
  const [displayValue, setDisplayValue] = useState(amount);
  const currentRef = useRef(amount);

  useEffect(() => {
    if (prefersReducedMotion) {
      currentRef.current = amount;
      setDisplayValue(amount);
      return;
    }

    const startValue = currentRef.current;
    const delta = amount - startValue;
    if (delta === 0) return;

    const duration = 360;
    const startTime = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Cubic ease-out
      const eased = 1 - Math.pow(1 - progress, 3);
      const nextVal = Math.round(startValue + delta * eased);
      currentRef.current = nextVal;
      setDisplayValue(nextVal);
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        currentRef.current = amount;
        setDisplayValue(amount);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [amount, prefersReducedMotion]);

  return (
    <span className={`inline-flex items-baseline tabular-nums tracking-[-0.035em] ${className}`}>
      <span className={`font-bold mr-0.5 select-none ${symbolClassName}`} aria-hidden="true">
        ₦
      </span>
      <span className="sr-only">₦</span>
      <span>{displayValue.toLocaleString('en-NG')}</span>
      {suffix && <span className={suffixClassName}>{suffix}</span>}
    </span>
  );
}

/**
 * Architectural surface card with subtle pointer-tracking radial sheen and crisp hairline hover sweep.
 * Animates only compositor-friendly opacity and transform properties.
 */
export function SpotlightCard({
  children,
  className = '',
  spotlightColor = 'rgba(185, 104, 80, 0.085)',
  active = false,
  dark = false,
}: {
  children: ReactNode;
  className?: string;
  spotlightColor?: string;
  active?: boolean;
  dark?: boolean;
}) {
  const prefersReducedMotion = useReducedMotion();
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [coords, setCoords] = useState({ x: 50, y: 50 });
  const [isHovered, setIsHovered] = useState(false);

  function handleMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    if (prefersReducedMotion || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setCoords({ x, y });
  }

  return (
    <motion.div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      whileHover={prefersReducedMotion ? undefined : { y: -3 }}
      transition={{ duration: 0.2, ease: EASE_OUT_EXPO }}
      className={`group relative rounded-2xl transition-colors duration-200 min-w-0 ${className}`}
    >
      {/* Decorative hairline + spotlight contained in rounded layer without clipping card text */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]"
      >
        <span
          className={`absolute top-0 left-0 right-0 h-[2px] origin-left transition-transform duration-300 ease-out ${
            dark ? 'bg-[#B96850]' : 'bg-[#B96850]'
          } ${active ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'}`}
        />

        {!prefersReducedMotion && (
          <div
            className="absolute inset-0 transition-opacity duration-300"
            style={{
              opacity: isHovered || active ? 1 : 0,
              background: `radial-gradient(520px circle at ${coords.x}% ${coords.y}%, ${spotlightColor}, transparent 62%)`,
            }}
          />
        )}
      </div>

      <div className="relative z-10 h-full min-w-0">{children}</div>
    </motion.div>
  );
}
