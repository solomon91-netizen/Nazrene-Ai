import { useState, type FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Clock, Mail, MapPin, Phone } from 'lucide-react';
import { MaraChat } from '../components/MaraChat.tsx';
import { PageTransition } from '../components/MotionPrimitives.tsx';
import { useSiteContent } from '../context/SiteContentContext.tsx';
import type { SiteContent } from '../types/nazrene.ts';

export function ContactPage({ overrideContent }: { overrideContent?: SiteContent }) {
  const { content: publishedContent } = useSiteContent();
  const content = overrideContent ?? publishedContent;
  const ct = content.contact;
  const services = [...content.services]
    .filter((s) => s.visible)
    .sort((a, b) => a.displayOrder - b.displayOrder);

  const [searchParams] = useSearchParams();
  const initialService = searchParams.get('service') || services[0]?.name || 'General Enquiry';

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [company, setCompany] = useState('');
  const [industry, setIndustry] = useState('');
  const [budgetRange, setBudgetRange] = useState('');
  const [serviceInterest, setServiceInterest] = useState(initialService);
  const [notes, setNotes] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submittedLeadId, setSubmittedLeadId] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErrorMsg(null);

    if (!name.trim()) {
      setErrorMsg('Please enter your full name.');
      return;
    }
    if (!email.trim() && !phone.trim()) {
      setErrorMsg('Please provide at least an email address or WhatsApp/phone number.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          company: company.trim(),
          industry: industry.trim(),
          budgetRange: budgetRange.trim(),
          serviceInterest: serviceInterest.trim(),
          notes: notes.trim(),
          source: 'contact_form',
          isDemo: false,
        }),
      });

      const data = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        lead?: { id?: string };
      };

      if (!response.ok || !data.ok) {
        throw new Error(data.error || 'Could not submit enquiry. Please check your details.');
      }

      setSubmittedLeadId(data.lead?.id ?? 'recorded');
      setName('');
      setEmail('');
      setPhone('');
      setCompany('');
      setIndustry('');
      setBudgetRange('');
      setNotes('');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to submit enquiry right now.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <PageTransition>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14 lg:py-20 space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end pb-8 border-b border-[#DCD6CC]">
          <div className="lg:col-span-7 space-y-3">
            <p className="text-xs font-bold uppercase tracking-wider text-[#B96850]">
              {ct.eyebrow}
            </p>
            <h1
              className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#242421] leading-[1.08]"
              style={{ textWrap: 'balance' }}
            >
              {ct.headline}
            </h1>
            <p className="text-base sm:text-lg font-semibold text-[#1D1D1A] leading-relaxed">
              {ct.intro}
            </p>
          </div>

          <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-[#262622]">
            <div className="rounded-xl bg-[#FFFFFF] border border-[#DCD6CC] p-4 space-y-1">
              <div className="inline-flex items-center gap-1.5 font-bold text-[#242421]">
                <Mail className="w-3.5 h-3.5 text-[#B96850]" />
                <span>Email</span>
              </div>
              <p className="break-all">{ct.email}</p>
            </div>
            <div className="rounded-xl bg-[#FFFFFF] border border-[#DCD6CC] p-4 space-y-1">
              <div className="inline-flex items-center gap-1.5 font-bold text-[#242421]">
                <Phone className="w-3.5 h-3.5 text-[#B96850]" />
                <span>Phone</span>
              </div>
              <p>{ct.phone}</p>
            </div>
            <div className="rounded-xl bg-[#FFFFFF] border border-[#DCD6CC] p-4 space-y-1">
              <div className="inline-flex items-center gap-1.5 font-bold text-[#242421]">
                <MapPin className="w-3.5 h-3.5 text-[#B96850]" />
                <span>Location</span>
              </div>
              <p>{ct.location}</p>
            </div>
            <div className="rounded-xl bg-[#FFFFFF] border border-[#DCD6CC] p-4 space-y-1">
              <div className="inline-flex items-center gap-1.5 font-bold text-[#242421]">
                <Clock className="w-3.5 h-3.5 text-[#B96850]" />
                <span>Hours</span>
              </div>
              <p>{ct.businessHours}</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Enquiry Form */}
          <div className="lg:col-span-6 rounded-2xl bg-[#FFFFFF] border border-[#DCD6CC] p-7 sm:p-8 space-y-6 shadow-[0_14px_36px_-26px_rgba(36,36,33,0.2)]">
            <div className="space-y-1 border-b border-[#DCD6CC] pb-4">
              <h2 className="text-xl font-extrabold text-[#242421]">{ct.formHeading}</h2>
              <p className="text-xs font-medium text-[#3B4732]">{ct.formSubtitle}</p>
            </div>

            {ct.enquiryInstructions && (
              <p className="text-xs text-[#2B2B27] leading-relaxed font-medium">{ct.enquiryInstructions}</p>
            )}

            {submittedLeadId && (
              <div
                role="status"
                className="p-4 rounded-xl bg-[#F8F5EF] border border-[#A7B29B] text-sm text-[#242421] flex items-start gap-3"
              >
                <CheckCircle2 className="w-5 h-5 text-[#3B4732] shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="font-bold">Enquiry received</p>
                  <p className="text-xs text-[#262622]">{ct.confirmationMessage}</p>
                  <p className="text-[11px] font-mono text-[#3B4732]">Ref: {submittedLeadId}</p>
                </div>
              </div>
            )}

            {errorMsg && (
              <div
                role="alert"
                className="p-4 rounded-xl bg-[#FFFFFF] border border-[#B96850] text-sm text-[#242421] flex items-start gap-3"
              >
                <AlertCircle className="w-5 h-5 text-[#B96850] shrink-0 mt-0.5" />
                <p className="text-xs font-medium leading-relaxed">{errorMsg}</p>
              </div>
            )}

            <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block text-xs font-bold text-[#242421] mb-1.5"
                  >
                    Full Name *
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your full name"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#F8F5EF] border border-[#DCD6CC] rounded-xl text-[#242421] focus:outline-none focus:bg-[#FFFFFF] focus:border-[#B96850]"
                  />
                </div>
                {ct.showCompanyField && (
                  <div>
                    <label
                      htmlFor="contact-company"
                      className="block text-xs font-bold text-[#242421] mb-1.5"
                    >
                      Business / Company Name
                    </label>
                    <input
                      id="contact-company"
                      type="text"
                      value={company}
                      onChange={(e) => setCompany(e.target.value)}
                      placeholder="Your business name"
                      className="w-full px-3.5 py-2.5 text-sm bg-[#F8F5EF] border border-[#DCD6CC] rounded-xl text-[#242421] focus:outline-none focus:bg-[#FFFFFF] focus:border-[#B96850]"
                    />
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="contact-email"
                    className="block text-xs font-bold text-[#242421] mb-1.5"
                  >
                    Work Email
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@company.com"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#F8F5EF] border border-[#DCD6CC] rounded-xl text-[#242421] focus:outline-none focus:bg-[#FFFFFF] focus:border-[#B96850]"
                  />
                </div>
                {ct.showPhoneField && (
                  <div>
                    <label
                      htmlFor="contact-phone"
                      className="block text-xs font-bold text-[#242421] mb-1.5"
                    >
                      WhatsApp or Phone Number
                    </label>
                    <input
                      id="contact-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+234 800 000 0000"
                      className="w-full px-3.5 py-2.5 text-sm bg-[#F8F5EF] border border-[#DCD6CC] rounded-xl text-[#242421] focus:outline-none focus:bg-[#FFFFFF] focus:border-[#B96850]"
                    />
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="contact-industry"
                    className="block text-xs font-bold text-[#242421] mb-1.5"
                  >
                    Industry
                  </label>
                  <input
                    id="contact-industry"
                    type="text"
                    value={industry}
                    onChange={(e) => setIndustry(e.target.value)}
                    placeholder="Real Estate, Healthcare, Retail..."
                    className="w-full px-3.5 py-2.5 text-sm bg-[#F8F5EF] border border-[#DCD6CC] rounded-xl text-[#242421] focus:outline-none focus:bg-[#FFFFFF] focus:border-[#B96850]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="contact-service"
                    className="block text-xs font-bold text-[#242421] mb-1.5"
                  >
                    Service Interest
                  </label>
                  <select
                    id="contact-service"
                    value={serviceInterest}
                    onChange={(e) => setServiceInterest(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#F8F5EF] border border-[#DCD6CC] rounded-xl text-[#242421] focus:outline-none focus:bg-[#FFFFFF] focus:border-[#B96850]"
                  >
                    {services.map((service) => (
                      <option key={service.id} value={service.name}>
                        {service.name}
                      </option>
                    ))}
                    <option value="Multiple Services / Custom Scope">
                      Multiple Services / Custom Scope
                    </option>
                  </select>
                </div>
              </div>

              {ct.showBudgetField && (
                <div>
                  <label
                    htmlFor="contact-budget"
                    className="block text-xs font-bold text-[#242421] mb-1.5"
                  >
                    Estimated Setup Budget (Optional)
                  </label>
                  <input
                    id="contact-budget"
                    type="text"
                    value={budgetRange}
                    onChange={(e) => setBudgetRange(e.target.value)}
                    placeholder="e.g. ₦45,000 – ₦125,000"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#F8F5EF] border border-[#DCD6CC] rounded-xl text-[#242421] focus:outline-none focus:bg-[#FFFFFF] focus:border-[#B96850]"
                  />
                </div>
              )}

              <div>
                <label
                  htmlFor="contact-notes"
                  className="block text-xs font-bold text-[#242421] mb-1.5"
                >
                  What part of your business would you like to improve?
                </label>
                <textarea
                  id="contact-notes"
                  rows={4}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Describe your daily enquiry volume, manual handoffs, or tools you currently use..."
                  className="w-full px-3.5 py-2.5 text-sm bg-[#F8F5EF] border border-[#DCD6CC] rounded-xl text-[#242421] focus:outline-none focus:bg-[#FFFFFF] focus:border-[#B96850]"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 px-5 text-sm font-bold text-[#F8F5EF] bg-[#B96850] hover:bg-[#A3553E] disabled:bg-[#DCD6CC] rounded-xl transition-all duration-200 hover:-translate-y-0.5 cursor-pointer"
              >
                {submitting ? 'Saving Enquiry…' : ct.submitButtonLabel}
              </button>

              <p className="text-[11px] font-medium text-[#3B4732] leading-relaxed">
                {content.homepage.pricingDisclaimer}
              </p>
            </form>
          </div>

          {/* Mara Consultation Window */}
          <div className="lg:col-span-6">
            <MaraChat
              mode="standard"
              title="Mara"
              subtitle="Ask questions or clarify scope before submitting"
            />
          </div>
        </div>
      </div>
    </PageTransition>
  );
}
