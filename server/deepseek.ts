import type { LeadCapturePayload } from '../src/types/nazrene.ts';
import { buildMaraSystemPrompt } from './knowledgeBase.ts';

export interface DeepSeekResult {
  reply: string;
  leadCapture: LeadCapturePayload | null;
  model: string;
}

const EMAIL_FIND_REGEX = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/;
const EMAIL_VALID_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_FIND_REGEX = /(?:\+?\d[\d\s\-()]{6,}\d)/;

export function isDeepSeekConfigured(): boolean {
  return Boolean(process.env.DEEPSEEK_API_KEY?.trim());
}

export function getDeepSeekModel(): string {
  return process.env.DEEPSEEK_MODEL?.trim() || 'deepseek-chat';
}

function cleanField(value: unknown, maxLen = 300): string {
  if (typeof value !== 'string') return '';
  return value.replace(/[\u0000-\u001F]/g, ' ').trim().slice(0, maxLen);
}

function normalizePhone(raw: string): string {
  const trimmed = raw.trim();
  const digits = trimmed.replace(/\D/g, '');
  if (digits.length < 7 || digits.length > 16) return '';
  return trimmed.slice(0, 40);
}

function normalizeLeadObject(parsed: Record<string, unknown>): LeadCapturePayload {
  const customerName = cleanField(parsed.customer_name ?? parsed.customerName ?? parsed.name ?? parsed.full_name, 120);
  const rawEmail = cleanField(parsed.email, 160);
  const email = EMAIL_VALID_REGEX.test(rawEmail) ? rawEmail : '';
  const phone = normalizePhone(cleanField(parsed.phone ?? parsed.whatsapp, 40));
  const businessName = cleanField(parsed.business_name ?? parsed.businessName ?? parsed.company ?? parsed.company_name, 140);
  const businessType = cleanField(parsed.business_type ?? parsed.businessType ?? parsed.industry, 100);
  const requestedService = cleanField(
    parsed.requested_service ?? parsed.requestedService ?? parsed.serviceInterest ?? parsed.service_interest,
    160
  );
  const businessProblem = cleanField(
    parsed.business_problem ?? parsed.businessProblem ?? parsed.notes ?? parsed.problem,
    1000
  );
  const status = parsed.status === 'qualified' || parsed.status === 'new' ? parsed.status : undefined;

  return {
    customerName: customerName || undefined,
    name: customerName || undefined,
    email: email || undefined,
    phone: phone || undefined,
    businessName: businessName || undefined,
    company: businessName || undefined,
    businessType: businessType || undefined,
    industry: businessType || undefined,
    requestedService: requestedService || undefined,
    serviceInterest: requestedService || undefined,
    businessProblem: businessProblem || undefined,
    notes: businessProblem || undefined,
    status,
  };
}

function extractLeadCapture(rawContent: string): {
  visibleReply: string;
  leadCapture: LeadCapturePayload | null;
} {
  const regex = /<lead_capture>([\s\S]*?)<\/lead_capture>/i;
  const match = rawContent.match(regex);
  if (!match) {
    return { visibleReply: rawContent.trim(), leadCapture: null };
  }

  const visibleReply = rawContent.replace(regex, '').trim();
  try {
    const cleanedJson = match[1].replace(/^```(?:json)?/i, '').replace(/```$/i, '').trim();
    const parsed = JSON.parse(cleanedJson) as Record<string, unknown>;
    return { visibleReply, leadCapture: normalizeLeadObject(parsed) };
  } catch {
    return { visibleReply, leadCapture: null };
  }
}

export function hasLeadCaptureSignal(
  history: Array<{ role: 'user' | 'assistant'; content: string }>,
  inlineCapture: LeadCapturePayload | null
): boolean {
  if (inlineCapture) {
    return true;
  }

  const userText = history
    .filter((m) => m.role === 'user')
    .map((m) => m.content)
    .join('\n');

  if (EMAIL_FIND_REGEX.test(userText) || PHONE_FIND_REGEX.test(userText)) {
    return true;
  }

  return /\b(my name is|i'?m |company is|business is|we are |we run |interested in)\b/i.test(
    userText
  );
}

