import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type {
  AdminDashboardData,
  ChatMessage,
  ConversationSummary,
  LeadCapturePayload,
  LeadRecord,
  LeadStatus,
} from '../src/types/nazrene.ts';

const ALLOWED_LEAD_STATUSES: ReadonlySet<LeadStatus> = new Set([
  'new',
  'qualified',
  'contacted',
  'proposal_sent',
  'closed',
  'archived',
]);

const LEAD_COLUMN_FALLBACKS: Record<string, string> = {
  customer_name: 'name',
  business_name: 'company',
  business_type: 'industry',
  requested_service: 'service_interest',
  business_problem: 'notes',
};

export function cleanEnvValue(raw: string | undefined): string {
  if (!raw) return '';
  let val = raw.trim();
  if (
    (val.startsWith('"') && val.endsWith('"')) ||
    (val.startsWith("'") && val.endsWith("'"))
  ) {
    val = val.slice(1, -1).trim();
  }
  return val;
}

function getSupabaseUrl(): string {
  return cleanEnvValue(process.env.SUPABASE_URL).replace(/\/+$/, '');
}

export function isSupabaseConfigured(): boolean {
  return Boolean(getSupabaseUrl() && cleanEnvValue(process.env.SUPABASE_SERVICE_ROLE_KEY));
}

export function isSupabaseAuthConfigured(): boolean {
  return Boolean(
    getSupabaseUrl() &&
      cleanEnvValue(process.env.SUPABASE_SERVICE_ROLE_KEY) &&
      cleanEnvValue(process.env.SUPABASE_ANON_KEY)
  );
}

