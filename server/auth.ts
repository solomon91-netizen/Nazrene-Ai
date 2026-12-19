import crypto from 'crypto';
import type { NextFunction, Request, Response } from 'express';
import type { SupabaseClient } from '@supabase/supabase-js';
import { getSupabaseAdminClient, isSupabaseAuthConfigured } from './supabase.ts';

const EPHEMERAL_SECRET = crypto.randomBytes(32).toString('hex');
const ADMIN_ROLE_VALUES = new Set(['admin', 'super_admin', 'superadmin', 'administrator', 'owner']);

function getSigningSecret(): string {
  return process.env.SESSION_SECRET?.trim() || EPHEMERAL_SECRET;
}

export function createConversationToken(conversationId: string): string {
  const hmac = crypto.createHmac('sha256', getSigningSecret());
  hmac.update(`conv:${conversationId}`);
  return hmac.digest('hex');
}

export function verifyConversationToken(conversationId: string, token: string | undefined): boolean {
  if (!token || typeof token !== 'string') {
    return false;
  }
  const expected = createConversationToken(conversationId);
  const a = Buffer.from(expected, 'utf8');
  const b = Buffer.from(token.trim(), 'utf8');
  if (a.length !== b.length) {
    return false;
  }
  return crypto.timingSafeEqual(a, b);
}

