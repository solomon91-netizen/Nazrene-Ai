import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ArrowRight, CheckCircle2, Info } from 'lucide-react';
import { MaraChat } from '../components/MaraChat.tsx';
import { PageTransition, Reveal } from '../components/MotionPrimitives.tsx';
import { ResilientImage } from '../components/ResilientImage.tsx';
import { DEMO_PROPERTY_IMAGE_PATH, DEMO_REAL_ESTATE_COMPANY } from '../data/services.ts';
import type { IntegrationHealth } from '../types/nazrene.ts';

export function DemoPage() {
  const [health, setHealth] = useState<IntegrationHealth | null>(null);
  const [queuedPrompt, setQueuedPrompt] = useState<{ id: number; text: string } | null>(null);
  const [selectedPropertyTitle, setSelectedPropertyTitle] = useState<string>(
    DEMO_REAL_ESTATE_COMPANY.listings[0].title
  );

  const [hasEnquired, setHasEnquired] = useState(false);
  const [maraResponded, setMaraResponded] = useState(false);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [conversationToken, setConversationToken] = useState<string | null>(null);
  const [leadCaptured, setLeadCaptured] = useState(false);
  const [capturedLeadId, setCapturedLeadId] = useState<string | null>(null);

  const [buyerName, setBuyerName] = useState('');
  const [buyerPhone, setBuyerPhone] = useState('');
  const [buyerEmail, setBuyerEmail] = useState('');
  const [buyerBudget, setBuyerBudget] = useState('₦150M – ₦250M');
  const [captureBusy, setCaptureBusy] = useState(false);
  const [captureError, setCaptureError] = useState<string | null>(null);

  const chatSectionRef = useRef<HTMLDivElement | null>(null);
  const chatInputRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    fetch('/api/health')
      .then((res) => res.json())
      .then((json: { integrations?: IntegrationHealth }) => {
        if (json.integrations) setHealth(json.integrations);
      })
      .catch(() => {
        // Passive check
      });
  }, []);

  function focusAndScrollToChat() {
    chatSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    window.setTimeout(() => {
      chatInputRef.current?.focus({ preventScroll: true });
    }, 350);
  }

  function triggerPropertyEnquiry(title: string, starterPrompt: string) {
    setSelectedPropertyTitle(title);
    setHasEnquired(true);
    setQueuedPrompt({ id: Date.now(), text: starterPrompt });
    focusAndScrollToChat();
  }

  async function handleDirectCapture(e: FormEvent) {
    e.preventDefault();
    setCaptureError(null);
    if (!buyerName.trim() || (!buyerPhone.trim() && !buyerEmail.trim())) {
      setCaptureError('Provide a name and phone/WhatsApp or email to register the sample enquiry.');
      return;
    }

    setCaptureBusy(true);
    try {
      const response = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: buyerName.trim(),
          phone: buyerPhone.trim(),
          email: buyerEmail.trim(),
          company: 'Illustrative Property Enquiry',
          industry: 'Real Estate',
          serviceInterest: `Lead Management & Sales System · ${selectedPropertyTitle}`,
          budgetRange: buyerBudget,
          notes: `Use-case inspection enquiry for ${selectedPropertyTitle}.`,
          source: 'real_estate_demo',
          isDemo: true,
          conversationId,
          conversationToken,
        }),
      });

      const data = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        lead?: { id?: string };
        conversationId?: string | null;
        conversationToken?: string | null;
      };

      if (!response.ok || !data.ok) {
        throw new Error(data.error || 'Could not save enquiry record.');
      }

      setHasEnquired(true);
      setLeadCaptured(true);
      setCapturedLeadId(data.lead?.id ?? 'created');
      if (data.conversationId) setConversationId(data.conversationId);
      if (data.conversationToken) setConversationToken(data.conversationToken);
      setBuyerName('');
      setBuyerPhone('');
      setBuyerEmail('');
    } catch (err) {
      setCaptureError(err instanceof Error ? err.message : 'Unable to save enquiry record.');
    } finally {
      setCaptureBusy(false);
    }
  }

  const journeySteps = [
    { id: 'enquiry', label: 'Customer sends property enquiry', done: hasEnquired },
    { id: 'understand', label: 'Mara understands the request & asks clearly', done: maraResponded },
    { id: 'capture', label: 'Contact & property scope captured', done: leadCaptured },
    { id: 'organise', label: 'Enquiry record saved centrally', done: Boolean(capturedLeadId) },
    { id: 'coordinate', label: 'Follow-up summary prepared for review', done: Boolean(capturedLeadId) },
    { id: 'action', label: 'Human team steps in with full context', done: false },
  ];

  return (
    <PageTransition>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 lg:py-16 space-y-10">
        {/* Solutions in Action Header */}
        <div className="rounded-2xl bg-[#242421] text-[#F8F5EF] p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 border border-[#363631]">
          <div className="flex items-start gap-3.5">
            <Info className="w-5 h-5 text-[#B96850] shrink-0 mt-1" />
            <div className="space-y-1.5">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#C6D1BC]">
                {DEMO_REAL_ESTATE_COMPANY.badgeText}
              </p>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#F8F5EF]">
                Use Cases —{' '}
                <span className="font-editorial italic font-normal text-[#B96850]">
                  Solutions in Action
                </span>
              </h1>
              <p className="text-sm font-medium text-[#F2EDE4] max-w-3xl leading-relaxed">
                {DEMO_REAL_ESTATE_COMPANY.description}{' '}
                <span className="text-[#DCD6CC]">
                  ({DEMO_REAL_ESTATE_COMPANY.name} is an illustrative scenario, not an actual client project.)
                </span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0 self-start md:self-center">
            <button
              type="button"
              onClick={focusAndScrollToChat}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-bold text-[#F8F5EF] bg-[#B96850] hover:bg-[#A3553E] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Open Live Conversation</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <Link
              to="/contact?service=Lead%20Management%20%26%20Sales%20System"
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-bold text-[#242421] bg-[#F8F5EF] hover:bg-[#EBDDC8] rounded-xl transition-colors whitespace-nowrap shrink-0"
            >
              <span>Request Similar Setup</span>
            </Link>
          </div>
        </div>

        {/* Live Integration Readiness Notice */}
        {health && (!health.deepseekConfigured || !health.supabaseConfigured) && (
          <div className="rounded-xl bg-[#FFFFFF] border border-[#B96850] p-4 text-xs text-[#242421] flex items-start gap-3">
            <AlertCircle className="w-4 h-4 text-[#B96850] shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="font-bold text-[#B96850]">
                Live server credentials required for end-to-end execution
              </p>
              <p className="leading-relaxed text-[#262622]">
                {!health.deepseekConfigured && 'DEEPSEEK_API_KEY is not configured on the server. '}
                {!health.supabaseConfigured &&
                  'SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are not configured on the server. '}
                Configure these environment variables to enable live Mara responses and Supabase
                lead persistence.
              </p>
            </div>
          </div>
        )}

        {/* Calm Process Journey Tracker (No Decorative Counters) */}
        <Reveal className="rounded-2xl bg-[#FFFFFF] border border-[#DCD6CC] p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-extrabold text-[#242421]">
              How this real-estate enquiry flows
            </h2>
            {capturedLeadId && (
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#3B4732]">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Sample enquiry recorded</span>
              </span>
            )}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {journeySteps.map((step) => (
              <div
                key={step.id}
                className={`p-3.5 rounded-xl border text-xs flex items-start gap-2.5 transition-colors ${
                  step.done
                    ? 'bg-[#242421] border-[#242421] text-[#F8F5EF]'
                    : 'bg-[#F8F5EF] border-[#DCD6CC] text-[#242421]'
                }`}
              >
                <span className="shrink-0 mt-0.5">
                  {step.done ? (
                    <CheckCircle2 className="w-4 h-4 text-[#C6D1BC]" />
                  ) : (
                    <span aria-hidden="true" className="block w-2 h-2 rounded-full bg-[#B96850] mt-1" />
                  )}
                </span>
                <span className="leading-snug font-semibold">{step.label}</span>
              </div>
            ))}
          </div>
        </Reveal>

        {/* Main Split: Use Case Scenarios + Live Mara Conversation */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 space-y-6">
            <Reveal delay={0.06} className="rounded-2xl bg-[#FFFFFF] border border-[#DCD6CC] overflow-hidden">
              <div className="h-52 bg-[#F8F5EF]">
                <ResilientImage
                  src={DEMO_PROPERTY_IMAGE_PATH}
                  alt="Sample residential property visual for the real-estate use case"
                  className="w-full h-full object-cover"
                  fallbackTitle="Illustrative Property"
                />
              </div>
              <div className="p-6 space-y-4">
                <div className="space-y-1">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#3B4732]">
                    Illustrative Scenarios
                  </p>
                  <h2 className="text-lg font-extrabold text-[#242421]">
                    Choose a scenario to start chatting with Mara
                  </h2>
                </div>

                <div className="space-y-3">
                  {DEMO_REAL_ESTATE_COMPANY.listings.map((item) => {
                    const isActive = selectedPropertyTitle === item.title;
                    return (
                      <div
                        key={item.id}
                        className={`p-4 rounded-xl border space-y-2.5 transition-colors ${
                          isActive
                            ? 'bg-[#FFFFFF] border-[#B96850] shadow-sm'
                            : 'bg-[#F8F5EF] border-[#DCD6CC]'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="text-sm font-extrabold text-[#242421]">{item.title}</p>
                            <p className="text-xs font-medium text-[#3B4732]">
                              {item.location} · {item.type}
                            </p>
                          </div>
                          <span className="font-mono text-xs font-bold text-[#B96850] tabular-nums whitespace-nowrap shrink-0">
                            {item.priceLabel}
                          </span>
                        </div>
                        <p className="text-xs font-medium text-[#262622]">{item.specs}</p>
                        <button
                          type="button"
                          onClick={() => triggerPropertyEnquiry(item.title, item.starterPrompt)}
                          className="w-full mt-1 py-2.5 px-3 text-xs font-bold text-[#F8F5EF] bg-[#B96850] hover:bg-[#A3553E] active:scale-[0.98] rounded-lg transition-all duration-200 cursor-pointer"
                        >
                          Try This Scenario With Mara
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </Reveal>

            {/* Direct Enquiry Capture Card */}
            <Reveal delay={0.12} className="rounded-2xl bg-[#FFFFFF] border border-[#DCD6CC] p-6 space-y-4">
              <div className="space-y-1">
                <h3 className="text-base font-extrabold text-[#242421]">
                  Test structured enquiry capture
                </h3>
                <p className="text-xs font-medium text-[#262622] leading-relaxed">
                  Share details directly in conversation with Mara, or submit this form to see how a
                  property enquiry is organised in the workspace.
                </p>
              </div>

              {captureError && (
                <p
                  role="alert"
                  className="text-xs font-semibold text-[#B96850] bg-[#F8F5EF] border border-[#B96850] p-2.5 rounded-lg"
                >
                  {captureError}
                </p>
              )}

              <form onSubmit={(e) => void handleDirectCapture(e)} className="space-y-3">
                <input
                  type="text"
                  value={buyerName}
                  onChange={(e) => setBuyerName(e.target.value)}
                  placeholder="Prospective buyer full name"
                  className="w-full px-3.5 py-2.5 text-xs font-medium bg-[#F8F5EF] border border-[#DCD6CC] rounded-lg text-[#242421] focus:outline-none focus:bg-[#FFFFFF] focus:border-[#B96850]"
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    type="tel"
                    value={buyerPhone}
                    onChange={(e) => setBuyerPhone(e.target.value)}
                    placeholder="WhatsApp / Phone"
                    className="w-full px-3.5 py-2.5 text-xs font-medium bg-[#F8F5EF] border border-[#DCD6CC] rounded-lg text-[#242421] focus:outline-none focus:bg-[#FFFFFF] focus:border-[#B96850]"
                  />
                  <input
                    type="email"
                    value={buyerEmail}
                    onChange={(e) => setBuyerEmail(e.target.value)}
                    placeholder="Email address"
                    className="w-full px-3.5 py-2.5 text-xs font-medium bg-[#F8F5EF] border border-[#DCD6CC] rounded-lg text-[#242421] focus:outline-none focus:bg-[#FFFFFF] focus:border-[#B96850]"
                  />
                </div>
                <select
                  value={buyerBudget}
                  onChange={(e) => setBuyerBudget(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-xs font-medium bg-[#F8F5EF] border border-[#DCD6CC] rounded-lg text-[#242421] focus:outline-none focus:bg-[#FFFFFF] focus:border-[#B96850]"
                >
                  <option value="₦100M – ₦150M">Budget: ₦100M – ₦150M</option>
                  <option value="₦150M – ₦250M">Budget: ₦150M – ₦250M</option>
                  <option value="₦250M – ₦500M">Budget: ₦250M – ₦500M</option>
                  <option value="₦500M+">Budget: ₦500M+</option>
                </select>
                <button
                  type="submit"
                  disabled={captureBusy}
                  className="w-full py-2.5 px-4 text-xs font-bold text-[#F8F5EF] bg-[#242421] hover:bg-[#B96850] disabled:opacity-50 rounded-lg transition-colors cursor-pointer"
                >
                  {captureBusy ? 'Saving enquiry…' : 'Register Sample Property Enquiry'}
                </button>
              </form>
            </Reveal>
          </div>

          <Reveal
            delay={0.1}
            className="lg:col-span-7 scroll-mt-24"
          >
            <div id="use-case-chat" ref={chatSectionRef}>
            <MaraChat
              mode="real_estate_demo"
              title="Mara · Crestline Lagos Properties"
              subtitle="Illustrative property enquiry consultant · Powered by Nazrene AI"
              inputRef={chatInputRef}
              starterPrompts={[
                'I want to inspect a 4-bedroom duplex in Lekki Phase 1.',
                'What properties do you have in Victoria Island under ₦250M?',
                'I am looking for a corporate lease for our executive team.',
                'How does your team handle inspection scheduling and follow-up?',
              ]}
              queuedPrompt={queuedPrompt}
              onConversationUpdate={(info) => {
                if (info.messageCount > 1) setHasEnquired(true);
                if (info.messageCount >= 3) setMaraResponded(true);
                setConversationId(info.conversationId);
                setConversationToken(info.conversationToken);
                if (info.leadCaptured) {
                  setLeadCaptured(true);
                  if (info.capturedLeadId) setCapturedLeadId(info.capturedLeadId);
                }
              }}
            />
            </div>
          </Reveal>
        </div>
      </div>
    </PageTransition>
  );
}