export function getSupabaseAdminClient(): SupabaseClient | null {
  const url = getSupabaseUrl();
  const serviceKey = cleanEnvValue(process.env.SUPABASE_SERVICE_ROLE_KEY);
  if (!url || !serviceKey) {
    return null;
  }
  return createClient(url, serviceKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

export function getSupabaseAnonClient(): SupabaseClient | null {
  const url = getSupabaseUrl();
  const anonKey = cleanEnvValue(process.env.SUPABASE_ANON_KEY);
  if (!url || !anonKey) {
    return null;
  }
  return createClient(url, anonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

export async function checkSupabaseHealth(): Promise<{
  urlValid: boolean;
  isDashboardUrl: boolean;
  hasSupabaseDomain: boolean;
  anonKeyValid: boolean;
  serviceKeyValid: boolean;
  emailAuthEnabled: boolean | null;
  hasAuthUsers: boolean | null;
  diagnosticError?: string;
}> {
  const url = getSupabaseUrl();
  const anonKey = cleanEnvValue(process.env.SUPABASE_ANON_KEY);
  const serviceKey = cleanEnvValue(process.env.SUPABASE_SERVICE_ROLE_KEY);

  let urlValid = false;
  let parsedUrl: URL | null = null;
  try {
    parsedUrl = new URL(url);
    urlValid = parsedUrl.protocol === 'https:' || parsedUrl.protocol === 'http:';
  } catch {
    urlValid = false;
  }

  const isDashboardUrl = Boolean(
    parsedUrl &&
      (parsedUrl.hostname === 'supabase.com' || parsedUrl.hostname === 'app.supabase.com') &&
      parsedUrl.pathname.includes('/project')
  );
  const hasSupabaseDomain = Boolean(
    parsedUrl &&
      (parsedUrl.hostname.endsWith('.supabase.co') || parsedUrl.hostname.endsWith('.supabase.in'))
  );

  if (!urlValid || isDashboardUrl) {
    return {
      urlValid,
      isDashboardUrl,
      hasSupabaseDomain,
      anonKeyValid: false,
      serviceKeyValid: false,
      emailAuthEnabled: null,
      hasAuthUsers: null,
      diagnosticError: isDashboardUrl
        ? 'SUPABASE_URL is set to a Supabase Dashboard URL (supabase.com/dashboard/...). Replace it with your Project API URL (https://<project-ref>.supabase.co) from Project Settings → API.'
        : 'SUPABASE_URL is missing or not a valid http(s) URL.',
    };
  }

  let anonKeyValid = false;
  let emailAuthEnabled: boolean | null = null;
  let diagnosticError: string | undefined;

  const extractNetworkCode = (err: unknown): string => {
    if (!(err instanceof Error)) return 'Unknown network error';
    const cause = (err as Error & { cause?: { code?: string; message?: string } }).cause;
    if (cause?.code) return `${err.message} (${cause.code})`;
    if (cause?.message) return `${err.message} (${cause.message})`;
    return err.message;
  };

  if (anonKey) {
    try {
      const res = await fetch(`${url}/auth/v1/settings`, {
        headers: { apikey: anonKey, Authorization: `Bearer ${anonKey}` },
        signal: AbortSignal.timeout(5_000),
      });
      if (res.ok) {
        anonKeyValid = true;
        const json = (await res.json().catch(() => ({}))) as {
          external?: { email?: boolean };
        };
        if (typeof json.external?.email === 'boolean') {
          emailAuthEnabled = json.external.email;
        }
      } else {
        const errBody = await res.text().catch(() => '');
        diagnosticError = `Anon key check returned HTTP ${res.status}${errBody ? `: ${errBody.slice(0, 120)}` : ''}`;
      }
    } catch (err) {
      diagnosticError = extractNetworkCode(err);
    }
  }

  let serviceKeyValid = false;
  let hasAuthUsers: boolean | null = null;
  if (serviceKey) {
    try {
      const res = await fetch(`${url}/auth/v1/admin/users?page=1&per_page=1`, {
        headers: { apikey: serviceKey, Authorization: `Bearer ${serviceKey}` },
        signal: AbortSignal.timeout(5_000),
      });
      if (res.ok) {
        serviceKeyValid = true;
        const json = (await res.json().catch(() => ({}))) as { users?: unknown[] };
        if (Array.isArray(json.users)) {
          hasAuthUsers = json.users.length > 0;
        }
      } else if (!diagnosticError) {
        const errBody = await res.text().catch(() => '');
        diagnosticError = `Service key check returned HTTP ${res.status}${errBody ? `: ${errBody.slice(0, 120)}` : ''}`;
      }
    } catch (err) {
      if (!diagnosticError) {
        diagnosticError = extractNetworkCode(err);
      }
    }
  }

  let finalDiagnostic = diagnosticError;
  if (!anonKeyValid && !hasSupabaseDomain) {
    finalDiagnostic =
      'SUPABASE_URL does not use a *.supabase.co Project API URL. Set SUPABASE_URL to your Project URL (https://<project-ref>.supabase.co) from Supabase → Project Settings → API.';
  }

  return {
    urlValid,
    isDashboardUrl,
    hasSupabaseDomain,
    anonKeyValid,
    serviceKeyValid,
    emailAuthEnabled,
    hasAuthUsers,
    diagnosticError: finalDiagnostic,
  };
}

function asString(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value : fallback;
}

function asBoolean(value: unknown, fallback = false): boolean {
  return typeof value === 'boolean' ? value : fallback;
}

function normalizeStatus(value: unknown): LeadStatus {
  if (typeof value === 'string') {
    const lower = value.toLowerCase().trim() as LeadStatus;
    if (ALLOWED_LEAD_STATUSES.has(lower)) {
      return lower;
    }
  }
  return 'new';
}

function mapLeadRow(row: Record<string, unknown>): LeadRecord {
  const notes =
    asString(row.business_problem) ||
    asString(row.notes) ||
    asString(row.summary) ||
    asString(row.message);
  const source = asString(row.source, 'mara_chat');
  const isDemo =
    asBoolean(row.is_demo) ||
    source.toLowerCase().includes('demo') ||
    notes.toLowerCase().includes('[demo]');

  return {
    id: asString(row.id),
    conversationId: typeof row.conversation_id === 'string' ? row.conversation_id : null,
    name:
      asString(row.customer_name) ||
      asString(row.name) ||
      asString(row.full_name) ||
      'Unnamed Enquiry',
    email: asString(row.email),
    phone: asString(row.phone) || asString(row.whatsapp),
    company:
      asString(row.business_name) ||
      asString(row.company) ||
      asString(row.company_name) ||
      '',
    industry: asString(row.business_type) || asString(row.industry) || '',
    serviceInterest:
      asString(row.requested_service) ||
      asString(row.service_interest) ||
      asString(row.service) ||
      'General Automation Enquiry',
    notes,
    status: normalizeStatus(row.status),
    source,
    isDemo,
    createdAt: asString(row.created_at, new Date().toISOString()),
    updatedAt: asString(row.updated_at, asString(row.created_at, new Date().toISOString())),
  };
}

function adaptPayloadForMissingColumn(
  currentPayload: Record<string, unknown>,
  missingCol: string,
  triedFallbacks: Set<string>
): boolean {
  if (!(missingCol in currentPayload)) {
    return false;
  }

  const fallbackCol = LEAD_COLUMN_FALLBACKS[missingCol];
  if (fallbackCol && !triedFallbacks.has(fallbackCol) && !(fallbackCol in currentPayload)) {
    triedFallbacks.add(fallbackCol);
    currentPayload[fallbackCol] = currentPayload[missingCol];
  }
  delete currentPayload[missingCol];
  return true;
}

/**
 * Safely inserts into an existing Supabase table while adapting column aliases or
 * stripping unknown optional columns and satisfying NOT NULL defaults without altering schema.
 */
async function resilientInsert(
  client: SupabaseClient,
  table: string,
  payload: Record<string, unknown>
): Promise<{ data: Record<string, unknown> | null; error: string | null }> {
  const currentPayload = { ...payload };
  const triedFallbacks = new Set<string>();
  const maxAttempts = Object.keys(payload).length + 6;

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const { data, error } = await client
      .from(table)
      .insert(currentPayload)
      .select()
      .single();

    if (!error) {
      return { data: (data as Record<string, unknown>) ?? null, error: null };
    }

    // Handle missing column errors (PostgREST PGRST204 / Postgres 42703)
    const missingColMatch =
      error.message?.match(/Could not find the '([^']+)' column/) ||
      error.message?.match(/column "([^"]+)" of relation "[^"]+" does not exist/);

    if (
      missingColMatch &&
      missingColMatch[1] &&
      adaptPayloadForMissingColumn(currentPayload, missingColMatch[1], triedFallbacks)
    ) {
      continue;
    }

    // Handle NOT NULL constraint if an optional nullable field was passed as null
    const notNullMatch = error.message?.match(
      /null value in column "([^"]+)"(?: of relation "[^"]+")? violates not-null constraint/
    );
    if (notNullMatch && notNullMatch[1] && currentPayload[notNullMatch[1]] === null) {
      currentPayload[notNullMatch[1]] = '';
      continue;
    }

    return { data: null, error: `${error.message}${error.code ? ` (${error.code})` : ''}` };
  }

  return { data: null, error: `Failed to insert into ${table}: exceeded column adaptation attempts.` };
}