export function isValidLeadForPersistence(lead: LeadCapturePayload | null): lead is LeadCapturePayload {
  if (!lead) return false;
  const hasContact = Boolean(lead.email || lead.phone);
  const hasName = Boolean(lead.customerName || lead.name);
  const hasBusinessContext = Boolean(
    lead.businessName || lead.requestedService || lead.businessProblem
  );

  // Persist when we have at least a valid contact method (email or phone)
  // OR an identified customer name alongside business context
  return hasContact || (hasName && hasBusinessContext);
}

function mergeLeads(
  primary: LeadCapturePayload | null,
  secondary: LeadCapturePayload | null,
  fallbackUserText: string
): LeadCapturePayload | null {
  if (!primary && !secondary) {
    const emailMatch = fallbackUserText.match(EMAIL_FIND_REGEX)?.[0];
    const phoneMatch = normalizePhone(fallbackUserText.match(PHONE_FIND_REGEX)?.[0] ?? '');
    if (!emailMatch && !phoneMatch) return null;
    return {
      email: emailMatch,
      phone: phoneMatch || undefined,
      status: 'new',
    };
  }

  const merged: LeadCapturePayload = {
    customerName: primary?.customerName || secondary?.customerName || primary?.name || secondary?.name,
    name: primary?.customerName || secondary?.customerName || primary?.name || secondary?.name,
    email: primary?.email || secondary?.email,
    phone: primary?.phone || secondary?.phone,
    businessName:
      primary?.businessName || secondary?.businessName || primary?.company || secondary?.company,
    company:
      primary?.businessName || secondary?.businessName || primary?.company || secondary?.company,
    businessType:
      primary?.businessType || secondary?.businessType || primary?.industry || secondary?.industry,
    industry:
      primary?.businessType || secondary?.businessType || primary?.industry || secondary?.industry,
    requestedService:
      primary?.requestedService ||
      secondary?.requestedService ||
      primary?.serviceInterest ||
      secondary?.serviceInterest,
    serviceInterest:
      primary?.requestedService ||
      secondary?.requestedService ||
      primary?.serviceInterest ||
      secondary?.serviceInterest,
    businessProblem:
      primary?.businessProblem || secondary?.businessProblem || primary?.notes || secondary?.notes,
    notes:
      primary?.businessProblem || secondary?.businessProblem || primary?.notes || secondary?.notes,
    status: primary?.status || secondary?.status,
  };

  // Deterministic regex safety net for email and phone
  if (!merged.email) {
    const emailMatch = fallbackUserText.match(EMAIL_FIND_REGEX)?.[0];
    if (emailMatch && EMAIL_VALID_REGEX.test(emailMatch)) {
      merged.email = emailMatch;
    }
  }
  if (!merged.phone) {
    const phoneMatch = normalizePhone(fallbackUserText.match(PHONE_FIND_REGEX)?.[0] ?? '');
    if (phoneMatch) {
      merged.phone = phoneMatch;
    }
  }

  if (!merged.status) {
    merged.status =
      (merged.email || merged.phone) &&
      (merged.requestedService || merged.businessProblem || merged.businessName)
        ? 'qualified'
        : 'new';
  }

  return merged;
}

