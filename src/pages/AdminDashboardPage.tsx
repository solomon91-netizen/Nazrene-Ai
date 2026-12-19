import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  FileEdit,
  Image as ImageIcon,
  LayoutDashboard,
  Lock,
  LogOut,
  Menu,
  MessageSquare,
  RefreshCw,
  Search,
  Users,
  X,
} from 'lucide-react';
import {
  CmsContentManager,
  type ContentSectionKey,
} from '../components/admin/CmsContentManager.tsx';
import { CmsMediaManager } from '../components/admin/CmsMediaManager.tsx';
import { CmsOverviewTab } from '../components/admin/CmsOverviewTab.tsx';
import { CmsPreviewPanel } from '../components/admin/CmsPreviewPanel.tsx';
import { useSiteContent } from '../context/SiteContentContext.tsx';
import { DEFAULT_SITE_CONTENT } from '../data/defaultSiteContent.ts';
import type {
  AdminActivityRecord,
  AdminDashboardData,
  ChatMessage,
  CmsStateResponse,
  ConversationSummary,
  LeadRecord,
  LeadStatus,
  MediaAssetRecord,
  SiteContent,
} from '../types/nazrene.ts';

type AdminTab = 'overview' | 'content' | 'media' | 'preview' | 'leads' | 'conversations';

const STATUS_OPTIONS: Array<{ value: LeadStatus; label: string }> = [
  { value: 'new', label: 'New' },
  { value: 'qualified', label: 'Qualified' },
  { value: 'contacted', label: 'Contacted' },
  { value: 'proposal_sent', label: 'Proposal Sent' },
  { value: 'closed', label: 'Closed' },
  { value: 'archived', label: 'Archived' },
];

const SIDEBAR_ITEMS: Array<{ id: AdminTab; label: string; icon: typeof LayoutDashboard }> = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'content', label: 'Website Content', icon: FileEdit },
  { id: 'media', label: 'Media & Assets', icon: ImageIcon },
  { id: 'preview', label: 'Website Preview', icon: Eye },
  { id: 'leads', label: 'Enquiries & Leads', icon: Users },
  { id: 'conversations', label: 'Mara Conversations', icon: MessageSquare },
];

function getStatusLabelStyle(status: LeadStatus): string {
  switch (status) {
    case 'new':
      return 'text-[#B96850] border-[#B96850]/40 bg-[#F8F5EF]';
    case 'qualified':
      return 'text-[#242421] border-[#A7B29B] bg-[#A7B29B]/20';
    case 'contacted':
    case 'proposal_sent':
      return 'text-[#242421] border-[#DCD6CC] bg-[#F8F5EF]';
    case 'closed':
      return 'text-[#F8F5EF] border-[#242421] bg-[#242421]';
    default:
      return 'text-[#3B4732] border-[#DCD6CC] bg-[#FFFFFF]';
  }
}