async function resilientUpdate(
  client: SupabaseClient,
  table: string,
  id: string,
  payload: Record<string, unknown>
): Promise<{ data: Record<string, unknown> | null; error: string | null }> {
  const currentPayload = { ...payload };
  const triedFallbacks = new Set<string>();
  const maxAttempts = Object.keys(payload).length + 6;

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    if (Object.keys(currentPayload).length === 0) {
      return { data: null, error: 'No matching columns found to update.' };
    }

    const { data, error } = await client
      .from(table)
      .update(currentPayload)
      .eq('id', id)
      .select()
      .single();

    if (!error) {
      return { data: (data as Record<string, unknown>) ?? null, error: null };
    }

    const missingColMatch =
      error.message?.match(/Could not find the '([^']+)' column/) ||
      error.message?.match(/column "([^"]+)" of relation "[^"]+" does not exist/);

    if (
      missingColMatch &&
      missingColMatch[1] &&
      adaptPayloadForMissingColumn(currentPayload, missingColMatch[1], triedFallbacks)
    ) {
      continue;
    }

    const notNullMatch = error.message?.match(
      /null value in column "([^"]+)"(?: of relation "[^"]+")? violates not-null constraint/
    );
    if (notNullMatch && notNullMatch[1] && currentPayload[notNullMatch[1]] === null) {
      currentPayload[notNullMatch[1]] = '';
      continue;
    }

    return { data: null, error: `${error.message}${error.code ? ` (${error.code})` : ''}` };
  }

  return { data: null, error: `Failed to update ${table}: exceeded column adaptation attempts.` };
}