export async function extractStructuredLeadFromConversation(params: {
  history: Array<{ role: 'user' | 'assistant'; content: string }>;
  mode: 'standard' | 'real_estate_demo';
  inlineCapture: LeadCapturePayload | null;
}): Promise<LeadCapturePayload | null> {
  const userText = params.history
    .filter((m) => m.role === 'user')
    .map((m) => m.content)
    .join('\n');

  if (!hasLeadCaptureSignal(params.history, params.inlineCapture)) {
    return null;
  }

  const apiKey = process.env.DEEPSEEK_API_KEY?.trim();
  if (!apiKey) {
    const fallback = mergeLeads(params.inlineCapture, null, userText);
    return isValidLeadForPersistence(fallback) ? fallback : null;
  }

  const baseUrl = (process.env.DEEPSEEK_BASE_URL?.trim() || 'https://api.deepseek.com').replace(
    /\/+$/,
    ''
  );
  const model = getDeepSeekModel();

  const transcript = params.history
    .slice(-16)
    .map((m) => `${m.role === 'user' ? 'Customer' : 'Mara'}: ${m.content}`)
    .join('\n');

  const extractionPrompt = `Extract customer lead details from this conversation into a single JSON object.
Only include facts explicitly stated by the Customer (or clearly confirmed in the conversation). Never invent or guess missing values; use "" for missing strings.
Services offered by Nazrene AI:
- Lead Management & Sales System
- WhatsApp AI Assistant
- AI Voice Assistant
- Business Process & Order Automation
${
  params.mode === 'real_estate_demo'
    ? 'If this is the Crestline Lagos Properties real-estate demo, requested_service should reflect "Lead Management & Sales System (Real Estate Demo)" or the specific property interest, and business_type should be "Real Estate" unless the customer stated a different business type.'
    : ''
}

Return ONLY valid JSON with these exact keys:
{
  "customer_name": "",
  "email": "",
  "phone": "",
  "business_name": "",
  "business_type": "",
  "requested_service": "",
  "business_problem": "",
  "status": "new" or "qualified"
}`;

  try {
    const response = await fetch(`${baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: 'system', content: extractionPrompt },
          { role: 'user', content: transcript },
        ],
        response_format: { type: 'json_object' },
        temperature: 0,
        max_tokens: 320,
      }),
      signal: AbortSignal.timeout(12_000),
    });

    if (response.ok) {
      const json = (await response.json()) as {
        choices?: Array<{ message?: { content?: string } }>;
      };
      const raw = json.choices?.[0]?.message?.content?.trim();
      if (raw) {
        const parsed = JSON.parse(raw) as Record<string, unknown>;
        const aiExtracted = normalizeLeadObject(parsed);
        const merged = mergeLeads(aiExtracted, params.inlineCapture, userText);
        return isValidLeadForPersistence(merged) ? merged : null;
      }
    }
  } catch {
    // Fall back to inline capture + deterministic regex extraction
  }

  const fallback = mergeLeads(params.inlineCapture, null, userText);
  return isValidLeadForPersistence(fallback) ? fallback : null;
}

export async function callDeepSeekMara(params: {
  history: Array<{ role: 'user' | 'assistant'; content: string }>;
  mode: 'standard' | 'real_estate_demo';
}): Promise<DeepSeekResult> {
  const apiKey = process.env.DEEPSEEK_API_KEY?.trim();
  if (!apiKey) {
    const err = new Error(
      'DeepSeek API is not configured. Set DEEPSEEK_API_KEY on the server to enable live Mara AI responses.'
    );
    (err as Error & { code?: string; status?: number }).code = 'DEEPSEEK_NOT_CONFIGURED';
    (err as Error & { code?: string; status?: number }).status = 503;
    throw err;
  }

  const baseUrl = (process.env.DEEPSEEK_BASE_URL?.trim() || 'https://api.deepseek.com').replace(
    /\/+$/,
    ''
  );
  const model = getDeepSeekModel();
  const systemPrompt = buildMaraSystemPrompt(params.mode);

  const messages = [
    { role: 'system', content: systemPrompt },
    ...params.history.slice(-16).map((m) => ({
      role: m.role,
      content: m.content,
    })),
  ];

  const response = await fetch(`${baseUrl}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages,
      temperature: 0.4,
      max_tokens: 700,
    }),
    signal: AbortSignal.timeout(25_000),
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => '');
    const status = response.status === 401 ? 502 : response.status >= 500 ? 502 : response.status;
    const message =
      response.status === 401
        ? 'DeepSeek API authentication failed. Verify DEEPSEEK_API_KEY on the server.'
        : response.status === 429
          ? 'DeepSeek API rate limit reached. Please wait a moment and try again.'
          : `DeepSeek API returned status ${response.status}.`;
    const err = new Error(errText ? `${message}` : message);
    (err as Error & { code?: string; status?: number }).code = 'DEEPSEEK_UPSTREAM_ERROR';
    (err as Error & { code?: string; status?: number }).status = status;
    throw err;
  }

  const json = (await response.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const rawContent = json.choices?.[0]?.message?.content?.trim();

  if (!rawContent) {
    const err = new Error('DeepSeek API returned an empty completion.');
    (err as Error & { code?: string; status?: number }).code = 'DEEPSEEK_EMPTY_RESPONSE';
    (err as Error & { code?: string; status?: number }).status = 502;
    throw err;
  }

  const { visibleReply, leadCapture } = extractLeadCapture(rawContent);
  return {
    reply: visibleReply,
    leadCapture,
    model,
  };
}
