import { NextRequest, NextResponse } from 'next/server';
import { SARVAM_MULTILINGUAL_PROMPTS } from '@/lib/sarvam';
import { buildIncomingTwiml } from '@/lib/twilio';
import type { VoiceLanguage } from '@/types';

/**
 * Twilio Incoming Call Webhook (POST /api/twilio/incoming)
 * Point your Twilio phone number's "A CALL COMES IN" webhook URL here.
 * Responds with TwiML greeting structured for Sarvam AI appointment management.
 */
export async function POST(req: NextRequest) {
  let lang: VoiceLanguage = 'en-IN';
  let from = 'caller';

  try {
    const contentType = req.headers.get('content-type') || '';
    if (contentType.includes('application/x-www-form-urlencoded')) {
      const form = await req.formData();
      from = String(form.get('From') || 'caller');
      const requestedLang = String(form.get('Language') || '');
      if (requestedLang in SARVAM_MULTILINGUAL_PROMPTS) {
        lang = requestedLang as VoiceLanguage;
      }
    } else {
      const body = (await req.json()) as { From?: string; Language?: VoiceLanguage };
      from = body.From || 'caller';
      if (body.Language && body.Language in SARVAM_MULTILINGUAL_PROMPTS) {
        lang = body.Language;
      }
    }
  } catch {
    // use defaults
  }

  const { twiml, agentName } = buildIncomingTwiml(lang);

  return new NextResponse(twiml, {
    status: 200,
    headers: {
      'Content-Type': 'text/xml; charset=utf-8',
      'X-MedPulse-Caller': from,
      'X-Sarvam-Agent': agentName,
    },
  });
}

export async function GET() {
  return NextResponse.json({
    endpoint: '/api/twilio/incoming',
    method: 'POST',
    description: 'Twilio inbound voice webhook returning TwiML for Sarvam AI appointment triage.',
    supportedLanguages: Object.keys(SARVAM_MULTILINGUAL_PROMPTS),
  });
}
