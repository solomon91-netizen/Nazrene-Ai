import express, { type Express, type NextFunction, type Request, type Response } from 'express';
import type { LeadStatus, MediaCategory } from '../src/types/nazrene.ts';
import {
  authorizeAdminUser,
  createConversationToken,
  requireAdminAuth,
  verifyConversationToken,
  type AuthenticatedAdminRequest,
} from './auth.ts';
import {
  deleteMediaAsset,
  discardCmsDraft,
  getAdminActivity,
  getAdminCmsState,
  getPublicSiteContent,
  listMediaAssets,
  logAdminActivity,
  publishCmsContent,
  registerExternalMediaAsset,
  saveCmsDraft,
  uploadMediaAsset,
} from './cms.ts';
import {
  callDeepSeekMara,
  extractStructuredLeadFromConversation,
  getDeepSeekModel,
  isDeepSeekConfigured,
} from './deepseek.ts';
import { createRateLimiter } from './rateLimit.ts';
import {
  checkSupabaseHealth,
  createOrEnsureConversation,
  fetchAdminDashboardData,
  fetchConversationMessages,
  getSupabaseAdminClient,
  getSupabaseAnonClient,
  isSupabaseAuthConfigured,
  isSupabaseConfigured,
  saveMessageToSupabase,
  updateLeadStatusInSupabase,
  upsertLeadInSupabase,
} from './supabase.ts';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ALLOWED_STATUSES: ReadonlySet<LeadStatus> = new Set([
  'new',
  'qualified',
  'contacted',
  'proposal_sent',
  'closed',
  'archived',
]);

function sanitizeText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim().slice(0, maxLen);
}

function safeBody(body: unknown): Record<string, unknown> {
  return body && typeof body === 'object' ? (body as Record<string, unknown>) : {};
}

