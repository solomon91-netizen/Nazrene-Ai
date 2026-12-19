import { useEffect, useState, type ReactNode } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUpRight,
  Compass,
  CreditCard,
  Home,
  Layers,
  Mail,
  Menu,
  Users,
  X,
} from 'lucide-react';
import { useSiteContent } from '../context/SiteContentContext.tsx';
import { sanitizeHref } from '../data/defaultSiteContent.ts';
import { EASE_OUT_EXPO } from './MotionPrimitives.tsx';

interface LayoutProps {
  children: ReactNode;
  onOpenMaraDrawer?: () => void;
}

function isSafePublicRoute(to: string): boolean {
  const safe = sanitizeHref(to, '/');
  const lower = safe.toLowerCase();
  return !lower.startsWith('/admin');
}

function isExternalUrl(to: string): boolean {
  return /^https?:\/\//i.test(to) || /^mailto:/i.test(to) || /^tel:/i.test(to);
}

function normalizeNavDestination(to: string, label: string): string {
  const trimmed = to.trim();
  // Ensure "Use Cases" / legacy "/demo" links always route cleanly to the dedicated page
  if (trimmed === '/demo' || label.toLowerCase().includes('use case')) {
    return '/use-cases';
  }
  return trimmed;
}

function getNavIcon(to: string, label: string) {
  const key = `${to} ${label}`.toLowerCase();
  if (key.includes('service')) return Layers;
  if (key.includes('pricing')) return CreditCard;
  if (key.includes('use case') || key.includes('demo')) return Compass;
  if (key.includes('about')) return Users;
  if (key.includes('contact')) return Mail;
  return Home;
}

