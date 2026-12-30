import { createClient as createRawClient, type SupabaseClient } from '@supabase/supabase-js';
import {
  createClient as createBrowserSupabaseClient,
  getSupabasePublicEnv,
} from './supabase/client';

export const isSupabaseConfigured = getSupabasePublicEnv().configured;

/**
 * Shared client-side Supabase instance backed by `@supabase/ssr` cookies
 * so Auth sessions stay synced across Browser, Middleware, and Server Components.
 * Returns null if Supabase env vars are not set yet.
 */
export function getSupabaseClient(): SupabaseClient | null {
  return createBrowserSupabaseClient();
}

/**
 * Server-side Supabase client for API routes (Twilio webhooks, AI call logging).
 * Uses SUPABASE_SERVICE_ROLE_KEY when available so webhooks bypass user-session RLS securely.
 * Never import this into client components.
 */
export function getSupabaseServerClient(): SupabaseClient | null {
  const { url, key } = getSupabasePublicEnv();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || key;

  if (
    !url ||
    !serviceKey ||
    url.includes('your-project-ref') ||
    serviceKey.startsWith('your_')
  ) {
    return null;
  }

  return createRawClient(url, serviceKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

/** Maps frontend collection keys to Postgres table names in supabase/schema.sql */
export const SUPABASE_TABLES: Record<string, string> = {
  patients: 'patients',
  doctors: 'doctors',
  nurses: 'nurses',
  appointments: 'appointments',
  vitals: 'vitals',
  prescriptions: 'prescriptions',
  labReports: 'lab_reports',
  beds: 'beds',
  nurseTasks: 'nurse_tasks',
  handovers: 'handovers',
  payments: 'payments',
  aiCalls: 'ai_calls',
  webhooks: 'webhook_events',
  auditLogs: 'audit_logs',
  chatMessages: 'chat_messages',
};