function wrapAsync(
  fn: (req: Request, res: Response, next: NextFunction) => Promise<void>
) {
  return (req: Request, res: Response, next: NextFunction): void => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

export function createApiApp(): Express {
  const app = express();
  app.set('trust proxy', 1);
  // Allow larger payloads strictly on authenticated CMS & image upload endpoints
  app.use('/api/admin/media/upload', express.json({ limit: '4mb' }));
  app.use('/api/admin/cms', express.json({ limit: '256kb' }));
  app.use(express.json({ limit: '64kb' }));

  const chatLimiter = createRateLimiter({
    windowMs: 60_000,
    maxRequests: 20,
    keyPrefix: 'chat',
  });
  const leadLimiter = createRateLimiter({
    windowMs: 10 * 60_000,
    maxRequests: 12,
    keyPrefix: 'leads',
  });
  const loginLimiter = createRateLimiter({
    windowMs: 15 * 60_000,
    maxRequests: 10,
    keyPrefix: 'login',
  });

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      integrations: {
        deepseekConfigured: isDeepSeekConfigured(),
        supabaseConfigured: isSupabaseConfigured(),
        model: getDeepSeekModel(),
      },
    });
  });

  // Public published-only CMS content endpoint (never exposes drafts or admin metadata)
  app.get('/api/content', wrapAsync(async (_req, res) => {
    const result = await getPublicSiteContent();
    res.json({
      content: result.content,
      source: result.source,
      publishedAt: result.publishedAt,
    });
  }));

  app.get('/api/conversations/:id', wrapAsync(async (req, res) => {
    const conversationId = sanitizeText(req.params.id, 64);
    const token = sanitizeText(req.headers['x-conversation-token'] ?? req.query.token, 128);

    if (!UUID_REGEX.test(conversationId)) {
      res.status(400).json({ error: 'Invalid conversation ID.' });
      return;
    }
    if (!verifyConversationToken(conversationId, token)) {
      res.status(403).json({ error: 'Invalid conversation access token.' });
      return;
    }
    if (!isSupabaseConfigured()) {
      res.json({ messages: [], persisted: false });
      return;
    }

    const messages = await fetchConversationMessages(conversationId);
    res.json({ messages, persisted: true });
  }));

  app.post('/api/chat', chatLimiter, wrapAsync(async (req, res) => {
    try {
      const body = safeBody(req.body);
      const userMessage = sanitizeText(body.message, 2000);
      const mode = body.mode === 'real_estate_demo' ? 'real_estate_demo' : 'standard';
      const incomingConvId = sanitizeText(body.conversationId, 64);
      const incomingConvToken = sanitizeText(body.conversationToken, 128);

      if (!userMessage) {
        res.status(400).json({ error: 'Please enter a message before sending.' });
        return;
      }

      const rawHistory = Array.isArray(body.history) ? body.history : [];
      const clientHistory: Array<{ role: 'user' | 'assistant'; content: string }> = rawHistory
        .filter(
          (item): item is { role: 'user' | 'assistant'; content: string } =>
            Boolean(item) &&
            typeof item === 'object' &&
            ((item as Record<string, unknown>).role === 'user' ||
              (item as Record<string, unknown>).role === 'assistant') &&
            typeof (item as Record<string, unknown>).content === 'string'
        )
        .slice(-14)
        .map((item) => ({
          role: item.role,
          content: sanitizeText(item.content, 2000),
        }));

      let activeConversationId: string | undefined;
      let activeConversationToken: string | undefined;
      let supabasePersisted = false;

      if (
        incomingConvId &&
        UUID_REGEX.test(incomingConvId) &&
        verifyConversationToken(incomingConvId, incomingConvToken)
      ) {
        activeConversationId = incomingConvId;
        activeConversationToken = incomingConvToken;
      }

      const convResult = await createOrEnsureConversation({
        conversationId: activeConversationId,
        title:
          mode === 'real_estate_demo'
            ? 'Crestline Lagos Properties Demo'
            : 'Mara AI Consultation',
        channel: mode === 'real_estate_demo' ? 'real_estate_demo' : 'web_chat',
        isDemo: mode === 'real_estate_demo',
      });

      if (convResult.id && convResult.persisted) {
        activeConversationId = convResult.id;
        activeConversationToken = createConversationToken(convResult.id);
        supabasePersisted = true;
      }

      // Build complete history for DeepSeek
      let historyForAi = clientHistory;
      if (activeConversationId && supabasePersisted) {
        const dbMessages = await fetchConversationMessages(activeConversationId);
        if (dbMessages.length > 0) {
          historyForAi = dbMessages.map((m) => ({ role: m.role, content: m.content }));
        }
      }

      const combinedHistory = [...historyForAi, { role: 'user' as const, content: userMessage }];

      // Persist user message to Supabase before/alongside DeepSeek call
      if (activeConversationId && supabasePersisted) {
        await saveMessageToSupabase({
          conversationId: activeConversationId,
          role: 'user',
          content: userMessage,
        });
      }

      const aiResult = await callDeepSeekMara({
        history: combinedHistory,
        mode,
      });

      const fullTranscript = [
        ...combinedHistory,
        { role: 'assistant' as const, content: aiResult.reply },
      ];

      const extractedLead = await extractStructuredLeadFromConversation({
        history: fullTranscript,
        mode,
        inlineCapture: aiResult.leadCapture,
      });

      let finalReply = aiResult.reply;
      let leadCaptured = false;
      let leadAction: 'created' | 'updated' | 'unchanged' | null = null;
      let capturedLeadId: string | null = null;
      let leadError: string | null = null;

      if (extractedLead) {
        const leadResult = await upsertLeadInSupabase({
          conversationId: activeConversationId ?? null,
          payload: extractedLead,
          source: mode === 'real_estate_demo' ? 'real_estate_demo' : 'mara_chat',
          isDemo: mode === 'real_estate_demo',
        });

        if (leadResult.persisted && leadResult.lead) {
          leadCaptured = true;
          leadAction = leadResult.action ?? 'created';
          capturedLeadId = leadResult.lead.id;

          if (leadAction === 'created') {
            finalReply = `${finalReply}\n\nYour enquiry details have been registered for our team.`;
          } else if (leadAction === 'updated') {
            finalReply = `${finalReply}\n\nYour registered enquiry details have been updated for our team.`;
          }
        } else {
          leadError =
            leadResult.error || 'Could not register your enquiry details in the database.';
          console.error('[POST /api/chat] Lead persistence error:', leadError);
        }
      }

      if (activeConversationId && supabasePersisted) {
        await saveMessageToSupabase({
          conversationId: activeConversationId,
          role: 'assistant',
          content: finalReply,
        });
      }

      res.json({
        reply: finalReply,
        model: aiResult.model,
        conversationId: activeConversationId ?? null,
        conversationToken: activeConversationToken ?? null,
        persistedToSupabase: supabasePersisted,
        leadCaptured,
        leadAction,
        capturedLeadId,
        leadError,
      });
    } catch (error) {
      const err = error as Error & { status?: number; code?: string };
      const statusCode = err.status && err.status >= 400 && err.status < 600 ? err.status : 500;
      res.status(statusCode).json({
        error: err.message || 'Unable to process your message right now.',
        code: err.code || 'CHAT_ERROR',
      });
    }
  }));

  app.post('/api/leads', leadLimiter, wrapAsync(async (req, res) => {
    const body = safeBody(req.body);
    const name = sanitizeText(body.name, 120);
    const email = sanitizeText(body.email, 160);
    const phone = sanitizeText(body.phone, 40);
    const company = sanitizeText(body.company, 140);
    const industry = sanitizeText(body.industry, 100);
    const serviceInterest = sanitizeText(body.serviceInterest, 160);
    const notes = sanitizeText(body.notes, 2000);
    const budgetRange = sanitizeText(body.budgetRange, 100);
    const isDemo = body.isDemo === true;
    const source = sanitizeText(body.source, 60) || (isDemo ? 'real_estate_demo' : 'contact_form');

    if (!name) {
      res.status(400).json({ error: 'Please provide your full name.' });
      return;
    }
    if (!email && !phone) {
      res.status(400).json({ error: 'Please provide an email address or WhatsApp/phone number.' });
      return;
    }
    if (email && !EMAIL_REGEX.test(email)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }

    if (!isSupabaseConfigured()) {
      res.status(503).json({
        error:
          'Supabase is not configured on the server yet. Add SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY to store enquiries in your database.',
        code: 'SUPABASE_NOT_CONFIGURED',
      });
      return;
    }

    let conversationId: string | null = null;
    let conversationToken: string | null = null;

    if (
      typeof body.conversationId === 'string' &&
      UUID_REGEX.test(body.conversationId) &&
      verifyConversationToken(body.conversationId, sanitizeText(body.conversationToken, 128))
    ) {
      conversationId = body.conversationId;
      conversationToken = sanitizeText(body.conversationToken, 128);
    } else {
      const conv = await createOrEnsureConversation({
        title: isDemo ? `Demo Enquiry: ${name}` : `Contact Enquiry: ${name}`,
        channel: source,
        visitorName: name,
        isDemo,
      });
      if (conv.id && conv.persisted) {
        conversationId = conv.id;
        conversationToken = createConversationToken(conv.id);
        if (notes) {
          await saveMessageToSupabase({
            conversationId: conv.id,
            role: 'user',
            content: `Initial enquiry submitted by ${name}${company ? ` (${company})` : ''}: ${notes}`,
          });
        }
      }
    }

    const result = await upsertLeadInSupabase({
      conversationId,
      payload: {
        customerName: name,
        name,
        email,
        phone,
        businessName: company,
        company,
        businessType: industry,
        industry,
        requestedService: serviceInterest || 'General Automation Enquiry',
        serviceInterest: serviceInterest || 'General Automation Enquiry',
        businessProblem: notes,
        notes,
        budgetRange,
        status: isDemo ? 'qualified' : 'new',
      },
      source,
      isDemo,
    });

    if (!result.persisted || !result.lead) {
      res.status(500).json({
        error: result.error || 'Could not save enquiry to Supabase.',
        code: 'SUPABASE_WRITE_ERROR',
      });
      return;
    }

    res.status(201).json({
      ok: true,
      lead: result.lead,
      conversationId,
      conversationToken,
    });
  }));

  app.get('/api/admin/status', wrapAsync(async (_req, res) => {
    const authConfigured = isSupabaseAuthConfigured();
    const health = authConfigured ? await checkSupabaseHealth() : null;
    res.json({
      supabaseConfigured: authConfigured,
      supabaseUrlConfigured: Boolean(process.env.SUPABASE_URL?.trim()),
      supabaseAnonKeyConfigured: Boolean(process.env.SUPABASE_ANON_KEY?.trim()),
      supabaseServiceRoleConfigured: Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY?.trim()),
      adminAllowlistConfigured: Boolean(process.env.ADMIN_ALLOWED_EMAILS?.trim()),
      supabaseHealth: health,
      deepseekConfigured: isDeepSeekConfigured(),
      model: getDeepSeekModel(),
    });
  }));

  app.post('/api/admin/login', loginLimiter, wrapAsync(async (req, res) => {
    const body = safeBody(req.body);
    const email = sanitizeText(body.email, 160);
    const password = typeof body.password === 'string' ? body.password : '';

    if (!email || !EMAIL_REGEX.test(email) || !password) {
      res.status(400).json({ error: 'Enter a valid administrator email and password.' });
      return;
    }

    if (!isSupabaseAuthConfigured()) {
      res.status(503).json({
        error:
          'Supabase Authentication is not configured. Set SUPABASE_URL, SUPABASE_ANON_KEY, and SUPABASE_SERVICE_ROLE_KEY on the server.',
        code: 'SUPABASE_NOT_CONFIGURED',
      });
      return;
    }

    const anonClient = getSupabaseAnonClient();
    const adminClient = getSupabaseAdminClient();
    if (!anonClient || !adminClient) {
      res.status(503).json({ error: 'Supabase client unavailable.' });
      return;
    }

    const { data, error } = await anonClient.auth.signInWithPassword({ email, password });
    if (error || !data.session || !data.user) {
      const rawMsg = error?.message || 'Unknown authentication error';
      const msg = rawMsg.toLowerCase();
      console.error('[POST /api/admin/login] Supabase Auth signInWithPassword error:', rawMsg);

      if (msg.includes('invalid api key') || msg.includes('no api key') || msg.includes('apikey')) {
        res.status(502).json({
          error:
            'Supabase rejected SUPABASE_ANON_KEY. Check that SUPABASE_ANON_KEY in your server Secrets matches your SUPABASE_URL project.',
        });
        return;
      }
      if (
        msg.includes('fetch') ||
        msg.includes('enotfound') ||
        msg.includes('network') ||
        msg.includes('invalid url')
      ) {
        const health = await checkSupabaseHealth().catch(() => null);
        res.status(502).json({
          error:
            health?.diagnosticError ||
            'Could not reach SUPABASE_URL. Check that SUPABASE_URL is valid in your server Secrets.',
        });
        return;
      }
      if (msg.includes('email not confirmed')) {
        res.status(401).json({
          error:
            'Confirm this administrator email in Supabase Authentication → Users before signing in.',
        });
        return;
      }
      if (msg.includes('email logins are disabled') || msg.includes('provider is not enabled')) {
        res.status(400).json({
          error:
            'Email/Password sign-in is disabled in your Supabase project (Authentication → Providers → Email).',
        });
        return;
      }
      if (msg.includes('rate limit') || error?.status === 429) {
        res.status(429).json({
          error: 'Too many sign-in attempts. Please wait a minute and try again.',
        });
        return;
      }

      // Check if the project even has any Auth users or if the anon key was mismatched
      const health = await checkSupabaseHealth().catch(() => null);
      if (health && !health.anonKeyValid) {
        res.status(502).json({
          error:
            'Supabase rejected SUPABASE_ANON_KEY. Verify SUPABASE_ANON_KEY matches SUPABASE_URL.',
        });
        return;
      }
      if (health && health.hasAuthUsers === false) {
        res.status(401).json({
          error:
            'No users exist in Supabase Authentication for the configured SUPABASE_URL project yet. Create the admin user under Authentication → Users.',
        });
        return;
      }

      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }

    const authCheck = await authorizeAdminUser(adminClient, data.user);
    if (!authCheck.authorized) {
      res.status(403).json({
        error:
          authCheck.reason ||
          'This account does not have administrator access to the Nazrene AI dashboard.',
      });
      return;
    }

    res.json({
      accessToken: data.session.access_token,
      user: {
        id: data.user.id,
        email: data.user.email,
      },
    });
  }));

  app.get('/api/admin/dashboard', requireAdminAuth, wrapAsync(async (req: AuthenticatedAdminRequest, res) => {
    const search = sanitizeText(req.query.search, 120);
    const status = sanitizeText(req.query.status, 32) || 'all';
    const source = sanitizeText(req.query.source, 32) || 'all';

    const result = await fetchAdminDashboardData({ search, status, source });
    if (result.error || !result.data) {
      res.status(500).json({ error: result.error || 'Failed to load dashboard data.' });
      return;
    }

    res.json({
      ...result.data,
      adminEmail: req.adminUser?.email ?? '',
    });
  }));

  app.get(
    '/api/admin/conversations/:id',
    requireAdminAuth,
    wrapAsync(async (req: AuthenticatedAdminRequest, res) => {
      const id = sanitizeText(req.params.id, 64);
      if (!UUID_REGEX.test(id)) {
        res.status(400).json({ error: 'Invalid conversation ID.' });
        return;
      }
      const messages = await fetchConversationMessages(id);
      res.json({ conversationId: id, messages });
    })
  );

  app.patch('/api/admin/leads/:id', requireAdminAuth, wrapAsync(async (req: AuthenticatedAdminRequest, res) => {
    const id = sanitizeText(req.params.id, 64);
    if (!UUID_REGEX.test(id)) {
      res.status(400).json({ error: 'Invalid lead ID.' });
      return;
    }

    const body = safeBody(req.body);
    const status = sanitizeText(body.status, 32) as LeadStatus;
    const notes = typeof body.notes === 'string' ? sanitizeText(body.notes, 2000) : undefined;

    if (!ALLOWED_STATUSES.has(status)) {
      res.status(400).json({ error: 'Invalid lead status.' });
      return;
    }

    const result = await updateLeadStatusInSupabase(id, status, notes);
    if (result.error || !result.lead) {
      res.status(400).json({ error: result.error || 'Failed to update lead.' });
      return;
    }

    await logAdminActivity({
      adminEmail: req.adminUser?.email ?? 'admin',
      action: 'update_lead',
      section: 'leads',
      summary: `Updated lead "${result.lead.name}" status to ${status}.`,
    });

    res.json({ lead: result.lead });
  }));

  /* ----------------------- Protected CMS Admin Routes ----------------------- */

  app.get('/api/admin/cms', requireAdminAuth, wrapAsync(async (_req: AuthenticatedAdminRequest, res) => {
    const state = await getAdminCmsState();
    res.json(state);
  }));

  app.put('/api/admin/cms/draft', requireAdminAuth, wrapAsync(async (req: AuthenticatedAdminRequest, res) => {
    const body = safeBody(req.body);
    if (!body || typeof body.content !== 'object' || body.content === null) {
      res.status(400).json({ error: 'Request body must include a content object.' });
      return;
    }
    const section = sanitizeText(body.section, 60);
    const result = await saveCmsDraft({
      content: body.content,
      adminEmail: req.adminUser?.email ?? 'admin',
      section: section || undefined,
    });
    if (!result.ok) {
      res.status(result.migrationRequired ? 503 : 400).json({
        error: result.error || 'Failed to save draft.',
        migrationRequired: Boolean(result.migrationRequired),
      });
      return;
    }
    res.json(result.state);
  }));

  app.post('/api/admin/cms/publish', requireAdminAuth, wrapAsync(async (req: AuthenticatedAdminRequest, res) => {
    const body = safeBody(req.body);
    const section = sanitizeText(body.section, 60);
    const result = await publishCmsContent({
      adminEmail: req.adminUser?.email ?? 'admin',
      content: body.content && typeof body.content === 'object' ? body.content : undefined,
      section: section || undefined,
    });
    if (!result.ok) {
      res.status(result.migrationRequired ? 503 : 400).json({
        error: result.error || 'Failed to publish website content.',
        migrationRequired: Boolean(result.migrationRequired),
      });
      return;
    }
    res.json(result.state);
  }));

  app.post('/api/admin/cms/discard', requireAdminAuth, wrapAsync(async (req: AuthenticatedAdminRequest, res) => {
    const result = await discardCmsDraft(req.adminUser?.email ?? 'admin');
    if (!result.ok) {
      res.status(result.migrationRequired ? 503 : 400).json({
        error: result.error || 'Failed to discard draft changes.',
        migrationRequired: Boolean(result.migrationRequired),
      });
      return;
    }
    res.json(result.state);
  }));

  app.get('/api/admin/activity', requireAdminAuth, wrapAsync(async (req: AuthenticatedAdminRequest, res) => {
    const limitParam = Number(req.query.limit ?? 20);
    const result = await getAdminActivity(Number.isFinite(limitParam) ? limitParam : 20);
    res.json(result);
  }));

  app.get('/api/admin/media', requireAdminAuth, wrapAsync(async (_req: AuthenticatedAdminRequest, res) => {
    const result = await listMediaAssets();
    res.json(result);
  }));

  app.post('/api/admin/media/upload', requireAdminAuth, wrapAsync(async (req: AuthenticatedAdminRequest, res) => {
    const body = safeBody(req.body);
    const label = sanitizeText(body.label, 120);
    const category = sanitizeText(body.category, 32) as MediaCategory;
    const altText = sanitizeText(body.altText, 240);
    const mimeType = sanitizeText(body.mimeType, 60);
    const base64Data = typeof body.base64Data === 'string' ? body.base64Data : '';

    if (!base64Data || !mimeType) {
      res.status(400).json({ error: 'Image file data and MIME type are required.' });
      return;
    }

    const result = await uploadMediaAsset({
      label: label || 'Uploaded Image',
      category: category || 'general',
      altText,
      mimeType,
      base64Data,
      adminEmail: req.adminUser?.email ?? 'admin',
    });

    if (!result.ok || !result.asset) {
      res.status(result.migrationRequired ? 503 : 400).json({
        error: result.error || 'Failed to upload image.',
        migrationRequired: Boolean(result.migrationRequired),
      });
      return;
    }

    res.status(201).json({ asset: result.asset });
  }));

  app.post('/api/admin/media/register', requireAdminAuth, wrapAsync(async (req: AuthenticatedAdminRequest, res) => {
    const body = safeBody(req.body);
    const label = sanitizeText(body.label, 120);
    const category = sanitizeText(body.category, 32) as MediaCategory;
    const url = sanitizeText(body.url, 500);
    const altText = sanitizeText(body.altText, 240);

    if (!url) {
      res.status(400).json({ error: 'Asset URL is required.' });
      return;
    }

    const result = await registerExternalMediaAsset({
      label: label || 'Linked Asset',
      category: category || 'general',
      url,
      altText,
      adminEmail: req.adminUser?.email ?? 'admin',
    });

    if (!result.ok || !result.asset) {
      res.status(result.migrationRequired ? 503 : 400).json({
        error: result.error || 'Failed to register asset.',
        migrationRequired: Boolean(result.migrationRequired),
      });
      return;
    }

    res.status(201).json({ asset: result.asset });
  }));

  app.delete('/api/admin/media/:id', requireAdminAuth, wrapAsync(async (req: AuthenticatedAdminRequest, res) => {
    const id = sanitizeText(req.params.id, 64);
    if (!UUID_REGEX.test(id)) {
      res.status(400).json({ error: 'Invalid media asset ID.' });
      return;
    }
    const result = await deleteMediaAsset(id, req.adminUser?.email ?? 'admin');
    if (!result.ok) {
      res.status(400).json({ error: result.error || 'Failed to delete media asset.' });
      return;
    }
    res.json({ ok: true });
  }));

  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.', code: 'NOT_FOUND' });
  });

  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    const typedErr = err as { type?: string; status?: number; statusCode?: number; message?: string };
    if (typedErr?.type === 'entity.parse.failed') {
      res.status(400).json({ error: 'Invalid JSON request body.', code: 'INVALID_JSON' });
      return;
    }
    if (typedErr?.type === 'entity.too.large' || typedErr?.status === 413) {
      res.status(413).json({ error: 'Request payload is too large.', code: 'PAYLOAD_TOO_LARGE' });
      return;
    }
    console.error('[API Error]', typedErr?.message || err);
    const statusCode =
      typedErr?.status && typedErr.status >= 400 && typedErr.status < 600
        ? typedErr.status
        : typedErr?.statusCode && typedErr.statusCode >= 400 && typedErr.statusCode < 600
          ? typedErr.statusCode
          : 500;
    res.status(statusCode).json({
      error: statusCode >= 500 ? 'An unexpected server error occurred.' : typedErr?.message || 'Request failed.',
      code: 'SERVER_ERROR',
    });
  });

  return app;
}