export async function createOrEnsureConversation(params: {
  conversationId?: string;
  title?: string;
  channel?: string;
  visitorName?: string;
  isDemo?: boolean;
}): Promise<{ id: string | null; persisted: boolean; error?: string }> {
  const client = getSupabaseAdminClient();
  if (!client) {
    return { id: params.conversationId ?? null, persisted: false };
  }

  if (params.conversationId) {
    const { data, error } = await client
      .from('conversations')
      .select('id')
      .eq('id', params.conversationId)
      .maybeSingle();

    if (!error && data?.id) {
      return { id: String(data.id), persisted: true };
    }
  }

  const insertPayload: Record<string, unknown> = {
    title: params.title || (params.isDemo ? 'Real Estate Automation Demo' : 'Mara AI Consultation'),
    channel: params.channel || (params.isDemo ? 'real_estate_demo' : 'web_chat'),
    visitor_name: params.visitorName || 'Website Visitor',
    status: 'active',
  };

  const { data, error } = await resilientInsert(client, 'conversations', insertPayload);
  if (error || !data?.id) {
    return {
      id: params.conversationId ?? null,
      persisted: false,
      error: error ?? 'Could not create conversation',
    };
  }

  return { id: String(data.id), persisted: true };
}

export async function saveMessageToSupabase(params: {
  conversationId: string;
  role: 'user' | 'assistant';
  content: string;
}): Promise<{ persisted: boolean; error?: string }> {
  const client = getSupabaseAdminClient();
  if (!client) {
    return { persisted: false };
  }

  const { error } = await resilientInsert(client, 'messages', {
    conversation_id: params.conversationId,
    role: params.role,
    content: params.content,
  });

  if (error) {
    return { persisted: false, error };
  }

  await resilientUpdate(client, 'conversations', params.conversationId, {
    updated_at: new Date().toISOString(),
  });

  return { persisted: true };
}

export async function fetchConversationMessages(conversationId: string): Promise<ChatMessage[]> {
  const client = getSupabaseAdminClient();
  if (!client) {
    return [];
  }

  const { data, error } = await client
    .from('messages')
    .select('id, conversation_id, role, content, created_at')
    .eq('conversation_id', conversationId)
    .order('created_at', { ascending: true })
    .limit(100);

  if (error || !data) {
    return [];
  }

  return data.map((row) => ({
    id: String(row.id),
    conversationId: String(row.conversation_id),
    role: row.role === 'assistant' ? 'assistant' : 'user',
    content: String(row.content ?? ''),
    createdAt: String(row.created_at ?? new Date().toISOString()),
  }));
}

