export function HeroAmbientGlow() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden z-[2]"
    >
      {/* Calm deep-charcoal veil to keep the hero refined and atmospheric */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 100% 100% at 78% 50%, rgba(28,28,25,0.46) 0%, rgba(20,20,18,0.74) 58%, rgba(18,18,16,0.86) 100%)',
        }}
      />

      {/* Primary champagne & soft terracotta breathing halo positioned beside the headline */}
      <div className="hero-halo-primary" />

      {/* Secondary subtle ambient depth layer */}
      <div className="hero-halo-secondary" />

      {/* Soft feathered bottom horizon glow */}
      <div className="hero-halo-horizon" />

      {/* Centered readability veil placed above the glows and strictly below text */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 86% 68% at 50% 50%, rgba(20,20,18,0.68) 0%, rgba(20,20,18,0.34) 58%, transparent 100%)',
        }}
      />

      {/* Fine bottom horizon accent rule */}
      <div
        className="absolute bottom-0 inset-x-0 h-px"
        style={{
          background:
            'linear-gradient(90deg, transparent 0%, rgba(235,221,200,0.28) 28%, rgba(212,130,105,0.45) 56%, rgba(235,221,200,0.2) 82%, transparent 100%)',
        }}
      />
    </div>
  );
}
