import { useEffect, useState } from 'react';
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from 'react-router-dom';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { SpeedInsights } from '@vercel/speed-insights/react';
import { Layout } from './components/Layout.tsx';
import { MaraAvatar } from './components/MaraAvatar.tsx';
import { MaraChat } from './components/MaraChat.tsx';
import { EASE_OUT_EXPO } from './components/MotionPrimitives.tsx';
import { SiteContentProvider } from './context/SiteContentContext.tsx';
import { AboutPage } from './pages/AboutPage.tsx';
import { AdminDashboardPage } from './pages/AdminDashboardPage.tsx';
import { ContactPage } from './pages/ContactPage.tsx';
import { DemoPage } from './pages/DemoPage.tsx';
import { HomePage } from './pages/HomePage.tsx';
import { PricingPage } from './pages/PricingPage.tsx';
import { ServicesPage } from './pages/ServicesPage.tsx';

function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname, hash]);
  return null;
}

function AppRoutes() {
  const [maraDrawerOpen, setMaraDrawerOpen] = useState(false);
  const navigate = useNavigate();

  return (
    <>
      <ScrollToTop />
      <Layout onOpenMaraDrawer={() => setMaraDrawerOpen(true)}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/services" element={<ServicesPage />} />
          <Route path="/pricing" element={<PricingPage />} />
          <Route path="/use-cases" element={<DemoPage />} />
          <Route path="/demo" element={<Navigate to="/use-cases" replace />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/admin" element={<AdminDashboardPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Layout>

      {/* Slide-Over Mara Consultation Drawer */}
      <AnimatePresence>
        {maraDrawerOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setMaraDrawerOpen(false)}
            className="fixed inset-0 z-50 flex justify-end bg-[#242421]/50 backdrop-blur-[3px]"
            role="dialog"
            aria-modal="true"
            aria-label="Speak with Mara"
          >
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.28, ease: EASE_OUT_EXPO }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-xl bg-[#F8F5EF] h-full shadow-2xl border-l border-[#DCD6CC] flex flex-col"
            >
              <div className="px-5 py-4 border-b border-[#DCD6CC] flex items-center justify-between bg-[#FFFFFF]">
                <div className="flex items-center gap-3">
                  <MaraAvatar size="sm" showAvailability />
                  <div>
                    <p className="text-base font-extrabold text-[#1D1D1A]">
                      Speak with Mara
                    </p>
                    <p className="text-xs font-semibold text-[#3B4732]">
                      Business Solutions Consultant · Nazrene AI
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  aria-label="Close Mara consultation drawer"
                  onClick={() => setMaraDrawerOpen(false)}
                  className="w-9 h-9 inline-flex items-center justify-center rounded-xl border border-[#DCD6CC] text-[#1D1D1A] hover:bg-[#242421] hover:text-[#F8F5EF] transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-4 sm:p-5">
                <MaraChat
                  mode="standard"
                  onHumanFollowUpRequested={() => {
                    setMaraDrawerOpen(false);
                    navigate('/contact');
                  }}
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <SiteContentProvider>
          <AppRoutes />
          <SpeedInsights />
        </SiteContentProvider>
      </BrowserRouter>
    </MotionConfig>
  );
}
