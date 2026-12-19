import {
  AlertTriangle,
  ArrowRight,
  Clock,
  Eye,
  FileEdit,
  Globe,
  MessageSquare,
  Users,
} from 'lucide-react';
import { formatNaira } from '../../data/services.ts';
import type {
  AdminActivityRecord,
  AdminDashboardData,
  CmsStateResponse,
} from '../../types/nazrene.ts';

interface CmsOverviewTabProps {
  dashboard: AdminDashboardData | null;
  cmsState: CmsStateResponse | null;
  activity: AdminActivityRecord[];
  onNavigate: (tab: string) => void;
  onOpenContentSection: (section: string) => void;
}

function formatDate(iso: string | null | undefined): string {
  if (!iso) return 'Not yet recorded';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString('en-NG', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

export function CmsOverviewTab({
  dashboard,
  cmsState,
  activity,
  onNavigate,
  onOpenContentSection,
}: CmsOverviewTabProps) {
  const totalEnquiries = dashboard?.metrics.totalEnquiries ?? 0;
  const newLeads = dashboard?.metrics.newLeads ?? 0;
  const qualifiedLeads = dashboard?.metrics.qualifiedLeads ?? 0;
  const conversationsCount = dashboard?.metrics.recentConversationsCount ?? 0;

  const publishedServices = cmsState?.published.services ?? [];
  const visibleServicesCount = publishedServices.filter((s) => s.visible).length;
  const visiblePricingCount = publishedServices.filter((s) => s.visible && s.pricingVisible).length;
  const visibleFaqsCount = (cmsState?.published.faqs ?? []).filter((f) => f.visible).length;

  const recentConversations = (dashboard?.conversations ?? []).slice(0, 5);
  const recentLeads = (dashboard?.leads ?? []).slice(0, 5);

  return (
    <div className="space-y-8">
      {/* Migration or environment warning (honest status, never masked) */}
      {cmsState?.migrationRequired && (
        <div className="rounded-xl border border-[#B96850] bg-[#FFFFFF] p-4 sm:p-5 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-[#B96850] shrink-0 mt-0.5" />
          <div className="space-y-1 text-sm">
            <p className="font-bold text-[#242421]">Supabase CMS migration needed</p>
            <p className="text-xs text-[#2B2B27] leading-relaxed font-medium">
              Run <span className="font-mono text-[#242421]">supabase/migrations/20261218_cms_schema.sql</span>{' '}
              in your Supabase SQL Editor to enable persistent draft saving, publishing, media
              uploads, and activity logs. Built-in default content is shown safely in the meantime.
            </p>
          </div>
        </div>
      )}

      {/* Content & Operational KPI Row — strictly real database values */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="rounded-xl border border-[#DCD6CC] bg-[#FFFFFF] p-5 space-y-2">
          <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-[#3B4732]">
            <span>Website Content</span>
            <Globe className="w-4 h-4 text-[#B96850]" />
          </div>
          <p className="text-2xl font-extrabold text-[#242421]">
            {cmsState?.hasUnpublishedChanges ? 'Draft Pending' : 'Published'}
          </p>
          <p className="text-xs text-[#3B4732] font-semibold">
            {cmsState?.source === 'supabase'
              ? `Last published: ${formatDate(cmsState.publishedAt)}`
              : 'Showing built-in defaults'}
          </p>
        </div>

        <div className="rounded-xl border border-[#DCD6CC] bg-[#FFFFFF] p-5 space-y-2">
          <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-[#3B4732]">
            <span>Total Enquiries</span>
            <Users className="w-4 h-4 text-[#B96850]" />
          </div>
          <p className="text-3xl font-extrabold text-[#242421] tabular-nums">{totalEnquiries}</p>
          <p className="text-xs text-[#3B4732] font-semibold">
            {qualifiedLeads} qualified · {newLeads} new
          </p>
        </div>

        <div className="rounded-xl border border-[#DCD6CC] bg-[#FFFFFF] p-5 space-y-2">
          <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-[#3B4732]">
            <span>Mara Conversations</span>
            <MessageSquare className="w-4 h-4 text-[#B96850]" />
          </div>
          <p className="text-3xl font-extrabold text-[#242421] tabular-nums">
            {conversationsCount}
          </p>
          <p className="text-xs text-[#3B4732] font-semibold">Stored in Supabase conversations</p>
        </div>

        <div className="rounded-xl border border-[#DCD6CC] bg-[#FFFFFF] p-5 space-y-2">
          <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-[#3B4732]">
            <span>Published Catalog</span>
            <FileEdit className="w-4 h-4 text-[#B96850]" />
          </div>
          <p className="text-3xl font-extrabold text-[#242421] tabular-nums">
            {visibleServicesCount}
          </p>
          <p className="text-xs text-[#3B4732] font-semibold">
            {visiblePricingCount} priced · {visibleFaqsCount} FAQs active
          </p>
        </div>
      </div>

      {/* Quick CMS Shortcuts */}
      <div className="rounded-xl border border-[#DCD6CC] bg-[#FFFFFF] p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-base font-extrabold text-[#242421]">Quick Content Actions</h2>
          <button
            type="button"
            onClick={() => onNavigate('preview')}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#B96850] hover:text-[#242421] cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Preview Website Changes</span>
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
          {[
            { id: 'homepage', label: 'Homepage' },
            { id: 'services', label: 'Services' },
            { id: 'pricing', label: 'Pricing' },
            { id: 'faq', label: 'FAQs' },
            { id: 'marquee', label: 'Marquee' },
            { id: 'seo', label: 'SEO Meta' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onOpenContentSection(item.id)}
              className="px-3.5 py-2.5 rounded-lg border border-[#DCD6CC] bg-[#F8F5EF] hover:border-[#242421] hover:bg-[#FFFFFF] text-xs font-bold text-[#242421] flex items-center justify-between gap-2 transition-colors cursor-pointer"
            >
              <span>{item.label}</span>
              <ArrowRight className="w-3 h-3 text-[#B96850] shrink-0" />
            </button>
          ))}
        </div>
      </div>

      {/* Services & Pricing Summary + Activity Feed */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-7 rounded-xl border border-[#DCD6CC] bg-[#FFFFFF] overflow-hidden">
          <div className="px-5 py-4 border-b border-[#DCD6CC] flex items-center justify-between gap-3">
            <h2 className="text-base font-extrabold text-[#242421]">
              Published Services & Starting Pricing
            </h2>
            <button
              type="button"
              onClick={() => onOpenContentSection('pricing')}
              className="text-xs font-bold text-[#B96850] hover:underline cursor-pointer"
            >
              Edit Pricing
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-[#F8F5EF] border-b border-[#DCD6CC] uppercase tracking-wider text-[#3B4732]">
                  <th className="py-2.5 px-5">Service</th>
                  <th className="py-2.5 px-4 text-right">Setup</th>
                  <th className="py-2.5 px-4 text-right">Monthly</th>
                  <th className="py-2.5 px-5 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DCD6CC]/70">
                {publishedServices.map((svc) => (
                  <tr key={svc.id} className="hover:bg-[#F8F5EF]/50">
                    <td className="py-3 px-5 font-bold text-[#242421]">
                      {svc.code}. {svc.name}
                    </td>
                    <td className="py-3 px-4 text-right tabular-nums text-[#242421]">
                      {formatNaira(svc.setupPriceNgn)}
                    </td>
                    <td className="py-3 px-4 text-right tabular-nums text-[#242421]">
                      {formatNaira(svc.monthlyPriceNgn)}/mo
                    </td>
                    <td className="py-3 px-5 text-right">
                      <span className="font-semibold text-[#3B4732]">
                        {svc.visible ? (svc.pricingVisible ? 'Live + Priced' : 'Live') : 'Hidden'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="xl:col-span-5 rounded-xl border border-[#DCD6CC] bg-[#FFFFFF] flex flex-col">
          <div className="px-5 py-4 border-b border-[#DCD6CC] flex items-center justify-between gap-2">
            <h2 className="text-base font-extrabold text-[#242421]">Recent Admin Activity</h2>
            <Clock className="w-4 h-4 text-[#3B4732]" />
          </div>
          {activity.length === 0 ? (
            <div className="p-6 text-xs text-[#3B4732] leading-relaxed font-semibold">
              No logged CMS or lead actions yet. Actions appear here once the CMS migration is
              applied and changes are saved or published.
            </div>
          ) : (
            <ul className="divide-y divide-[#DCD6CC]/70">
              {activity.slice(0, 6).map((item) => (
                <li key={item.id} className="px-5 py-3.5 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-bold text-[#242421] capitalize">
                      {item.action.replace(/_/g, ' ')}
                    </p>
                    <span className="text-[11px] text-[#3B4732]">{item.section}</span>
                  </div>
                  <p className="text-xs text-[#2B2B27] leading-snug font-medium">{item.summary}</p>
                  <p className="text-[11px] text-[#3B4732]">
                    {item.adminEmail} · {formatDate(item.createdAt)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Recent Leads & Conversations Summary */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <div className="rounded-xl border border-[#DCD6CC] bg-[#FFFFFF] overflow-hidden">
          <div className="px-5 py-4 border-b border-[#DCD6CC] flex items-center justify-between">
            <h2 className="text-base font-extrabold text-[#242421]">Latest Enquiries & Leads</h2>
            <button
              type="button"
              onClick={() => onNavigate('leads')}
              className="text-xs font-bold text-[#B96850] hover:underline cursor-pointer"
            >
              Manage All
            </button>
          </div>
          {recentLeads.length === 0 ? (
            <p className="p-6 text-xs text-[#3B4732] font-semibold">No enquiries recorded yet.</p>
          ) : (
            <ul className="divide-y divide-[#DCD6CC]/70">
              {recentLeads.map((lead) => (
                <li key={lead.id} className="px-5 py-3.5 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[#242421] truncate">{lead.name}</p>
                    <p className="text-xs text-[#3B4732] truncate font-semibold">
                      {lead.serviceInterest || 'General enquiry'}
                      {lead.company ? ` · ${lead.company}` : ''}
                    </p>
                  </div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#B96850] shrink-0">
                    {lead.status.replace(/_/g, ' ')}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-xl border border-[#DCD6CC] bg-[#FFFFFF] overflow-hidden">
          <div className="px-5 py-4 border-b border-[#DCD6CC] flex items-center justify-between">
            <h2 className="text-base font-extrabold text-[#242421]">Recent Mara Conversations</h2>
            <button
              type="button"
              onClick={() => onNavigate('conversations')}
              className="text-xs font-bold text-[#B96850] hover:underline cursor-pointer"
            >
              Browse Transcripts
            </button>
          </div>
          {recentConversations.length === 0 ? (
            <p className="p-6 text-xs text-[#3B4732] font-semibold">No conversations recorded yet.</p>
          ) : (
            <ul className="divide-y divide-[#DCD6CC]/70">
              {recentConversations.map((conv) => (
                <li key={conv.id} className="px-5 py-3.5 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-bold text-[#242421] truncate">
                      {conv.visitorName || conv.title}
                    </p>
                    <span className="text-[11px] font-mono text-[#3B4732] shrink-0 tabular-nums">
                      {conv.messageCount} msgs
                    </span>
                  </div>
                  <p className="text-xs text-[#2B2B27] truncate font-medium">
                    {conv.lastMessagePreview || 'Conversation started'}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