export function Layout({ children, onOpenMaraDrawer }: LayoutProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const { content } = useSiteContent();
  const nav = content.navigation;
  const isAdminRoute = location.pathname.startsWith('/admin');

  // Close mobile menu automatically on navigation
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  // Prevent background scroll and allow Escape to dismiss while mobile menu is open
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [mobileMenuOpen]);

  if (isAdminRoute) {
    return <div className="min-h-screen bg-[#F8F5EF] text-[#1D1D1A]">{children}</div>;
  }

  const rawNavItems = nav.navLinks
    .filter((item) => item.visible && isSafePublicRoute(item.to))
    .map((item) => ({
      ...item,
      to: normalizeNavDestination(item.to, item.label),
      label: item.label.trim().toLowerCase() === 'demo' ? 'Use Cases' : item.label,
    }));

  // Ensure Home is visible in the glass navigation bar alongside core routes
  const hasHome = rawNavItems.some((item) => item.to === '/');
  const navItems = hasHome
    ? rawNavItems
    : [{ id: 'nav-home', label: 'Home', to: '/', visible: true }, ...rawNavItems];

  const solutionFooterLinks = nav.footerLinks
    .filter((item) => item.visible && item.column === 'solutions' && isSafePublicRoute(item.to))
    .map((item) => ({
      ...item,
      to: normalizeNavDestination(item.to, item.label),
      label:
        item.label.toLowerCase().includes('interactive demo') ||
        item.label.trim().toLowerCase() === 'demo'
          ? 'Use Cases'
          : item.label,
    }));

  const companyFooterLinks = nav.footerLinks.filter(
    (item) => item.visible && item.column === 'company' && isSafePublicRoute(item.to)
  );
  const socialLinks = nav.socialLinks.filter((item) => item.visible && item.url.trim().length > 0);

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F5EF] text-[#1D1D1A] overflow-x-clip">
      {/* Subtle Backdrop Scrim When Mobile Menu Is Open */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.24, ease: EASE_OUT_EXPO }}
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
            className="fixed inset-0 z-30 bg-[#1D1D1A]/35 backdrop-blur-[2px] lg:hidden"
          />
        )}
      </AnimatePresence>

      {/* Transparent Glass Navigation Header */}
      <header className="sticky top-0 z-40 px-3 sm:px-5 pt-2.5 pb-1 pointer-events-none">
        <div className="pointer-events-auto max-w-6xl mx-auto px-4 sm:px-6 h-16 rounded-2xl bg-[#F8F5EF]/74 backdrop-blur-xl border border-[#FFFFFF]/70 ring-1 ring-[#242421]/8 shadow-[0_14px_40px_-20px_rgba(36,36,33,0.26)] flex items-center justify-between gap-4 sm:gap-6 transition-all duration-300">
          {/* Pure Text Wordmark — No Icon or Generated Mark */}
          <Link
            to="/"
            onClick={() => setMobileMenuOpen(false)}
            className="text-[19px] sm:text-[21px] font-extrabold tracking-[-0.035em] text-[#1D1D1A] hover:text-[#B96850] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B96850] rounded-md px-1"
          >
            {nav.brandName}
          </Link>

          {/* Glass Navigation Links with Subtle Animated Icons */}
          <nav
            aria-label="Primary"
            className="hidden lg:flex items-center gap-1.5 text-[13px] font-bold text-[#2B2B27]"
          >
            {navItems.map((item) => {
              const href = sanitizeHref(item.to, '/');
              const Icon = getNavIcon(href, item.label);
              if (isExternalUrl(href)) {
                return (
                  <a
                    key={item.id}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group relative inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl whitespace-nowrap shrink-0 transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#FFFFFF]/65 hover:text-[#1D1D1A]"
                  >
                    <Icon className="w-3.5 h-3.5 text-[#5E6B52] group-hover:text-[#B96850] transition-transform duration-200 group-hover:scale-110" />
                    <span>{item.label}</span>
                  </a>
                );
              }
              return (
                <NavLink
                  key={item.id}
                  to={href}
                  end={href === '/'}
                  className={({ isActive }) =>
                    `group relative inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl whitespace-nowrap shrink-0 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B96850] ${
                      isActive
                        ? 'text-[#1D1D1A]'
                        : 'text-[#2B2B27] hover:text-[#1D1D1A] hover:-translate-y-0.5'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      {isActive && (
                        <motion.span
                          layoutId="nav-glass-pill"
                          transition={{ duration: 0.28, ease: EASE_OUT_EXPO }}
                          className="absolute inset-0 rounded-xl bg-[#FFFFFF]/88 border border-[#DCD6CC]/80 shadow-[0_6px_18px_-10px_rgba(36,36,33,0.22)] -z-10"
                        />
                      )}
                      {!isActive && (
                        <span
                          aria-hidden="true"
                          className="absolute inset-0 rounded-xl bg-[#FFFFFF]/0 group-hover:bg-[#FFFFFF]/55 transition-colors duration-200 -z-10"
                        />
                      )}
                      <Icon
                        className={`w-3.5 h-3.5 transition-all duration-200 ${
                          isActive
                            ? 'text-[#B96850]'
                            : 'text-[#3B4732] group-hover:text-[#B96850] group-hover:scale-110'
                        }`}
                      />
                      <span>{item.label}</span>
                    </>
                  )}
                </NavLink>
              );
            })}
          </nav>

          {/* Primary Action + Mobile Drawer Toggle */}
          <div className="flex items-center gap-2.5 shrink-0">
            {onOpenMaraDrawer ? (
              <button
                type="button"
                onClick={onOpenMaraDrawer}
                className="hidden sm:inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-[13px] font-bold text-[#F8F5EF] bg-[#242421]/92 hover:bg-[#B96850] backdrop-blur-md rounded-xl shadow-[0_10px_24px_-12px_rgba(36,36,33,0.45)] transition-all duration-200 hover:-translate-y-0.5 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#B96850]"
              >
                <span>{nav.primaryCtaLabel}</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <Link
                to="/use-cases"
                className="hidden sm:inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-[13px] font-bold text-[#F8F5EF] bg-[#242421]/92 hover:bg-[#B96850] rounded-xl transition-all duration-200 hover:-translate-y-0.5 whitespace-nowrap shrink-0"
              >
                <span>Use Cases</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            )}

            <button
              type="button"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-xl border border-[#DCD6CC]/80 bg-[#FFFFFF]/75 backdrop-blur-md text-[#1D1D1A] hover:border-[#242421] transition-colors cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Glass Mobile Navigation Sheet */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -12, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.97 }}
              transition={{ duration: 0.28, ease: EASE_OUT_EXPO }}
              className="pointer-events-auto lg:hidden mt-2.5 max-w-6xl mx-auto rounded-2xl overflow-hidden border border-[#FFFFFF]/80 ring-1 ring-[#DCD6CC] bg-[#F8F5EF]/95 backdrop-blur-xl shadow-[0_24px_56px_-22px_rgba(36,36,33,0.4)]"
            >
              <div className="px-4 py-4 space-y-2">
                <nav aria-label="Mobile Navigation" className="flex flex-col space-y-1">
                  {navItems.map((item) => {
                    const href = sanitizeHref(item.to, '/');
                    const Icon = getNavIcon(href, item.label);
                    if (isExternalUrl(href)) {
                      return (
                        <a
                          key={item.id}
                          href={href}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => setMobileMenuOpen(false)}
                          className="min-h-[48px] inline-flex items-center gap-3 px-4 py-3 rounded-xl text-[15px] font-bold text-[#1D1D1A] hover:bg-[#FFFFFF]/80 active:scale-[0.98] transition-all"
                        >
                          <Icon className="w-4 h-4 text-[#B96850] shrink-0" />
                          <span>{item.label}</span>
                        </a>
                      );
                    }
                    return (
                      <NavLink
                        key={item.id}
                        to={href}
                        end={href === '/'}
                        onClick={() => setMobileMenuOpen(false)}
                        className={({ isActive }) =>
                          `min-h-[48px] inline-flex items-center gap-3 px-4 py-3 rounded-xl text-[15px] font-bold transition-all active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B96850] ${
                            isActive
                              ? 'bg-[#242421] text-[#F8F5EF] shadow-sm'
                              : 'text-[#1D1D1A] hover:bg-[#FFFFFF]/80'
                          }`
                        }
                      >
                        {({ isActive }) => (
                          <>
                            <Icon
                              className={`w-4 h-4 shrink-0 ${
                                isActive ? 'text-[#E69378]' : 'text-[#3B4732]'
                              }`}
                            />
                            <span>{item.label}</span>
                          </>
                        )}
                      </NavLink>
                    );
                  })}
                </nav>
                {onOpenMaraDrawer && (
                  <div className="pt-3 border-t border-[#DCD6CC]/80">
                    <button
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        onOpenMaraDrawer();
                      }}
                      className="w-full min-h-[48px] py-3 px-4 text-[15px] font-bold text-[#F8F5EF] bg-[#B96850] hover:bg-[#A3553E] active:scale-[0.98] rounded-xl transition-all cursor-pointer shadow-[0_10px_24px_-12px_rgba(185,104,80,0.65)]"
                    >
                      {nav.primaryCtaLabel}
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <main className="flex-1 -mt-[78px] pt-[78px]">{children}</main>

      {/* Deep Charcoal Architectural Footer — Pure Text Wordmark */}
      <footer className="bg-[#242421] text-[#F8F5EF] border-t border-[#363631]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
            <div className="md:col-span-5 space-y-4">
              <Link
                to="/"
                className="inline-block text-2xl font-extrabold tracking-[-0.035em] text-[#FFFFFF] hover:text-[#E69378] transition-colors"
              >
                {nav.brandName}
              </Link>
              <p className="text-sm font-medium text-[#F2EDE4] leading-relaxed max-w-md">
                {nav.footerDescription}
              </p>
              <p className="text-xs font-semibold text-[#C6D1BC]">{nav.footerSubline}</p>
            </div>

            <div className="md:col-span-3 space-y-3">
              <p className="text-xs font-bold tracking-wider uppercase text-[#C6D1BC]">
                {nav.footerSolutionsHeading}
              </p>
              <ul className="space-y-2.5 text-sm font-semibold text-[#F0ECE4]">
                {solutionFooterLinks.map((item) => {
                  const href = sanitizeHref(item.to, '/');
                  return (
                    <li key={item.id}>
                      {isExternalUrl(href) ? (
                        <a
                          href={href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="hover:text-[#FFFFFF] transition-colors"
                        >
                          {item.label}
                        </a>
                      ) : (
                        <Link to={href} className="hover:text-[#FFFFFF] transition-colors">
                          {item.label}
                        </Link>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="md:col-span-4 space-y-4">
              <div className="space-y-3">
                <p className="text-xs font-bold tracking-wider uppercase text-[#C6D1BC]">
                  {nav.footerCompanyHeading}
                </p>
                <ul className="space-y-2.5 text-sm font-semibold text-[#F0ECE4]">
                  {companyFooterLinks.map((item) => {
                    const href = sanitizeHref(item.to, '/');
                    return (
                      <li key={item.id}>
                        {isExternalUrl(href) ? (
                          <a
                            href={href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="hover:text-[#FFFFFF] transition-colors"
                          >
                            {item.label}
                          </a>
                        ) : (
                          <Link to={href} className="hover:text-[#FFFFFF] transition-colors">
                            {item.label}
                          </Link>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>

              {socialLinks.length > 0 && (
                <div className="pt-2 flex flex-wrap items-center gap-4 text-xs font-bold text-[#C6D1BC]">
                  {socialLinks.map((social) => {
                    const href = sanitizeHref(social.url, '');
                    if (!href) return null;
                    return (
                      <a
                        key={social.id}
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 hover:text-[#FFFFFF] transition-colors"
                      >
                        <span>{social.platform}</span>
                        <ArrowUpRight className="w-3 h-3" />
                      </a>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          <div className="mt-14 pt-6 border-t border-[#3E3E37] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs font-semibold text-[#C6D1BC]">
            <p>
              © {new Date().getFullYear()} {nav.brandName}. Practical Business Solutions.
            </p>
            <p>{nav.footerPricingNote}</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