export function getAllowedAdminEmails(): string[] {
  const allowlistRaw = process.env.ADMIN_ALLOWED_EMAILS?.trim();
  if (!allowlistRaw) return [];
  return allowlistRaw
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

export function isEmailAllowedAdmin(email: string | undefined): boolean {
  if (!email) return false;
  const allowed = getAllowedAdminEmails();
  if (allowed.length === 0) {
    return true;
  }
  return allowed.includes(email.trim().toLowerCase());
}

function normalizeRoleString(value: unknown): string {
  return typeof value === 'string' ? value.trim().toLowerCase() : '';
}

function hasAdminRoleInMetadata(meta: Record<string, unknown> | undefined): 'admin' | 'non_admin' | 'unset' {
  if (!meta) return 'unset';
  if (meta.is_admin === true) return 'admin';
  if (meta.is_admin === false) return 'non_admin';

  const singleRole = normalizeRoleString(meta.role ?? meta.user_role);
  if (singleRole) {
    return ADMIN_ROLE_VALUES.has(singleRole) ? 'admin' : 'non_admin';
  }

  if (Array.isArray(meta.roles)) {
    const roles = meta.roles.map(normalizeRoleString).filter(Boolean);
    if (roles.some((r) => ADMIN_ROLE_VALUES.has(r))) return 'admin';
    if (roles.length > 0) return 'non_admin';
  }

  return 'unset';
}

function isMissingRelationError(message: string | undefined, code: string | undefined): boolean {
  if (code === 'PGRST205' || code === '42P01' || code === '42703') return true;
  if (!message) return false;
  return (
    message.includes('Could not find the table') ||
    message.includes('does not exist') ||
    message.includes('schema cache')
  );
}

async function checkSupabaseAdminRoleTables(
  adminClient: SupabaseClient,
  userId: string,
  email: string
): Promise<'admin' | 'denied' | 'no_tables'> {
  const candidates: Array<{ table: string; matchColumn: string; matchValue: string }> = [
    { table: 'admins', matchColumn: 'user_id', matchValue: userId },
    { table: 'admins', matchColumn: 'email', matchValue: email },
    { table: 'user_roles', matchColumn: 'user_id', matchValue: userId },
    { table: 'profiles', matchColumn: 'id', matchValue: userId },
  ];

  let foundExistingRoleTable = false;

  for (const candidate of candidates) {
    const { data, error } = await adminClient
      .from(candidate.table)
      .select('*')
      .eq(candidate.matchColumn, candidate.matchValue)
      .maybeSingle();

    if (error) {
      if (isMissingRelationError(error.message, error.code)) {
        continue;
      }
      // Table exists and query ran (or RLS/other issue)
      foundExistingRoleTable = true;
      continue;
    }

    foundExistingRoleTable = true;
    if (!data) continue;

    const row = data as Record<string, unknown>;
    if (candidate.table === 'admins') {
      const roleVal = normalizeRoleString(row.role);
      if (!roleVal || ADMIN_ROLE_VALUES.has(roleVal)) {
        return 'admin';
      }
    }

    if (row.is_admin === true) {
      return 'admin';
    }

    const rowRole = normalizeRoleString(row.role ?? row.user_role);
    if (rowRole && ADMIN_ROLE_VALUES.has(rowRole)) {
      return 'admin';
    }
    if (rowRole) {
      return 'denied';
    }
  }

  return foundExistingRoleTable ? 'denied' : 'no_tables';
}

export async function authorizeAdminUser(
  adminClient: SupabaseClient,
  user: {
    id: string;
    email?: string | null;
    app_metadata?: Record<string, unknown>;
    user_metadata?: Record<string, unknown>;
  }
): Promise<{ authorized: boolean; reason?: string }> {
  const email = user.email?.trim().toLowerCase();
  if (!email) {
    return { authorized: false, reason: 'Authenticated user does not have an email address.' };
  }

  // 1. Check trusted app_metadata role claims (only editable by Supabase service role / dashboard)
  const appMetaStatus = hasAdminRoleInMetadata(user.app_metadata);
  if (appMetaStatus === 'admin') {
    const allowed = getAllowedAdminEmails();
    if (allowed.length === 0 || allowed.includes(email)) {
      return { authorized: true };
    }
    return {
      authorized: false,
      reason: 'This account is not listed in ADMIN_ALLOWED_EMAILS.',
    };
  }
  if (appMetaStatus === 'non_admin') {
    return {
      authorized: false,
      reason: 'This Supabase account is not assigned an administrator role.',
    };
  }

  // 2. Check explicit ADMIN_ALLOWED_EMAILS allowlist
  const allowedEmails = getAllowedAdminEmails();
  if (allowedEmails.length > 0) {
    if (allowedEmails.includes(email)) {
      return { authorized: true };
    }
    return {
      authorized: false,
      reason: 'This account is not listed in ADMIN_ALLOWED_EMAILS.',
    };
  }

  // 3. Check Supabase role tables (admins / user_roles / profiles)
  const tableStatus = await checkSupabaseAdminRoleTables(adminClient, user.id, email);
  if (tableStatus === 'admin') {
    return { authorized: true };
  }
  if (tableStatus === 'denied') {
    return {
      authorized: false,
      reason: 'This account does not have an administrator role in Supabase.',
    };
  }

  // 4. Fallback when no allowlist, app_metadata role, or DB role table exists:
  // reject explicit non-admin user_metadata roles; otherwise permit authenticated Supabase user.
  const userMetaStatus = hasAdminRoleInMetadata(user.user_metadata);
  if (userMetaStatus === 'non_admin') {
    return {
      authorized: false,
      reason: 'This account does not have an administrator role.',
    };
  }

  return { authorized: true };
}

export interface AuthenticatedAdminRequest extends Request {
  adminUser?: {
    id: string;
    email: string;
  };
}

export async function requireAdminAuth(
  req: AuthenticatedAdminRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  if (!isSupabaseAuthConfigured()) {
    res.status(503).json({
      error:
        'Supabase authentication is not configured. Set SUPABASE_URL, SUPABASE_ANON_KEY, and SUPABASE_SERVICE_ROLE_KEY on the server.',
      code: 'SUPABASE_NOT_CONFIGURED',
    });
    return;
  }

  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Administrator sign-in required.', code: 'UNAUTHORIZED' });
    return;
  }

  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    res.status(401).json({ error: 'Administrator sign-in required.', code: 'UNAUTHORIZED' });
    return;
  }

  const adminClient = getSupabaseAdminClient();
  if (!adminClient) {
    res.status(503).json({ error: 'Supabase admin client unavailable.', code: 'SUPABASE_NOT_CONFIGURED' });
    return;
  }

  const { data, error } = await adminClient.auth.getUser(token);
  if (error || !data?.user?.email) {
    res.status(401).json({ error: 'Invalid or expired administrator session.', code: 'INVALID_TOKEN' });
    return;
  }

  const authCheck = await authorizeAdminUser(adminClient, data.user);
  if (!authCheck.authorized) {
    res.status(403).json({
      error:
        authCheck.reason ||
        'This Supabase account is not authorized to access the Nazrene AI Admin Dashboard.',
      code: 'FORBIDDEN',
    });
    return;
  }

  req.adminUser = {
    id: data.user.id,
    email: data.user.email,
  };
  next();
}
