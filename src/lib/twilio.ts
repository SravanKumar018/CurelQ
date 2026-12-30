import { SARVAM_MULTILINGUAL_PROMPTS } from './sarvam';
import type { VoiceLanguage } from '@/types';

export interface TwilioConfig {
  accountSid: string;
  authToken: string;
  phoneNumber: string;
  configured: boolean;
}

export function getTwilioConfig(): TwilioConfig {
  const accountSid = process.env.TWILIO_ACCOUNT_SID || '';
  const authToken = process.env.TWILIO_AUTH_TOKEN || '';
  const phoneNumber = process.env.TWILIO_PHONE_NUMBER || '+15005550006';

  const configured = Boolean(
    accountSid &&
      authToken &&
      !accountSid.startsWith('ACxxx') &&
      !authToken.startsWith('your_')
  );

  return { accountSid, authToken, phoneNumber, configured };
}

export interface OutboundCallParams {
  to: string;
  greeting: string;
  language: VoiceLanguage;
  statusCallbackUrl: string;
}

/**
 * Initiates an outbound Twilio voice call using Basic Auth against Twilio REST API.
 * No extra SDK bloat required; works cleanly in serverless Next.js runtimes.
 */
export async function initiateTwilioOutboundCall(params: OutboundCallParams) {
  const cfg = getTwilioConfig();
  if (!cfg.configured) {
    throw new Error('Twilio credentials (TWILIO_ACCOUNT_SID / TWILIO_AUTH_TOKEN) are not configured.');
  }

  const authHeader = Buffer.from(`${cfg.accountSid}:${cfg.authToken}`).toString('base64');
  const safeGreeting = params.greeting.replace(/[<>&]/g, '');

  const formBody = new URLSearchParams({
    To: params.to,
    From: cfg.phoneNumber,
    StatusCallback: params.statusCallbackUrl,
    StatusCallbackMethod: 'POST',
    Record: 'true',
    Twiml: `<Response><Say language="en-IN">${safeGreeting}</Say><Pause length="1"/></Response>`,
  });

  const response = await fetch(
    `https://api.twilio.com/2010-04-01/Accounts/${cfg.accountSid}/Calls.json`,
    {
      method: 'POST',
      headers: {
        Authorization: `Basic ${authHeader}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: formBody.toString(),
    }
  );

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Twilio API Error (${response.status}): ${errText.slice(0, 180)}`);
  }

  return (await response.json()) as { sid: string; status: string };
}

/**
 * Builds valid TwiML XML for incoming Twilio calls handled by the Sarvam AI voice agent.
 */
export function buildIncomingTwiml(language: VoiceLanguage = 'en-IN'): {
  twiml: string;
  agentName: string;
} {
  const prompt = SARVAM_MULTILINGUAL_PROMPTS[language];
  const greeting = prompt.greeting
    .replace('{patientName}', 'valued patient')
    .replace('{purpose}', 'appointment inquiry')
    .replace(/[<>&]/g, '');

  const twiml = `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Say language="en-IN">${greeting}</Say>
  <Gather input="speech dtmf" numDigits="1" timeout="5" action="/api/webhooks/twilio" method="POST">
    <Say language="en-IN">Press 1 to confirm an upcoming appointment, 2 to reschedule, or 3 to speak with our duty nurse.</Say>
  </Gather>
  <Say language="en-IN">Thank you for calling MedPulse Hospital. We will send you an SMS confirmation shortly.</Say>
</Response>`;

  return { twiml, agentName: prompt.agentName };
}