export async function upsertLeadInSupabase(params: {
  conversationId?: string | null;
  payload: LeadCapturePayload;
  source: string;
  isDemo: boolean;
}): Promise<{
  lead: LeadRecord | null;
  persisted: boolean;
  action?: 'created' | 'updated' | 'unchanged';
  error?: string;
}> {
  const client = getSupabaseAdminClient();
  if (!client) {
    return {
      lead: null,
      persisted: false,
      error: 'Supabase is not configured on the server (missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY).',
    };
  }

  const { payload } = params;
  const customerName = (payload.customerName ?? payload.name ?? '').trim();
  const email = (payload.email ?? '').trim();
  const phone = (payload.phone ?? '').trim();
  const businessName = (payload.businessName ?? payload.company ?? '').trim();
  const businessType = (payload.businessType ?? payload.industry ?? '').trim();
  const requestedService = (payload.requestedService ?? payload.serviceInterest ?? '').trim();
  const rawProblem = (payload.businessProblem ?? payload.notes ?? '').trim();

  const cleanProblem = [
    rawProblem,
    payload.budgetRange ? `Budget: ${payload.budgetRange.trim()}` : '',
    params.isDemo && !rawProblem.includes('[Demonstration Lead]') ? '[Demonstration Lead]' : '',
  ]
    .filter(Boolean)
    .join(' · ');

  // Prevent duplicate leads per conversation: check for an existing lead linked to conversation_id
  if (params.conversationId) {
    const { data: existingRows, error: lookupError } = await client
      .from('leads')
      .select('*')
      .eq('conversation_id', params.conversationId)
      .order('created_at', { ascending: false })
      .limit(1);

    if (lookupError) {
      return {
        lead: null,
        persisted: false,
        error: `Failed to query public.leads by conversation_id: ${lookupError.message}`,
      };
    }

    const existing = existingRows?.[0] as Record<string, unknown> | undefined;
    if (existing?.id) {
      const existingMapped = mapLeadRow(existing);
      const existingStatus = existingMapped.status;
      const incomingStatus = payload.status ? normalizeStatus(payload.status) : existingStatus;
      const nextStatus =
        existingStatus === 'new' && incomingStatus === 'qualified'
          ? 'qualified'
          : existingStatus;

      const updateFields: Record<string, unknown> = {};
      if (nextStatus !== existingStatus) {
        updateFields.status = nextStatus;
      }
      if (customerName && customerName !== existingMapped.name) {
        updateFields.customer_name = customerName;
      }
      if (email && email !== existingMapped.email) {
        updateFields.email = email;
      }
      if (phone && phone !== existingMapped.phone) {
        updateFields.phone = phone;
      }
      if (businessName && businessName !== existingMapped.company) {
        updateFields.business_name = businessName;
      }
      if (businessType && businessType !== existingMapped.industry) {
        updateFields.business_type = businessType;
      }
      if (
        requestedService &&
        requestedService !== existingMapped.serviceInterest
      ) {
        updateFields.requested_service = requestedService;
      }
      if (cleanProblem && cleanProblem !== existingMapped.notes) {
        updateFields.business_problem = cleanProblem;
      }

      if (Object.keys(updateFields).length === 0) {
        return {
          lead: existingMapped,
          persisted: true,
          action: 'unchanged',
        };
      }

      updateFields.updated_at = new Date().toISOString();

      const { data: updated, error } = await resilientUpdate(
        client,
        'leads',
        String(existing.id),
        updateFields
      );
      if (error || !updated) {
        return {
          lead: null,
          persisted: false,
          error: error || 'Failed to update existing lead in public.leads.',
        };
      }

      if (customerName) {
        await resilientUpdate(client, 'conversations', params.conversationId, {
          visitor_name: customerName,
          updated_at: new Date().toISOString(),
        });
      }

      return {
        lead: mapLeadRow(updated),
        persisted: true,
        action: 'updated',
      };
    }
  }

  const insertFields: Record<string, unknown> = {
    conversation_id: params.conversationId ?? null,
    customer_name: customerName || null,
    email: email || null,
    phone: phone || null,
    business_name: businessName || null,
    business_type: businessType || null,
    requested_service: requestedService || 'General Automation Enquiry',
    business_problem: cleanProblem || null,
    status: normalizeStatus(payload.status || 'new'),
    source: params.source,
    is_demo: params.isDemo,
  };

  const { data: inserted, error } = await resilientInsert(client, 'leads', insertFields);
  if (error || !inserted) {
    return {
      lead: null,
      persisted: false,
      error: error || 'Failed to insert lead into public.leads.',
    };
  }

  if (params.conversationId && customerName) {
    await resilientUpdate(client, 'conversations', params.conversationId, {
      visitor_name: customerName,
      updated_at: new Date().toISOString(),
    });
  }

  return {
    lead: mapLeadRow(inserted),
    persisted: true,
    action: 'created',
  };
}

