import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import { isSupabaseConfigured, getSupabaseServerClient } from '@/lib/supabase';

/**
 * Server-side environment health endpoint for dashboards & debugging.
 * Never returns secret values.
 */
export async function GET(_req: NextRequest) {
  let supabaseReachable = false;
  if (isSupabaseConfigured) {
    const client = getSupabaseServerClient();
    if (client) {
      try {
        const { error } = await client.from('patients').select('id').limit(1);
        supabaseReachable = !error;
      } catch {
        supabaseReachable = false;
      }
    }
  }

  const env = {
    supabase: isSupabaseConfigured,
    supabaseReachable,
    firebase: Boolean(
      process.env.NEXT_PUBLIC_FIREBASE_API_KEY &&
        process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID &&
        !process.env.NEXT_PUBLIC_FIREBASE_API_KEY.startsWith('your_')
    ),
    sarvam: Boolean(
      process.env.SARVAM_API_KEY && !process.env.SARVAM_API_KEY.startsWith('your_')
    ),
    twilio: Boolean(
      process.env.TWILIO_ACCOUNT_SID &&
        process.env.TWILIO_AUTH_TOKEN &&
        !process.env.TWILIO_ACCOUNT_SID.startsWith('ACxxx')
    ),
  };

  return NextResponse.json({
    ok: true,
    integrations: env,
    mode: env.supabase
      ? 'Supabase Cloud'
      : env.firebase || (env.sarvam && env.twilio)
      ? 'Live Cloud'
      : 'Local Demo Fallback',
    endpoints: {
      aiCall: '/api/ai-call',
      twilioWebhook: '/api/webhooks/twilio',
      twilioIncoming: '/api/twilio/incoming',
      patientAssistant: '/api/assistant',
    },
  });
}
