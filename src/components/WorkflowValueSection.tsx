import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, CheckCircle2, Mail, MessageSquare, UserCheck } from 'lucide-react';
import type { HomepageContent } from '../types/nazrene.ts';
import { MaraAvatar } from './MaraAvatar.tsx';
import { EASE_OUT_EXPO, Reveal } from './MotionPrimitives.tsx';

interface WorkflowValueSectionProps {
  content: HomepageContent;
}

const DEFAULT_STAGES = [
  {
    id: 'stage-enquiry',
    label: 'Customer enquiry',
    description: 'A prospective client reaches out via your website, WhatsApp, or phone line.',
  },
  {
    id: 'stage-understand',
    label: 'Understanding the request',
    description: 'The key question, service interest, and urgency are identified right away.',
  },
  {
    id: 'stage-response',
    label: 'Responding appropriately',
    description: 'Clear, helpful guidance is shared using your approved business information.',
  },
  {
    id: 'stage-organise',
    label: 'Organising customer information',
    description: 'Contact details and context are saved cleanly inside your central lead record.',
  },
  {
    id: 'stage-followup',
    label: 'Coordinating follow-up',
    description: 'Qualified requests are prepared clearly so your team knows what comes next.',
  },
  {
    id: 'stage-action',
    label: 'Human team takes action',
    description: 'Your staff step in with full context to advise, quote, and close the sale.',
  },
];

