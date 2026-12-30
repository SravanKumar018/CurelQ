import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseServerClient } from '@/lib/supabase';
import type { CallStatus, WebhookEventLog } from '@/types';

// In-memory ring buffer so server-side webhook deliveries can be inspected live
const recentWebhookEvents: WebhookEventLog[] = [];

function mapTwilioStatus(raw: string): CallStatus {
  const s = raw.toLowerCase();
  if (s === 'completed' || s === 'answered') return 'Completed';
  if (s === 'no-answer') return 'No Answer';
  if (s === 'busy' || s === 'failed' || s === 'canceled') return 'Failed';
  if (s === 'in-progress' || s === 'ringing') return 'In Progress';
  return 'Queued';
}

export async function POST(req: NextRequest) {
  try {
    const contentType = req.headers.get('content-type') || '';
    let body: Record<string, unknown> = {};

    if (contentType.includes('application/x-www-form-urlencoded')) {
      const form = await req.formData();
      form.forEach((value, key) => {
        body[key] = String(value);
      });
    } else {
      body = (await req.json()) as Record<string, unknown>;
    }

    const callSid = String(body.CallSid || body.callSid || `CA${Date.now().toString(16)}`);
    const rawStatus = String(body.CallStatus || body.status || 'completed');
    const mappedStatus = mapTwilioStatus(rawStatus);
    const failureReason =
      body.ErrorMessage || body.failureReason
        ? String(body.ErrorMessage || body.failureReason)
        : mappedStatus === 'No Answer'
        ? 'Ring timeout after 30s — no answer'
        : mappedStatus === 'Failed'
        ? `Carrier/SIP error (${String(body.SipResponseCode || body.ErrorCode || '486')})`
        : undefined;

    const event: WebhookEventLog = {
      id: `WH-${Date.now().toString(36).toUpperCase()}`,
      callSid,
      provider: body.provider === 'Sarvam AI' ? 'Sarvam AI' : 'Twilio',
      eventType: String(body.eventType || `call.${rawStatus.toLowerCase()}`),
      patientName: String(body.patientName || 'Unknown Patient'),
      phone: String(body.To || body.phone || 'N/A'),
      status: mappedStatus,
      failureReason,
      receivedAt: new Date().toISOString(),
      httpStatus: 200,
      payload: body,
    };

    recentWebhookEvents.unshift(event);
    if (recentWebhookEvents.length > 50) recentWebhookEvents.pop();

    // Persist webhook event to Supabase when configured
    const supabase = getSupabaseServerClient();
    if (supabase) {
      try {
        await supabase.from('webhook_events').upsert(
          {
            id: event.id,
            call_sid: event.callSid,
            status: event.status,
            data: event,
          },
          { onConflict: 'id' }
        );
      } catch (dbErr) {
        console.warn('[Twilio Webhook] Supabase persist skipped:', dbErr);
      }
    }

    return NextResponse.json({
      received: true,
      persistedToSupabase: Boolean(supabase),
      event,
    });
  } catch (err) {
    return NextResponse.json(
      { received: false, error: err instanceof Error ? err.message : 'Invalid webhook payload' },
      { status: 400 }
    );
  }
}

export async function GET() {
  return NextResponse.json({
    endpoint: '/api/webhooks/twilio',
    status: 'healthy',
    totalBufferedEvents: recentWebhookEvents.length,
    events: recentWebhookEvents,
  });
}