export function AdminDashboardPage() {
  const { refreshContent } = useSiteContent();

  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [adminEmail, setAdminEmail] = useState<string>('');
  const [authConfigured, setAuthConfigured] = useState<boolean | null>(null);
  const [authDiagnostic, setAuthDiagnostic] = useState<string | null>(null);

  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [loginBusy, setLoginBusy] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [contentSection, setContentSection] = useState<ContentSectionKey>('homepage');
  const [previewInitialPage, setPreviewInitialPage] = useState<string>('home');

  // Leads & Conversations state
  const [dashboard, setDashboard] = useState<AdminDashboardData | null>(null);
  const [loadingData, setLoadingData] = useState(false);
  const [dataError, setDataError] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [sourceFilter, setSourceFilter] = useState<string>('all');
  const [convSearch, setConvSearch] = useState('');
  const [convChannelFilter, setConvChannelFilter] = useState('all');

  const [selectedLead, setSelectedLead] = useState<LeadRecord | null>(null);
  const [selectedConversation, setSelectedConversation] = useState<ConversationSummary | null>(null);
  const [transcript, setTranscript] = useState<ChatMessage[]>([]);
  const [loadingTranscript, setLoadingTranscript] = useState(false);

  const [editStatus, setEditStatus] = useState<LeadStatus>('new');
  const [editNotes, setEditNotes] = useState('');
  const [savingLead, setSavingLead] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const hasAutoSelectedRef = useRef(false);

  // CMS state
  const [cmsState, setCmsState] = useState<CmsStateResponse | null>(null);
  const [draftContent, setDraftContent] = useState<SiteContent>(DEFAULT_SITE_CONTENT);
  const [savingCms, setSavingCms] = useState(false);
  const [publishingCms, setPublishingCms] = useState(false);
  const [cmsFeedback, setCmsFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Media & Activity state
  const [mediaAssets, setMediaAssets] = useState<MediaAssetRecord[]>([]);
  const [mediaWarning, setMediaWarning] = useState<string | null>(null);
  const [mediaMigrationRequired, setMediaMigrationRequired] = useState(false);
  const [activityLogs, setActivityLogs] = useState<AdminActivityRecord[]>([]);

  useEffect(() => {
    fetch('/api/admin/status')
      .then((res) => res.json())
      .then(
        (data: {
          supabaseConfigured?: boolean;
          supabaseHealth?: { diagnosticError?: string } | null;
        }) => {
          setAuthConfigured(Boolean(data.supabaseConfigured));
          setAuthDiagnostic(data.supabaseHealth?.diagnosticError ?? null);
        }
      )
      .catch(() => setAuthConfigured(false));
  }, []);

  const fetchDashboard = useCallback(
    async (token: string, search: string, status: string, source: string) => {
      setLoadingData(true);
      setDataError(null);
      try {
        const params = new URLSearchParams();
        if (search.trim()) params.set('search', search.trim());
        if (status !== 'all') params.set('status', status);
        if (source !== 'all') params.set('source', source);

        const response = await fetch(`/api/admin/dashboard?${params.toString()}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = (await response.json().catch(() => ({}))) as AdminDashboardData & {
          error?: string;
        };

        if (response.status === 401 || response.status === 403) {
          setAccessToken(null);
          setLoginError(data.error || 'Administrator session expired.');
          return;
        }
        if (!response.ok) {
          throw new Error(data.error || 'Failed to load dashboard data.');
        }

        setDashboard(data);
        if (data.leads.length > 0 && !hasAutoSelectedRef.current) {
          hasAutoSelectedRef.current = true;
          const first = data.leads[0];
          setSelectedLead(first);
          setEditStatus(first.status);
          setEditNotes(first.notes);
        }
      } catch (err) {
        setDataError(err instanceof Error ? err.message : 'Unable to load dashboard.');
      } finally {
        setLoadingData(false);
      }
    },
    []
  );

  const fetchCmsState = useCallback(async (token: string) => {
    try {
      const res = await fetch('/api/admin/cms', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) return;
      const data = (await res.json()) as CmsStateResponse;
      setCmsState(data);
      setDraftContent(data.draft);
    } catch {
      // Keep current draft state on transient failure
    }
  }, []);

  const fetchMedia = useCallback(async (token: string) => {
    try {
      const res = await fetch('/api/admin/media', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) return;
      const data = (await res.json()) as {
        assets?: MediaAssetRecord[];
        warning?: string;
        migrationRequired?: boolean;
      };
      setMediaAssets(data.assets ?? []);
      setMediaWarning(data.warning ?? null);
      setMediaMigrationRequired(Boolean(data.migrationRequired));
    } catch {
      // non-fatal
    }
  }, []);

  const fetchActivity = useCallback(async (token: string) => {
    try {
      const res = await fetch('/api/admin/activity?limit=20', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) return;
      const data = (await res.json()) as { logs?: AdminActivityRecord[] };
      setActivityLogs(data.logs ?? []);
    } catch {
      // non-fatal
    }
  }, []);

  const refreshAll = useCallback(
    async (token: string) => {
      await Promise.all([
        fetchDashboard(token, searchQuery, statusFilter, sourceFilter),
        fetchCmsState(token),
        fetchMedia(token),
        fetchActivity(token),
      ]);
    },
    [fetchDashboard, fetchCmsState, fetchMedia, fetchActivity, searchQuery, statusFilter, sourceFilter]
  );

  useEffect(() => {
    if (accessToken) {
      void fetchDashboard(accessToken, searchQuery, statusFilter, sourceFilter);
    }
  }, [accessToken, searchQuery, statusFilter, sourceFilter, fetchDashboard]);

  useEffect(() => {
    if (accessToken) {
      void fetchCmsState(accessToken);
      void fetchMedia(accessToken);
      void fetchActivity(accessToken);
    }
  }, [accessToken, fetchCmsState, fetchMedia, fetchActivity]);

  const loadTranscript = useCallback(
    async (conversationId: string | null) => {
      if (!accessToken || !conversationId) {
        setTranscript([]);
        return;
      }
      setLoadingTranscript(true);
      try {
        const res = await fetch(`/api/admin/conversations/${encodeURIComponent(conversationId)}`, {
          headers: { Authorization: `Bearer ${accessToken}` },
        });
        const json = (await res.json().catch(() => ({}))) as { messages?: ChatMessage[] };
        setTranscript(json.messages ?? []);
      } catch {
        setTranscript([]);
      } finally {
        setLoadingTranscript(false);
      }
    },
    [accessToken]
  );

  useEffect(() => {
    const convId = selectedLead?.conversationId ?? selectedConversation?.id ?? null;
    void loadTranscript(convId);
  }, [selectedLead, selectedConversation, loadTranscript]);

  async function handleLogin(e: FormEvent) {
    e.preventDefault();
    setLoginError(null);
    setLoginBusy(true);

    try {
      const response = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: emailInput.trim(),
          password: passwordInput,
        }),
      });
      const data = (await response.json().catch(() => ({}))) as {
        accessToken?: string;
        user?: { email?: string };
        error?: string;
      };

      if (!response.ok || !data.accessToken) {
        throw new Error(data.error || 'Authentication failed.');
      }

      setAccessToken(data.accessToken);
      setAdminEmail(data.user?.email ?? emailInput.trim());
      setPasswordInput('');
    } catch (err) {
      setLoginError(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setLoginBusy(false);
    }
  }

  async function handleSaveLeadUpdate(e: FormEvent) {
    e.preventDefault();
    if (!accessToken || !selectedLead) return;

    setSavingLead(true);
    setSaveMessage(null);
    try {
      const res = await fetch(`/api/admin/leads/${encodeURIComponent(selectedLead.id)}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          status: editStatus,
          notes: editNotes,
        }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        lead?: LeadRecord;
        error?: string;
      };
      if (!res.ok || !data.lead) {
        throw new Error(data.error || 'Could not update lead.');
      }

      setSelectedLead(data.lead);
      setSaveMessage('Lead status and notes saved.');
      void fetchDashboard(accessToken, searchQuery, statusFilter, sourceFilter);
      void fetchActivity(accessToken);
    } catch (err) {
      setSaveMessage(err instanceof Error ? err.message : 'Failed to update lead.');
    } finally {
      setSavingLead(false);
    }
  }

  async function handleSaveDraft(section: string) {
    if (!accessToken) return;
    setSavingCms(true);
    setCmsFeedback(null);
    try {
      const res = await fetch('/api/admin/cms/draft', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({ content: draftContent, section }),
      });
      const json = (await res.json().catch(() => ({}))) as CmsStateResponse & { error?: string };
      if (!res.ok) throw new Error(json.error || 'Failed to save draft.');
      setCmsState(json);
      setDraftContent(json.draft);
      setCmsFeedback({
        type: 'success',
        text: 'Draft saved safely in Supabase. Public visitors still see the previously published version until you click Publish Live.',
      });
      void fetchActivity(accessToken);
    } catch (err) {
      setCmsFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Could not save draft.',
      });
    } finally {
      setSavingCms(false);
    }
  }

  async function handlePublish(section = 'website') {
    if (!accessToken) return;
    setPublishingCms(true);
    setCmsFeedback(null);
    try {
      const res = await fetch('/api/admin/cms/publish', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({ content: draftContent, section }),
      });
      const json = (await res.json().catch(() => ({}))) as CmsStateResponse & { error?: string };
      if (!res.ok) throw new Error(json.error || 'Failed to publish content.');
      setCmsState(json);
      setDraftContent(json.draft);
      setCmsFeedback({
        type: 'success',
        text: 'Changes published live to the public Nazrene AI website.',
      });
      void fetchActivity(accessToken);
      void refreshContent();
    } catch (err) {
      setCmsFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Could not publish changes.',
      });
    } finally {
      setPublishingCms(false);
    }
  }

  async function handleDiscardDraft() {
    if (!accessToken) return;
    setCmsFeedback(null);
    try {
      const res = await fetch('/api/admin/cms/discard', {
        method: 'POST',
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      const json = (await res.json().catch(() => ({}))) as CmsStateResponse & { error?: string };
      if (!res.ok) throw new Error(json.error || 'Failed to discard draft.');
      setCmsState(json);
      setDraftContent(json.draft);
      setCmsFeedback({
        type: 'success',
        text: 'Draft reverted to the last published version.',
      });
      void fetchActivity(accessToken);
    } catch (err) {
      // Even if DB table isn't migrated yet, let user reset local unsaved edits
      setDraftContent(cmsState?.published ?? DEFAULT_SITE_CONTENT);
      setCmsFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Reverted locally.',
      });
    }
  }

  const filteredConversations = useMemo(() => {
    const list = dashboard?.conversations ?? [];
    const q = convSearch.trim().toLowerCase();
    return list.filter((conv) => {
      if (convChannelFilter !== 'all' && conv.channel !== convChannelFilter) return false;
      if (!q) return true;
      return (
        conv.visitorName.toLowerCase().includes(q) ||
        conv.title.toLowerCase().includes(q) ||
        conv.lastMessagePreview.toLowerCase().includes(q)
      );
    });
  }, [dashboard?.conversations, convSearch, convChannelFilter]);

  /* --------------------------- LOGIN SCREEN --------------------------- */
  if (!accessToken) {
    return (
      <div className="min-h-screen bg-[#F8F5EF] flex flex-col justify-center px-4 py-12">
        <div className="max-w-md w-full mx-auto space-y-6">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#262622] hover:text-[#242421]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Return to Nazrene AI
          </Link>

          <div className="rounded-2xl bg-[#FFFFFF] border border-[#DCD6CC] p-7 sm:p-8 space-y-6 shadow-[0_18px_40px_-28px_rgba(36,36,33,0.25)]">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#B96850]">
                <Lock className="w-3.5 h-3.5" />
                Protected Workspace
              </div>
              <h1 className="text-2xl font-extrabold text-[#242421]">Administrator Sign In</h1>
              <p className="text-xs font-medium text-[#262622] leading-relaxed">
                Sign in with an authorized Supabase Auth administrator account to manage website
                content, media assets, enquiries, and Mara transcripts.
              </p>
            </div>

            {authConfigured === false && (
              <div className="p-4 rounded-xl bg-[#F8F5EF] border border-[#DCD6CC] text-xs text-[#242421] space-y-1.5">
                <p className="font-bold">Supabase environment setup required</p>
                <p className="leading-relaxed text-[#262622]">
                  Set <span className="font-mono font-semibold">SUPABASE_URL</span>,{' '}
                  <span className="font-mono font-semibold">SUPABASE_ANON_KEY</span>, and{' '}
                  <span className="font-mono font-semibold">SUPABASE_SERVICE_ROLE_KEY</span> on the
                  server, and create an admin user in Supabase Authentication.
                </p>
              </div>
            )}

            {authConfigured === true && authDiagnostic && (
              <div className="p-4 rounded-xl bg-[#F8F5EF] border border-[#B96850]/50 text-xs text-[#242421] space-y-1.5">
                <p className="font-bold text-[#B96850]">Supabase Connection Check</p>
                <p className="leading-relaxed text-[#262622]">{authDiagnostic}</p>
              </div>
            )}

            {loginError && (
              <div
                role="alert"
                className="p-3.5 rounded-xl bg-[#FFFFFF] border border-[#B96850] text-xs font-semibold text-[#B96850] flex items-start gap-2"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{loginError}</span>
              </div>
            )}

            <form onSubmit={(e) => void handleLogin(e)} className="space-y-4">
              <div>
                <label htmlFor="admin-email" className="block text-xs font-bold text-[#242421] mb-1.5">
                  Administrator Email
                </label>
                <input
                  id="admin-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  placeholder="admin@company.com"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#F8F5EF] border border-[#DCD6CC] rounded-xl text-[#242421] focus:outline-none focus:bg-[#FFFFFF] focus:border-[#B96850]"
                />
              </div>

              <div>
                <label
                  htmlFor="admin-password"
                  className="block text-xs font-bold text-[#242421] mb-1.5"
                >
                  Password
                </label>
                <input
                  id="admin-password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  placeholder="Enter password"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#F8F5EF] border border-[#DCD6CC] rounded-xl text-[#242421] focus:outline-none focus:bg-[#FFFFFF] focus:border-[#B96850]"
                />
              </div>

              <button
                type="submit"
                disabled={loginBusy}
                className="w-full py-3 px-4 text-sm font-bold text-[#F8F5EF] bg-[#242421] hover:bg-[#B96850] disabled:opacity-50 rounded-xl transition-colors cursor-pointer"
              >
                {loginBusy ? 'Verifying…' : 'Sign In to Workspace'}
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  /* --------------------- AUTHENTICATED CMS WORKSPACE --------------------- */
  const currentTabMeta = SIDEBAR_ITEMS.find((i) => i.id === activeTab) ?? SIDEBAR_ITEMS[0];

  return (
    <div className="min-h-screen bg-[#F8F5EF] text-[#242421] flex">
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 bg-[#242421] text-[#F8F5EF] border-r border-[#363631] sticky top-0 h-screen">
        <div className="px-5 h-16 flex items-center border-b border-[#363631]">
          <div className="min-w-0">
            <p className="text-base font-extrabold tracking-[-0.03em] text-[#FFFFFF] leading-tight truncate">
              Nazrene AI
            </p>
            <p className="text-[11px] font-semibold text-[#C6D1BC] uppercase tracking-wider">
              CMS Workspace
            </p>
          </div>
        </div>

        <nav aria-label="Workspace Navigation" className="flex-1 px-3 py-5 space-y-1">
          {SIDEBAR_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#B96850] text-[#F8F5EF]'
                    : 'text-[#DCD6CC] hover:bg-[#32322E] hover:text-[#F8F5EF]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-[#363631] space-y-3">
          <div className="space-y-0.5">
            <p className="text-[11px] uppercase tracking-wider text-[#C6D1BC]">Signed in as</p>
            <p className="text-xs font-medium text-[#F8F5EF] truncate">{adminEmail}</p>
          </div>
          <Link
            to="/"
            className="flex items-center gap-2 text-xs font-semibold text-[#DCD6CC] hover:text-[#F8F5EF]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>View Public Website</span>
          </Link>
          <button
            type="button"
            onClick={() => {
              hasAutoSelectedRef.current = false;
              setAccessToken(null);
              setDashboard(null);
              setSelectedLead(null);
              setSelectedConversation(null);
            }}
            className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-[#4A4A44] hover:border-[#B96850] hover:bg-[#B96850] text-xs font-bold text-[#F8F5EF] transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Workspace Header */}
        <header className="sticky top-0 z-30 h-16 bg-[#FFFFFF] border-b border-[#DCD6CC] px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              aria-label="Toggle workspace navigation"
              onClick={() => setMobileNavOpen((prev) => !prev)}
              className="lg:hidden p-2 rounded-lg border border-[#DCD6CC] text-[#242421] cursor-pointer"
            >
              {mobileNavOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
            <div className="min-w-0">
              <h1 className="text-base sm:text-lg font-extrabold text-[#242421] truncate">
                {currentTabMeta.label}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => void refreshAll(accessToken)}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-[#242421] border border-[#DCD6CC] rounded-lg hover:border-[#242421] transition-colors whitespace-nowrap cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingData ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Refresh</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('preview')}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-[#F8F5EF] bg-[#242421] hover:bg-[#B96850] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Preview</span>
            </button>
          </div>
        </header>

        {/* Mobile Nav Drawer */}
        {mobileNavOpen && (
          <div className="lg:hidden bg-[#242421] text-[#F8F5EF] p-3 space-y-1 border-b border-[#363631]">
            {SIDEBAR_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(item.id);
                    setMobileNavOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-semibold cursor-pointer ${
                    activeTab === item.id ? 'bg-[#B96850] text-[#F8F5EF]' : 'text-[#DCD6CC]'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => {
                setAccessToken(null);
                setDashboard(null);
              }}
              className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-semibold text-[#DCD6CC] border-t border-[#363631] mt-2 pt-3 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
          </div>
        )}

        {/* Active Workspace Pane */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1400px] w-full mx-auto space-y-6">
          {dataError && (
            <div
              role="alert"
              className="p-4 rounded-xl bg-[#FFFFFF] border border-[#B96850] text-xs font-semibold text-[#B96850] flex items-center gap-2.5"
            >
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{dataError}</span>
            </div>
          )}

          {activeTab === 'overview' && (
            <CmsOverviewTab
              dashboard={dashboard}
              cmsState={cmsState}
              activity={activityLogs}
              onNavigate={(tab) => setActiveTab(tab as AdminTab)}
              onOpenContentSection={(section) => {
                setContentSection(section as ContentSectionKey);
                setActiveTab('content');
              }}
            />
          )}

          {activeTab === 'content' && (
            <CmsContentManager
              draft={draftContent}
              activeSection={contentSection}
              cmsState={cmsState}
              saving={savingCms}
              publishing={publishingCms}
              feedback={cmsFeedback}
              onChangeSection={setContentSection}
              onChangeDraft={setDraftContent}
              onSaveDraft={(sec) => void handleSaveDraft(sec)}
              onPublish={(sec) => void handlePublish(sec)}
              onDiscard={() => void handleDiscardDraft()}
              onOpenPreview={(page) => {
                setPreviewInitialPage(page || 'home');
                setActiveTab('preview');
              }}
            />
          )}

          {activeTab === 'media' && (
            <CmsMediaManager
              accessToken={accessToken}
              assets={mediaAssets}
              warning={mediaWarning}
              migrationRequired={mediaMigrationRequired}
              onRefresh={() => {
                void fetchMedia(accessToken);
                void fetchActivity(accessToken);
              }}
            />
          )}

          {activeTab === 'preview' && (
            <CmsPreviewPanel
              draft={draftContent}
              initialPage={previewInitialPage}
              hasUnpublishedChanges={Boolean(cmsState?.hasUnpublishedChanges)}
              publishing={publishingCms}
              onPublish={() => void handlePublish('preview')}
            />
          )}

          {/* -------------------- ENQUIRIES & LEADS -------------------- */}
          {activeTab === 'leads' && (
            <div className="space-y-5">
              {/* Search & Filter Toolbar */}
              <div className="rounded-xl bg-[#FFFFFF] border border-[#DCD6CC] p-4 flex flex-col md:flex-row gap-3">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-[#3B4732] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search name, company, email, phone, or requested service…"
                    className="w-full pl-10 pr-4 py-2 text-sm bg-[#F8F5EF] border border-[#DCD6CC] rounded-lg focus:outline-none focus:bg-[#FFFFFF] focus:border-[#B96850]"
                  />
                </div>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="px-3.5 py-2 text-xs font-bold bg-[#F8F5EF] border border-[#DCD6CC] rounded-lg"
                >
                  <option value="all">All Statuses</option>
                  {STATUS_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                <select
                  value={sourceFilter}
                  onChange={(e) => setSourceFilter(e.target.value)}
                  className="px-3.5 py-2 text-xs font-bold bg-[#F8F5EF] border border-[#DCD6CC] rounded-lg"
                >
                  <option value="all">All Sources</option>
                  <option value="mara_chat">Mara Chat</option>
                  <option value="contact_form">Contact Form</option>
                  <option value="real_estate_demo">Interactive Demo</option>
                </select>
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
                <div className="xl:col-span-7 rounded-xl bg-[#FFFFFF] border border-[#DCD6CC] overflow-hidden">
                  <div className="px-5 py-3.5 border-b border-[#DCD6CC] flex items-center justify-between text-xs font-bold text-[#3B4732]">
                    <span>Enquiries ({dashboard?.leads.length ?? 0})</span>
                  </div>
                  {(dashboard?.leads.length ?? 0) === 0 ? (
                    <p className="p-8 text-center text-xs text-[#3B4732] font-semibold">
                      No enquiries match your current filter.
                    </p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="bg-[#F8F5EF] border-b border-[#DCD6CC] uppercase tracking-wider text-[#3B4732]">
                            <th className="py-3 px-4">Contact</th>
                            <th className="py-3 px-4">Service</th>
                            <th className="py-3 px-4">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#DCD6CC]/70">
                          {dashboard?.leads.map((lead) => {
                            const selected = selectedLead?.id === lead.id;
                            return (
                              <tr
                                key={lead.id}
                                onClick={() => {
                                  setSelectedLead(lead);
                                  setSelectedConversation(null);
                                  setEditStatus(lead.status);
                                  setEditNotes(lead.notes);
                                  setSaveMessage(null);
                                }}
                                className={`cursor-pointer transition-colors ${
                                  selected ? 'bg-[#F8F5EF]' : 'hover:bg-[#F8F5EF]/60'
                                }`}
                              >
                                <td className="py-3.5 px-4">
                                  <p className="font-bold text-[#242421]">{lead.name}</p>
                                  <p className="text-[#3B4732]">
                                    {lead.company || lead.email || lead.phone || '—'}
                                  </p>
                                </td>
                                <td className="py-3.5 px-4 text-[#262622]">
                                  {lead.serviceInterest || 'General enquiry'}
                                </td>
                                <td className="py-3.5 px-4">
                                  <span
                                    className={`inline-block px-2 py-0.5 border rounded-md text-[11px] font-bold uppercase tracking-wider ${getStatusLabelStyle(
                                      lead.status
                                    )}`}
                                  >
                                    {lead.status.replace(/_/g, ' ')}
                                  </span>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                <div className="xl:col-span-5 rounded-xl bg-[#FFFFFF] border border-[#DCD6CC] p-6 space-y-5">
                  {selectedLead ? (
                    <>
                      <div className="space-y-1 pb-4 border-b border-[#DCD6CC]">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-xs font-bold uppercase tracking-wider text-[#B96850]">
                            Lead Details
                          </p>
                          <span className="font-mono text-[11px] text-[#3B4732]">
                            {selectedLead.isDemo ? 'Interactive Demo' : selectedLead.source}
                          </span>
                        </div>
                        <h2 className="text-xl font-extrabold text-[#242421]">
                          {selectedLead.name}
                        </h2>
                        <p className="text-xs text-[#262622]">
                          {selectedLead.company || 'No company specified'}
                          {selectedLead.industry ? ` · ${selectedLead.industry}` : ''}
                        </p>
                      </div>

                      <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                        <div>
                          <dt className="font-semibold text-[#3B4732]">Email</dt>
                          <dd className="font-bold text-[#242421] break-all">
                            {selectedLead.email || '—'}
                          </dd>
                        </div>
                        <div>
                          <dt className="font-semibold text-[#3B4732]">Phone / WhatsApp</dt>
                          <dd className="font-mono font-bold text-[#242421]">
                            {selectedLead.phone || '—'}
                          </dd>
                        </div>
                        <div className="sm:col-span-2">
                          <dt className="font-semibold text-[#3B4732]">Requested Service</dt>
                          <dd className="font-bold text-[#242421]">
                            {selectedLead.serviceInterest || '—'}
                          </dd>
                        </div>
                      </dl>

                      <form
                        onSubmit={(e) => void handleSaveLeadUpdate(e)}
                        className="pt-4 border-t border-[#DCD6CC] space-y-3"
                      >
                        <div>
                          <label
                            htmlFor="lead-status-select"
                            className="block text-xs font-bold text-[#242421] mb-1"
                          >
                            Lead Status
                          </label>
                          <select
                            id="lead-status-select"
                            value={editStatus}
                            onChange={(e) => setEditStatus(e.target.value as LeadStatus)}
                            className="w-full px-3 py-2 text-xs font-semibold bg-[#F8F5EF] border border-[#DCD6CC] rounded-lg"
                          >
                            {STATUS_OPTIONS.map((opt) => (
                              <option key={opt.value} value={opt.value}>
                                {opt.label}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label
                            htmlFor="lead-notes-input"
                            className="block text-xs font-bold text-[#242421] mb-1"
                          >
                            Business Problem / Follow-Up Notes
                          </label>
                          <textarea
                            id="lead-notes-input"
                            rows={4}
                            value={editNotes}
                            onChange={(e) => setEditNotes(e.target.value)}
                            className="w-full px-3 py-2 text-xs bg-[#F8F5EF] border border-[#DCD6CC] rounded-lg"
                          />
                        </div>
                        <div className="flex items-center justify-between gap-3">
                          <button
                            type="submit"
                            disabled={savingLead}
                            className="px-4 py-2 text-xs font-bold text-[#F8F5EF] bg-[#B96850] hover:bg-[#A3553E] rounded-lg cursor-pointer"
                          >
                            {savingLead ? 'Saving…' : 'Save Lead Update'}
                          </button>
                          {saveMessage && (
                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#3B4732]">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              {saveMessage}
                            </span>
                          )}
                        </div>
                      </form>

                      {selectedLead.conversationId && (
                        <div className="pt-4 border-t border-[#DCD6CC] space-y-2.5">
                          <h3 className="text-xs font-bold uppercase tracking-wider text-[#3B4732]">
                            Linked Conversation Transcript
                          </h3>
                          {loadingTranscript ? (
                            <p className="text-xs text-[#3B4732] font-semibold">Loading…</p>
                          ) : transcript.length === 0 ? (
                            <p className="text-xs text-[#3B4732] font-semibold">No messages attached.</p>
                          ) : (
                            <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                              {transcript.map((msg) => (
                                <div
                                  key={msg.id}
                                  className={`p-3 rounded-lg text-xs leading-relaxed ${
                                    msg.role === 'user'
                                      ? 'bg-[#242421] text-[#F8F5EF]'
                                      : 'bg-[#F8F5EF] border border-[#DCD6CC]'
                                  }`}
                                >
                                  <p className="font-bold text-[11px] opacity-75 mb-1">
                                    {msg.role === 'user' ? 'Customer' : 'Mara'}
                                  </p>
                                  <p className="whitespace-pre-wrap">{msg.content}</p>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </>
                  ) : (
                    <p className="text-xs text-[#3B4732] py-8 text-center font-semibold">
                      Select an enquiry to view details and follow-up notes.
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ------------------- MARA CONVERSATIONS -------------------- */}
          {activeTab === 'conversations' && (
            <div className="space-y-5">
              <div className="rounded-xl bg-[#FFFFFF] border border-[#DCD6CC] p-4 flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-[#3B4732] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="search"
                    value={convSearch}
                    onChange={(e) => setConvSearch(e.target.value)}
                    placeholder="Search visitor name, title, or last message…"
                    className="w-full pl-10 pr-4 py-2 text-sm bg-[#F8F5EF] border border-[#DCD6CC] rounded-lg"
                  />
                </div>
                <select
                  value={convChannelFilter}
                  onChange={(e) => setConvChannelFilter(e.target.value)}
                  className="px-3.5 py-2 text-xs font-bold bg-[#F8F5EF] border border-[#DCD6CC] rounded-lg"
                >
                  <option value="all">All Channels</option>
                  <option value="web_chat">Web Chat</option>
                  <option value="real_estate_demo">Interactive Demo</option>
                  <option value="contact_form">Contact Form</option>
                </select>
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
                <div className="xl:col-span-5 rounded-xl bg-[#FFFFFF] border border-[#DCD6CC] divide-y divide-[#DCD6CC]/70 overflow-hidden">
                  <div className="px-5 py-3.5 bg-[#F8F5EF] text-xs font-bold text-[#3B4732]">
                    Conversations ({filteredConversations.length})
                  </div>
                  {filteredConversations.length === 0 ? (
                    <p className="p-8 text-center text-xs text-[#3B4732] font-semibold">
                      No matching conversations found.
                    </p>
                  ) : (
                    filteredConversations.map((conv) => {
                      const active = selectedConversation?.id === conv.id;
                      return (
                        <button
                          key={conv.id}
                          type="button"
                          onClick={() => {
                            setSelectedConversation(conv);
                            const linked =
                              dashboard?.leads.find((l) => l.conversationId === conv.id) ?? null;
                            setSelectedLead(linked);
                          }}
                          className={`w-full text-left px-5 py-3.5 transition-colors cursor-pointer space-y-1 ${
                            active ? 'bg-[#F8F5EF]' : 'hover:bg-[#F8F5EF]/50'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 text-xs">
                            <span className="font-bold text-[#242421] truncate">
                              {conv.visitorName || conv.title}
                            </span>
                            <span className="font-mono text-[11px] text-[#3B4732] shrink-0">
                              {conv.messageCount} msgs
                            </span>
                          </div>
                          <p className="text-[11px] text-[#3B4732]">{conv.channel}</p>
                          <p className="text-xs text-[#262622] truncate">
                            {conv.lastMessagePreview || 'Conversation started'}
                          </p>
                        </button>
                      );
                    })
                  )}
                </div>

                <div className="xl:col-span-7 rounded-xl bg-[#FFFFFF] border border-[#DCD6CC] p-6 space-y-5">
                  {selectedConversation ? (
                    <>
                      <div className="border-b border-[#DCD6CC] pb-4 flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <p className="text-xs font-bold uppercase tracking-wider text-[#B96850]">
                            Complete Transcript
                          </p>
                          <h2 className="text-xl font-extrabold text-[#242421]">
                            {selectedConversation.visitorName || selectedConversation.title}
                          </h2>
                          <p className="text-xs text-[#3B4732] font-semibold">
                            Channel: {selectedConversation.channel}
                          </p>
                        </div>
                        {selectedLead && (
                          <div className="rounded-lg bg-[#F8F5EF] border border-[#DCD6CC] px-3.5 py-2 text-xs">
                            <p className="font-bold text-[#242421]">Captured Lead: {selectedLead.name}</p>
                            <p className="text-[#3B4732]">
                              {selectedLead.email || selectedLead.phone || 'Contact saved'}
                            </p>
                          </div>
                        )}
                      </div>

                      {loadingTranscript ? (
                        <p className="text-xs text-[#3B4732] font-semibold">Loading messages…</p>
                      ) : transcript.length === 0 ? (
                        <p className="text-xs text-[#3B4732] font-semibold">
                          No messages saved for this conversation.
                        </p>
                      ) : (
                        <div className="space-y-3 max-h-[540px] overflow-y-auto pr-1">
                          {transcript.map((msg) => (
                            <div
                              key={msg.id}
                              className={`p-3.5 rounded-xl text-xs leading-relaxed ${
                                msg.role === 'user'
                                  ? 'bg-[#242421] text-[#F8F5EF]'
                                  : 'bg-[#F8F5EF] border border-[#DCD6CC] text-[#242421]'
                              }`}
                            >
                              <div className="flex items-center justify-between text-[11px] opacity-75 mb-1">
                                <span className="font-bold">
                                  {msg.role === 'user' ? 'Visitor' : 'Mara'}
                                </span>
                                <span className="font-mono tabular-nums">
                                  {new Date(msg.createdAt).toLocaleString('en-NG', {
                                    dateStyle: 'short',
                                    timeStyle: 'short',
                                  })}
                                </span>
                              </div>
                              <p className="whitespace-pre-wrap">{msg.content}</p>
                            </div>
                          ))}
                        </div>
                      )}
                    </>
                  ) : (
                    <p className="text-xs text-[#3B4732] py-12 text-center font-semibold">
                      Select a conversation on the left to read the full transcript and any captured
                      lead details.
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