export async function fetchAdminDashboardData(filters: {
  search?: string;
  status?: string;
  source?: string;
}): Promise<{ data: AdminDashboardData | null; error?: string }> {
  const client = getSupabaseAdminClient();
  if (!client) {
    return {
      data: null,
      error:
        'Supabase is not configured. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY on the server.',
    };
  }

  const [
    { data: rawLeads, error: leadsError },
    { data: rawConversations, error: convError },
    { data: rawMessages },
  ] = await Promise.all([
    client.from('leads').select('*').order('created_at', { ascending: false }).limit(200),
    client.from('conversations').select('*').order('created_at', { ascending: false }).limit(50),
    client
      .from('messages')
      .select('id, conversation_id, role, content, created_at')
      .order('created_at', { ascending: false })
      .limit(300),
  ]);

  if (leadsError) {
    return { data: null, error: `Failed to read leads table: ${leadsError.message}` };
  }
  if (convError) {
    return { data: null, error: `Failed to read conversations table: ${convError.message}` };
  }

  const allLeads = (rawLeads ?? []).map((row) => mapLeadRow(row as Record<string, unknown>));

  const searchLower = filters.search?.trim().toLowerCase() || '';
  const statusFilter = filters.status?.trim().toLowerCase() || 'all';
  const sourceFilter = filters.source?.trim().toLowerCase() || 'all';

  const filteredLeads = allLeads.filter((lead) => {
    if (statusFilter !== 'all' && lead.status !== statusFilter) {
      return false;
    }
    if (sourceFilter === 'demo' && !lead.isDemo) {
      return false;
    }
    if (sourceFilter === 'production' && lead.isDemo) {
      return false;
    }
    if (searchLower) {
      const haystack = [
        lead.name,
        lead.email,
        lead.phone,
        lead.company,
        lead.industry,
        lead.serviceInterest,
        lead.notes,
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(searchLower)) {
        return false;
      }
    }
    return true;
  });

  const messagesByConv = new Map<string, Array<Record<string, unknown>>>();
  for (const msg of rawMessages ?? []) {
    const convId = String((msg as Record<string, unknown>).conversation_id ?? '');
    if (!convId) continue;
    const list = messagesByConv.get(convId) ?? [];
    list.push(msg as Record<string, unknown>);
    messagesByConv.set(convId, list);
  }

  const conversations: ConversationSummary[] = (rawConversations ?? []).map((raw) => {
    const row = raw as Record<string, unknown>;
    const convId = asString(row.id);
    const msgs = messagesByConv.get(convId) ?? [];
    const latest = msgs[0];
    return {
      id: convId,
      title: asString(row.title, 'Mara Conversation'),
      channel: asString(row.channel, 'web_chat'),
      visitorName: asString(row.visitor_name, 'Website Visitor'),
      status: asString(row.status, 'active'),
      messageCount: msgs.length,
      lastMessagePreview: latest ? asString(latest.content).slice(0, 120) : 'No messages recorded',
      createdAt: asString(row.created_at, new Date().toISOString()),
      updatedAt: asString(row.updated_at, asString(row.created_at, new Date().toISOString())),
    };
  });

  return {
    data: {
      metrics: {
        totalEnquiries: allLeads.length,
        newLeads: allLeads.filter((l) => l.status === 'new').length,
        qualifiedLeads: allLeads.filter((l) => l.status === 'qualified').length,
        recentConversationsCount: conversations.length,
      },
      leads: filteredLeads,
      conversations,
    },
  };
}

export async function updateLeadStatusInSupabase(
  leadId: string,
  status: LeadStatus,
  notes?: string
): Promise<{ lead: LeadRecord | null; error?: string }> {
  const client = getSupabaseAdminClient();
  if (!client) {
    return { lead: null, error: 'Supabase is not configured.' };
  }

  if (!ALLOWED_LEAD_STATUSES.has(status)) {
    return { lead: null, error: 'Invalid lead status.' };
  }

  const updateFields: Record<string, unknown> = {
    status,
    updated_at: new Date().toISOString(),
  };
  if (typeof notes === 'string') {
    updateFields.business_problem = notes.trim();
  }

  const { data, error } = await resilientUpdate(client, 'leads', leadId, updateFields);
  if (error || !data) {
    return { lead: null, error: error || 'Lead not found.' };
  }

  return { lead: mapLeadRow(data) };
}
