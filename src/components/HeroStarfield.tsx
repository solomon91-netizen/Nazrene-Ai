import { useCallback, useEffect, useRef, useState } from 'react';

interface StarParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
  phase: number;
  color: string;
}

const FALLBACK_COLORS = ['248,245,239', '235,221,200', '210,122,95'];

interface HeroStarfieldProps {
  videoUrl?: string;
  posterUrl?: string;
}

export function HeroStarfield({
  videoUrl = '/videos/nazrene-hero-loop.mp4',
  posterUrl = '/videos/nazrene-hero-poster.jpg',
}: HeroStarfieldProps) {
  const isImageUrl = /\.(png|jpe?g|webp|gif)(\?.*)?$/i.test(videoUrl);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [reducedMotion, setReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  const [videoPlaying, setVideoPlaying] = useState(false);
  const [useCanvasFallback, setUseCanvasFallback] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  const attemptVideoPlay = useCallback(() => {
    const video = videoRef.current;
    if (!video || reducedMotion) return;

    // Ensure React/DOM muted + playsInline attributes are explicitly set before play()
    video.defaultMuted = true;
    video.muted = true;
    video.playsInline = true;
    video.setAttribute('muted', '');
    video.setAttribute('playsinline', '');

    const playPromise = video.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        setUseCanvasFallback(true);
      });
    }
  }, [reducedMotion]);

  useEffect(() => {
    if (reducedMotion) {
      videoRef.current?.pause();
      return;
    }

    attemptVideoPlay();

    // Watchdog: if video hasn't started advancing after 900ms (e.g. strict iframe policy),
    // activate smooth 60fps Canvas particle motion so the hero never appears frozen.
    const timer = window.setTimeout(() => {
      const video = videoRef.current;
      if (!video || video.paused || video.currentTime === 0) {
        setUseCanvasFallback(true);
      }
    }, 900);

    return () => window.clearTimeout(timer);
  }, [attemptVideoPlay, reducedMotion]);

  // Lightweight live Canvas fallback ONLY when autoplay is blocked by browser/iframe
  useEffect(() => {
    if (!useCanvasFallback || reducedMotion || videoPlaying) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let rafId = 0;
    let stars: StarParticle[] = [];

    const setup = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = width < 768 ? 55 : 120;
      stars = Array.from({ length: count }, (_, i) => {
        const depth = (i % 3) * 0.35 + 0.4;
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (0.28 + Math.random() * 0.45) * depth,
          vy: (-0.12 - Math.random() * 0.25) * depth,
          radius: 1.1 + depth * 1.8,
          alpha: 0.35 + depth * 0.5,
          phase: Math.random() * Math.PI * 2,
          color: FALLBACK_COLORS[i % FALLBACK_COLORS.length],
        };
      });
    };

    const draw = (t: number) => {
      ctx.clearRect(0, 0, width, height);
      for (const s of stars) {
        s.x = (s.x + s.vx) % width;
        s.y = (s.y + s.vy + height) % height;
        const twinkle = 0.55 + 0.45 * Math.sin(t * 0.002 + s.phase);
        const a = s.alpha * twinkle;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${s.color},${a.toFixed(3)})`;
        ctx.fill();
      }
      rafId = window.requestAnimationFrame(draw);
    };

    setup();
    rafId = window.requestAnimationFrame(draw);
    window.addEventListener('resize', setup);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', setup);
    };
  }, [useCanvasFallback, reducedMotion, videoPlaying]);

  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 overflow-hidden pointer-events-none bg-[#242421]"
    >
      {reducedMotion ? (
        <img
          src="/videos/nazrene-hero-poster.jpg"
          alt=""
          className="w-full h-full object-cover object-center"
        />
      ) : (
        <>
          <video
            ref={(el) => {
              videoRef.current = el;
              if (el) {
                el.defaultMuted = true;
                el.muted = true;
                el.setAttribute('muted', '');
                el.setAttribute('playsinline', '');
              }
            }}
            className={`w-full h-full object-cover object-center transition-opacity duration-500 ${
              useCanvasFallback && !videoPlaying ? 'opacity-0' : 'opacity-100'
            }`}
            src={isImageUrl ? '/videos/nazrene-hero-loop.mp4' : videoUrl}
            poster={isImageUrl ? videoUrl : posterUrl}
            autoPlay={!isImageUrl}
            muted
            loop
            playsInline
            preload="auto"
            onLoadedMetadata={attemptVideoPlay}
            onCanPlay={attemptVideoPlay}
            onPlaying={() => {
              setVideoPlaying(true);
              setUseCanvasFallback(false);
            }}
            onTimeUpdate={() => {
              if (videoRef.current && videoRef.current.currentTime > 0.05) {
                setVideoPlaying(true);
                setUseCanvasFallback(false);
              }
            }}
            onError={() => setUseCanvasFallback(true)}
          />

          {useCanvasFallback && !videoPlaying && (
            <canvas ref={canvasRef} className="absolute inset-0 w-full h-full block" />
          )}
        </>
      )}

      {/* Subtle directional scrim strictly behind left text for readability */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(90deg, rgba(36,36,33,0.62) 0%, rgba(36,36,33,0.22) 52%, rgba(36,36,33,0.03) 100%)',
        }}
      />
    </div>
  );
}
