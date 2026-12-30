import { NextRequest, NextResponse } from 'next/server';
import { buildSarvamTwilioPayload } from '@/lib/sarvam';
import { getTwilioConfig, initiateTwilioOutboundCall } from '@/lib/twilio';
import { createClient } from '@/lib/supabase/server';
import { isStrictAuthEnabled } from '@/lib/supabase/auth-helpers';
import type { AICallLog, VoiceLanguage } from '@/types';

interface CallRequestBody {
  patientId: string;
  patientName: string;
  phone: string;
  doctorName?: string;
  language: VoiceLanguage;
  purpose: AICallLog['purpose'];
  customMessage?: string;
  mockMode?: boolean;
  simulateOutcome?: 'Completed' | 'No Answer' | 'Failed';
}

export async function POST(req: NextRequest) {
  try {
    if (isStrictAuthEnabled()) {
      const supabase = await createClient();
      if (supabase) {
        const { data, error } = await supabase.auth.getClaims();
        if (error || !data?.claims?.sub) {
          return NextResponse.json(
            { error: 'Unauthorized — please sign in via Supabase Auth.' },
            { status: 401 }
          );
        }
      }
    }

    const body = (await req.json()) as CallRequestBody;

    if (!body.patientName || !body.phone || !body.language) {
      return NextResponse.json(
        { error: 'Missing required fields: patientName, phone, language' },
        { status: 400 }
      );
    }

    const sarvamApiKey = process.env.SARVAM_API_KEY;
    const twilioCfg = getTwilioConfig();

    const liveConfigured = Boolean(
      sarvamApiKey &&
        !sarvamApiKey.startsWith('your_') &&
        twilioCfg.configured
    );

    const payload = buildSarvamTwilioPayload({
      patientId: body.patientId || 'PAT-UNKNOWN',
      patientName: body.patientName,
      phone: body.phone,
      doctorName: body.doctorName,
      language: body.language,
      purpose: body.purpose || 'Appointment Reminder',
      customMessage: body.customMessage,
    });

    const forceMock = body.mockMode !== false || !liveConfigured;
    const callSid = `CA${Date.now().toString(16)}${Math.random().toString(16).slice(2, 10)}`;

    if (!forceMock && liveConfigured) {
      // Live Twilio Outbound Call + Sarvam AI Voice Agent integration path
      try {
        const twilioData = await initiateTwilioOutboundCall({
          to: payload.twilio.to,
          greeting: payload.sarvam.initial_greeting,
          language: body.language,
          statusCallbackUrl: payload.twilio.statusCallback,
        });
        return NextResponse.json({
          ok: true,
          mode: 'live',
          callSid: twilioData.sid || callSid,
          status: 'Queued',
          durationSec: 0,
          agentName: payload.sarvam.agent_name,
          transcript: `Live call dispatched via Twilio (${twilioData.sid}). Sarvam AI voice stream active in ${body.language}.`,
          payload,
        });
      } catch (err) {
        return NextResponse.json(
          {
            ok: false,
            mode: 'live',
            callSid,
            status: 'Failed',
            failureReason: err instanceof Error ? err.message : 'Twilio dispatch failed',
            payload,
          },
          { status: 502 }
        );
      }
    }

    // Graceful Mock / Simulation Mode for immediate demos without burning Twilio minutes
    const outcome = body.simulateOutcome || 'Completed';
    const failureReason =
      outcome === 'No Answer'
        ? 'Ring timeout after 30s — subscriber did not pick up (Mock Twilio 21401)'
        : outcome === 'Failed'
        ? 'Carrier busy / SIP 486 Busy Here — auto-retry scheduled (Mock)'
        : undefined;

    const durationSec = outcome === 'Completed' ? 42 + Math.floor(Math.random() * 55) : 0;

    return NextResponse.json({
      ok: true,
      mode: 'mock',
      liveKeysDetected: liveConfigured,
      callSid,
      status: outcome,
      durationSec,
      failureReason,
      agentName: payload.sarvam.agent_name,
      transcript:
        outcome === 'Completed'
          ? payload.renderedTranscript
          : outcome === 'No Answer'
          ? 'Call rang for 30 seconds with no answer. Follow-up SMS & retry queued.'
          : 'Unable to bridge call: recipient carrier returned SIP 486 Busy Here.',
      payload,
      webhookTriggered: {
        endpoint: '/api/webhooks/twilio',
        eventType:
          outcome === 'Completed'
            ? 'call.completed'
            : outcome === 'No Answer'
            ? 'call.no-answer'
            : 'call.failed',
        receivedAt: new Date().toISOString(),
        httpStatus: 200,
      },
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function GET() {
  const sarvamConfigured = Boolean(
    process.env.SARVAM_API_KEY && !process.env.SARVAM_API_KEY.startsWith('your_')
  );
  const twilioConfigured = Boolean(
    process.env.TWILIO_ACCOUNT_SID &&
      process.env.TWILIO_AUTH_TOKEN &&
      !process.env.TWILIO_ACCOUNT_SID.startsWith('ACxxx')
  );
  return NextResponse.json({
    service: 'CurelQ Sarvam AI + Twilio Voice Router',
    sarvamConfigured,
    twilioConfigured,
    mode: sarvamConfigured && twilioConfigured ? 'Live Cloud' : 'Local Demo Fallback',
    supportedLanguages: [
      'en-IN',
      'te-IN',
      'hi-IN',
      'ta-IN',
      'ml-IN',
      'te-en',
      'hi-en',
      'kn-IN',
      'bn-IN',
      'mr-IN',
      'gu-IN',
      'pa-IN',
      'or-IN',
      'ur-IN',
    ],
  });
}