function StagePreviewCard({ stageIndex }: { stageIndex: number }) {
  switch (stageIndex) {
    case 0:
      return (
        <div className="space-y-4">
          <div className="flex items-center justify-between border-b border-[#E4DEC9] pb-3">
            <div className="flex items-center gap-2 text-xs font-bold text-[#1D1D1A]">
              <MessageSquare className="w-4 h-4 text-[#B96850]" />
              <span>Incoming Customer Message</span>
            </div>
            <span className="text-[11px] font-semibold text-[#3B4732]">Website & WhatsApp</span>
          </div>
          <div className="rounded-xl bg-[#F8F5EF] border border-[#DCD6CC] p-4 space-y-2">
            <p className="text-xs font-bold text-[#2B2B27]">Prospective Customer</p>
            <p className="text-sm font-medium text-[#1D1D1A] leading-relaxed">
              “Good afternoon. We receive many customer messages every day and our team struggles
              to keep track of follow-ups. How can your solutions help?”
            </p>
          </div>
          <p className="text-xs font-medium text-[#3B4732]">
            No unanswered inbox or waiting until the end of the workday for an initial reply.
          </p>
        </div>
      );

    case 1:
      return (
        <div className="space-y-4">
          <div className="flex items-center justify-between border-b border-[#E4DEC9] pb-3">
            <span className="text-xs font-bold text-[#1D1D1A]">Request Summary</span>
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#B96850]">
              Structured Context
            </span>
          </div>
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="rounded-xl bg-[#F8F5EF] border border-[#DCD6CC] p-3.5">
              <dt className="font-bold text-[#3B4732] mb-1">Primary Challenge</dt>
              <dd className="font-semibold text-[#1D1D1A]">Tracking high daily enquiry volume</dd>
            </div>
            <div className="rounded-xl bg-[#F8F5EF] border border-[#DCD6CC] p-3.5">
              <dt className="font-bold text-[#3B4732] mb-1">Relevant Solution</dt>
              <dd className="font-semibold text-[#1D1D1A]">Lead Management & WhatsApp Support</dd>
            </div>
            <div className="rounded-xl bg-[#F8F5EF] border border-[#DCD6CC] p-3.5 sm:col-span-2">
              <dt className="font-bold text-[#3B4732] mb-1">Next Helpful Step</dt>
              <dd className="font-semibold text-[#1D1D1A]">
                Share clear starting information and ask one focused clarifying question
              </dd>
            </div>
          </dl>
        </div>
      );

    case 2:
      return (
        <div className="space-y-4">
          <div className="flex items-center gap-3 border-b border-[#E4DEC9] pb-3">
            <MaraAvatar size="sm" />
            <div>
              <p className="text-xs font-extrabold text-[#1D1D1A]">Mara</p>
              <p className="text-[11px] font-semibold text-[#3B4732]">
                Approved Business Response
              </p>
            </div>
          </div>
          <div className="rounded-xl bg-[#FFFFFF] border border-[#DCD6CC] p-4 shadow-sm space-y-2">
            <p className="text-sm font-medium text-[#1D1D1A] leading-relaxed">
              “We can help your team handle routine questions promptly and keep every customer
              enquiry organised in one place. Could I ask which channel brings in most of your
              messages today—WhatsApp, phone calls, or your website?”
            </p>
          </div>
          <p className="text-xs font-medium text-[#3B4732]">
            Warm, clear answers aligned with your services—never invented promises.
          </p>
        </div>
      );

    case 3:
      return (
        <div className="space-y-4">
          <div className="flex items-center justify-between border-b border-[#E4DEC9] pb-3">
            <span className="text-xs font-bold text-[#1D1D1A]">Organised Lead Record</span>
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#3B4732]">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Saved centrally
            </span>
          </div>
          <div className="rounded-xl bg-[#F8F5EF] border border-[#DCD6CC] p-4 space-y-3 text-xs">
            <div className="flex items-center justify-between border-b border-[#DCD6CC] pb-2.5">
              <span className="font-bold text-[#3B4732]">Business</span>
              <span className="font-bold text-[#1D1D1A]">Example Retail Business</span>
            </div>
            <div className="flex items-center justify-between border-b border-[#DCD6CC] pb-2.5">
              <span className="font-bold text-[#3B4732]">Requested Area</span>
              <span className="font-bold text-[#1D1D1A]">Customer Enquiry Management</span>
            </div>
            <div className="flex items-center justify-between border-b border-[#DCD6CC] pb-2.5">
              <span className="font-bold text-[#3B4732]">Preferred Contact</span>
              <span className="font-bold text-[#1D1D1A]">WhatsApp & Email captured</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-bold text-[#3B4732]">Conversation History</span>
              <span className="font-bold text-[#1D1D1A]">Linked directly to record</span>
            </div>
          </div>
        </div>
      );

    case 4:
      return (
        <div className="space-y-4">
          <div className="flex items-center justify-between border-b border-[#E4DEC9] pb-3">
            <div className="flex items-center gap-2 text-xs font-bold text-[#1D1D1A]">
              <Mail className="w-4 h-4 text-[#B96850]" />
              <span>Follow-Up Handover Brief</span>
            </div>
            <span className="text-[11px] font-bold text-[#B96850]">Ready for Review</span>
          </div>
          <div className="space-y-2.5">
            {[
              'Enquiry details verified and organised without manual re-typing',
              'Full conversation summary attached for context',
              'Routed cleanly to the right team member for a timely response',
            ].map((line) => (
              <div
                key={line}
                className="flex items-start gap-2.5 rounded-xl bg-[#F8F5EF] border border-[#DCD6CC] p-3.5 text-xs font-semibold text-[#1D1D1A]"
              >
                <Check className="w-4 h-4 text-[#3B4732] shrink-0 mt-0.5" />
                <span>{line}</span>
              </div>
            ))}
          </div>
        </div>
      );

    default:
      return (
        <div className="space-y-4">
          <div className="flex items-center justify-between border-b border-[#E4DEC9] pb-3">
            <div className="flex items-center gap-2 text-xs font-bold text-[#1D1D1A]">
              <UserCheck className="w-4 h-4 text-[#3B4732]" />
              <span>Team Action & Decision</span>
            </div>
            <span className="text-[11px] font-bold text-[#3B4732]">People in Control</span>
          </div>
          <div className="rounded-xl bg-[#242421] text-[#F8F5EF] p-5 space-y-2.5">
            <p className="text-sm font-bold text-[#FFFFFF]">
              Your team focuses on the relationship—not the copy-pasting.
            </p>
            <p className="text-xs font-medium text-[#EFEAE1] leading-relaxed">
              Specialists review the brief, discuss custom pricing or project requirements directly
              with the customer, and update the enquiry outcome inside one clean workspace.
            </p>
          </div>
        </div>
      );
  }
}

export function WorkflowValueSection({ content }: WorkflowValueSectionProps) {
  const stages =
    content.workflowStages && content.workflowStages.length >= 6
      ? content.workflowStages
      : DEFAULT_STAGES;

  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % stages.length);
    }, 5200);

    return () => window.clearInterval(timer);
  }, [paused, stages.length]);

  const activeStage = stages[activeIndex] ?? stages[0];

  return (
    <section
      id="how-it-works"
      className="relative bg-[#F2EDE4] text-[#1D1D1A] py-20 sm:py-28 border-y border-[#DCD6CC]"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-16 sm:space-y-20">
        {/* Editorial Heading */}
        <Reveal className="max-w-3xl space-y-4">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#B96850]">
            {content.workflowEyebrow || 'How Operations Improve'}
          </p>
          <h2 className="font-editorial text-3xl sm:text-5xl text-[#1D1D1A] leading-[1.08] tracking-tight">
            {content.workflowHeadline || 'Less Repetitive Work. More Room to Grow.'}
          </h2>
          <p className="text-base sm:text-lg font-medium text-[#2B2B27] leading-relaxed max-w-2xl">
            {content.workflowSupportingText}
          </p>
        </Reveal>

        {/* Enterprise Editorial Process Showcase — Zero artificial diagram lines or glowing nodes */}
        <Reveal delay={0.08}>
          <div
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch"
          >
          {/* Left: Clean Editorial Sequence Selector */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-2">
            {stages.map((stage, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={stage.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  className={`group text-left rounded-xl px-5 py-4 border transition-all duration-200 active:scale-[0.99] cursor-pointer ${
                    isActive
                      ? 'bg-[#242421] border-[#242421] text-[#FFFFFF] shadow-[0_14px_30px_-20px_rgba(36,36,33,0.45)]'
                      : 'bg-[#FFFFFF]/80 border-[#DCD6CC] text-[#1D1D1A] hover:bg-[#FFFFFF] hover:border-[#242421]/35'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <span
                      className={`text-sm font-extrabold tracking-tight ${
                        isActive ? 'text-[#FFFFFF]' : 'text-[#1D1D1A]'
                      }`}
                    >
                      {stage.label}
                    </span>
                    <span
                      className={`w-2 h-2 rounded-full transition-colors shrink-0 ${
                        isActive ? 'bg-[#B96850]' : 'bg-[#DCD6CC] group-hover:bg-[#B96850]/60'
                      }`}
                    />
                  </div>
                  <p
                    className={`mt-1 text-xs leading-relaxed ${
                      isActive ? 'text-[#EFEAE1] font-medium' : 'text-[#2B2B27] font-medium'
                    }`}
                  >
                    {stage.description}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Right: Layered Enterprise Product Panel */}
          <div className="lg:col-span-7 flex flex-col">
            <div className="relative flex-1 rounded-2xl bg-[#FFFFFF] border border-[#DCD6CC] shadow-[0_24px_56px_-28px_rgba(36,36,33,0.22)] p-6 sm:p-8 flex flex-col justify-between gap-8">
              <div className="space-y-6">
                {/* Clean Stage Header */}
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#EAE4D9]">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#B96850]">
                      Solutions in Practice
                    </p>
                    <h3 className="text-xl sm:text-2xl font-extrabold text-[#1D1D1A] mt-0.5">
                      {activeStage.label}
                    </h3>
                  </div>

                  {/* Minimal progress indicator bars (no fake numeric counters) */}
                  <div className="flex items-center gap-1.5" aria-hidden="true">
                    {stages.map((s, idx) => (
                      <span
                        key={s.id}
                        className={`h-1.5 rounded-full transition-all duration-300 ${
                          idx === activeIndex ? 'w-6 bg-[#B96850]' : 'w-2 bg-[#DCD6CC]'
                        }`}
                      />
                    ))}
                  </div>
                </div>

                {/* Animated UI Fragment Panel */}
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeStage.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.28, ease: EASE_OUT_EXPO }}
                  >
                    <StagePreviewCard stageIndex={activeIndex} />
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Outcome caption */}
              <div className="pt-5 border-t border-[#EAE4D9] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs font-semibold text-[#3B4732]">
                <span>Select any stage to inspect the process.</span>
                <span>Human team stays in control of final decisions.</span>
              </div>
            </div>
          </div>
          </div>
        </Reveal>

        {/* Business Benefits Grid */}
        <div className="space-y-6">
          <Reveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div className="space-y-1.5">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#3B4732]">
                Operational Value
              </p>
              <h3 className="text-2xl sm:text-3xl font-extrabold text-[#1D1D1A]">
                {content.workflowBenefitsHeading}
              </h3>
            </div>
            <p className="text-xs font-semibold text-[#3B4732] max-w-sm">
              Supporting potential time savings and improved operational efficiency across everyday
              work.
            </p>
          </Reveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {content.workflowBenefits.map((benefit, idx) => (
              <Reveal key={`${idx}-${benefit}`} delay={Math.min(idx * 0.08, 0.4)} duration={0.7}>
                <div className="h-full rounded-xl bg-[#FFFFFF] border border-[#DCD6CC] hover:border-[#242421]/30 hover:shadow-[0_12px_26px_-20px_rgba(36,36,33,0.2)] active:scale-[0.99] transition-all duration-300 p-5 flex items-start gap-3.5">
                  <span className="mt-0.5 shrink-0 w-6 h-6 rounded-lg bg-[#242421] text-[#F8F5EF] flex items-center justify-center">
                    <Check className="w-3.5 h-3.5 stroke-[2.8]" />
                  </span>
                  <p className="text-sm sm:text-[15px] font-semibold text-[#1D1D1A] leading-relaxed">
                    {benefit}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>

        {/* Qualitative Comparison: Current Manual Approach vs. Improved Process */}
        <Reveal className="rounded-2xl border border-[#DCD6CC] bg-[#FFFFFF] overflow-hidden shadow-[0_14px_36px_-26px_rgba(36,36,33,0.16)]">
          <div className="px-6 py-6 sm:px-8 sm:py-7 border-b border-[#DCD6CC] bg-[#F8F5EF]/70 space-y-1.5">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#B96850]">
              Process Comparison
            </p>
            <h3 className="text-2xl sm:text-3xl font-extrabold text-[#1D1D1A]">
              {content.comparisonHeadline}
            </h3>
            <p className="text-sm sm:text-[15px] font-medium text-[#2B2B27] leading-relaxed max-w-3xl">
              {content.comparisonSubtitle}
            </p>
          </div>

          {/* Mobile Stacked Comparison Cards (zero horizontal scrolling) */}
          <div className="md:hidden divide-y divide-[#DCD6CC]">
            {content.comparisonRows.map((row) => (
              <div key={row.id} className="p-5 space-y-3.5 bg-[#FFFFFF]">
                <h4 className="text-base font-extrabold text-[#1D1D1A] leading-snug">
                  {row.stage}
                </h4>

                <div className="space-y-2.5">
                  <div className="rounded-xl bg-[#F8F5EF] border border-[#DCD6CC] p-3.5 space-y-1">
                    <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-[#5C5952]">
                      Manual Handling
                    </p>
                    <p className="text-sm font-medium text-[#2B2B27] leading-relaxed">
                      {row.manual}
                    </p>
                  </div>

                  <div className="rounded-xl bg-[#242421] text-[#F8F5EF] p-3.5 space-y-1">
                    <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-[#C6D1BC]">
                      With Nazrene AI Solutions
                    </p>
                    <p className="text-sm font-semibold text-[#FFFFFF] leading-relaxed flex items-start gap-2">
                      <span
                        aria-hidden="true"
                        className="mt-2 w-1.5 h-1.5 rounded-full bg-[#D48269] shrink-0"
                      />
                      <span>{row.automated}</span>
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Tablet & Desktop Comparison Table */}
          <div className="hidden md:block">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#DCD6CC] bg-[#242421] text-xs font-bold uppercase tracking-[0.1em]">
                  <th className="py-3.5 px-6 sm:px-8 text-[#C6D1BC] w-[24%]">Stage</th>
                  <th className="py-3.5 px-5 sm:px-6 text-[#EFEAE1] w-[38%]">
                    Manual Handling
                  </th>
                  <th className="py-3.5 px-6 sm:px-8 text-[#FFFFFF] w-[38%]">
                    With Nazrene AI Solutions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAE4D9] text-sm">
                {content.comparisonRows.map((row) => (
                  <tr key={row.id} className="align-top hover:bg-[#F8F5EF]/60 transition-colors">
                    <td className="py-4 px-6 sm:px-8 font-extrabold text-[#1D1D1A]">
                      {row.stage}
                    </td>
                    <td className="py-4 px-5 sm:px-6 font-medium text-[#2B2B27] leading-relaxed">
                      {row.manual}
                    </td>
                    <td className="py-4 px-6 sm:px-8 font-semibold text-[#1D1D1A] leading-relaxed">
                      <span className="inline-flex items-start gap-2.5">
                        <span
                          aria-hidden="true"
                          className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#B96850] shrink-0"
                        />
                        <span>{row.automated}</span>
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
