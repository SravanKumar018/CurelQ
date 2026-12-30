'use client';

import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Code2, Loader2, PhoneCall, Radio, Sparkles } from 'lucide-react';
import { Modal } from './Modal';
import { useHospital } from '@/context/HospitalContext';
import { buildSarvamTwilioPayload, SARVAM_MULTILINGUAL_PROMPTS } from '@/lib/sarvam';
import { LANGUAGE_LABELS } from '@/lib/utils';
import type { AICallLog, VoiceLanguage, WebhookEventLog } from '@/types';

const PURPOSES: AICallLog['purpose'][] = [
  'Appointment Reminder',
  'Lab Ready Alert',
  'Follow-up Check',
  'Medication Adherence',
  'Rescheduling',
];

export function AICallModal() {
  const { aiCallTarget, closeAICallModal, logAICallResult, pushToast, integrations } = useHospital();

  const [language, setLanguage] = useState<VoiceLanguage>('en-IN');
  const [purpose, setPurpose] = useState<AICallLog['purpose']>('Appointment Reminder');
  const [simulateOutcome, setSimulateOutcome] = useState<'Completed' | 'No Answer' | 'Failed'>(
    'Completed'
  );
  const [customMessage, setCustomMessage] = useState('');
  const [calling, setCalling] = useState(false);
  const [showPayload, setShowPayload] = useState(true);
  const [lastResult, setLastResult] = useState<{
    callSid: string;
    status: string;
    transcript: string;
    mode: string;
  } | null>(null);

  useEffect(() => {
    if (aiCallTarget) {
      setLanguage(aiCallTarget.defaultLanguage || aiCallTarget.patient.preferredLanguage || 'en-IN');
      setPurpose(aiCallTarget.defaultPurpose || 'Appointment Reminder');
      setCustomMessage('');
      setLastResult(null);
      setSimulateOutcome('Completed');
    }
  }, [aiCallTarget]);

  const previewPayload = useMemo(() => {
    if (!aiCallTarget) return null;
    return buildSarvamTwilioPayload({
      patientId: aiCallTarget.patient.id,
      patientName: aiCallTarget.patient.name,
      phone: aiCallTarget.patient.phone,
      doctorName: aiCallTarget.patient.assignedDoctorName,
      language,
      purpose,
      customMessage,
    });
  }, [aiCallTarget, language, purpose, customMessage]);

  if (!aiCallTarget || !previewPayload) return null;

  const handleDispatch = async () => {
    setCalling(true);
    try {
      const res = await fetch('/api/ai-call', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientId: aiCallTarget.patient.id,
          patientName: aiCallTarget.patient.name,
          phone: aiCallTarget.patient.phone,
          doctorName: aiCallTarget.patient.assignedDoctorName,
          language,
          purpose,
          customMessage,
          mockMode: !(integrations.sarvamConfigured && integrations.twilioConfigured),
          simulateOutcome,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.failureReason || data.error || 'Failed to initiate AI call');
      }

      const now = new Date().toISOString();
      const newCall: AICallLog = {
        id: `CALL-${Math.floor(1000 + Math.random() * 8999)}`,
        callSid: data.callSid,
        patientId: aiCallTarget.patient.id,
        patientName: aiCallTarget.patient.name,
        phone: aiCallTarget.patient.phone,
        direction: 'Outbound',
        language,
        purpose,
        status: data.status,
        durationSec: data.durationSec || 0,
        startedAt: now,
        endedAt: data.status === 'Completed' ? now : undefined,
        failureReason: data.failureReason,
        transcript: data.transcript,
        agentName: data.agentName || SARVAM_MULTILINGUAL_PROMPTS[language].agentName,
        mockMode: data.mode === 'mock',
        audioUrl: data.status === 'Completed' ? `/mock-audio/${data.callSid}.mp3` : undefined,
        sarvamPayload: data.payload,
      };

      // Also notify webhook endpoint so server ring buffer records the event
      let webhookLog: WebhookEventLog | undefined;
      try {
        const whRes = await fetch('/api/webhooks/twilio', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            CallSid: data.callSid,
            CallStatus:
              data.status === 'Completed'
                ? 'completed'
                : data.status === 'No Answer'
                ? 'no-answer'
                : 'failed',
            To: aiCallTarget.patient.phone,
            patientName: aiCallTarget.patient.name,
            failureReason: data.failureReason,
            provider: 'Twilio',
          }),
        });
        if (whRes.ok) {
          const whJson = await whRes.json();
          webhookLog = whJson.event;
        }
      } catch {
        // fallback client webhook event
      }

      if (!webhookLog) {
        webhookLog = {
          id: `WH-${Date.now().toString(36).toUpperCase()}`,
          callSid: data.callSid,
          provider: 'Twilio',
          eventType: `call.${String(data.status).toLowerCase().replace(' ', '-')}`,
          patientName: aiCallTarget.patient.name,
          phone: aiCallTarget.patient.phone,
          status: data.status,
          failureReason: data.failureReason,
          receivedAt: now,
          httpStatus: 200,
          payload: { CallSid: data.callSid, language, purpose },
        };
      }

      logAICallResult(newCall, webhookLog);
      setLastResult({
        callSid: data.callSid,
        status: data.status,
        transcript: data.transcript,
        mode: data.mode,
      });

      pushToast({
        title: `AI Voice Call ${data.status} (${data.mode === 'mock' ? 'Mock Mode' : 'Live'})`,
        description: `${aiCallTarget.patient.name} • ${LANGUAGE_LABELS[language].name} • Logged to Admin Webhooks`,
        variant: data.status === 'Completed' ? 'success' : 'warning',
      });
    } catch (err) {
      pushToast({
        title: 'AI call error',
        description: err instanceof Error ? err.message : 'Unable to reach /api/ai-call',
        variant: 'error',
      });
    } finally {
      setCalling(false);
    }
  };

  return (
    <Modal
      open={Boolean(aiCallTarget)}
      onClose={closeAICallModal}
      title="Call Patient with Sarvam AI + Twilio"
      subtitle={`${aiCallTarget.patient.name} • ${aiCallTarget.patient.phone} • ${aiCallTarget.patient.assignedDoctorName}`}
      size="lg"
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-teal-200 bg-teal-50/60 px-4 py-2.5 text-xs text-teal-800">
          <span className="flex items-center gap-2 font-medium">
            <Sparkles className="h-4 w-4 text-teal-600" />
            Agent: <strong>{SARVAM_MULTILINGUAL_PROMPTS[language].agentName}</strong>
          </span>
          <span className="flex items-center gap-1.5 rounded-full bg-white px-2.5 py-0.5 font-semibold text-teal-700 border border-teal-200">
            <Radio className="h-3 w-3" />
            {integrations.sarvamConfigured && integrations.twilioConfigured
              ? 'Live Twilio Mode'
              : 'Simulation / Mock Mode'}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">
              Voice Language (Multilingual)
            </label>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value as VoiceLanguage)}
              className="clinical-input"
            >
              {(Object.keys(LANGUAGE_LABELS) as VoiceLanguage[]).map((code) => (
                <option key={code} value={code}>
                  {LANGUAGE_LABELS[code].name} ({LANGUAGE_LABELS[code].native})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Call Purpose</label>
            <select
              value={purpose}
              onChange={(e) => setPurpose(e.target.value as AICallLog['purpose'])}
              className="clinical-input"
            >
              {PURPOSES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-600">
            Opening Voice Greeting (optional override)
          </label>
          <textarea
            rows={2}
            value={customMessage}
            onChange={(e) => setCustomMessage(e.target.value)}
            placeholder={previewPayload.sarvam.initial_greeting}
            className="clinical-input resize-none"
          />
        </div>

        {!(integrations.sarvamConfigured && integrations.twilioConfigured) && (
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">
              Demo Webhook Outcome (Mock Mode)
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(['Completed', 'No Answer', 'Failed'] as const).map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setSimulateOutcome(opt)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                    simulateOutcome === opt
                      ? opt === 'Completed'
                        ? 'border-emerald-400 bg-emerald-50 text-emerald-800'
                        : opt === 'No Answer'
                        ? 'border-amber-400 bg-amber-50 text-amber-800'
                        : 'border-rose-400 bg-rose-50 text-rose-800'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* JSON payload inspector */}
        <div className="rounded-xl border border-slate-200 overflow-hidden">
          <button
            type="button"
            onClick={() => setShowPayload((v) => !v)}
            className="flex w-full items-center justify-between bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            <span className="flex items-center gap-2">
              <Code2 className="h-3.5 w-3.5 text-slate-500" />
              Live Sarvam AI + Twilio JSON Payload
            </span>
            <span className="text-teal-600">{showPayload ? 'Hide' : 'Show'}</span>
          </button>
          {showPayload && (
            <pre className="max-h-44 overflow-auto bg-slate-900 p-3.5 text-[11px] leading-relaxed text-sky-200">
              {JSON.stringify(
                {
                  sarvam: previewPayload.sarvam,
                  twilio: previewPayload.twilio,
                  metadata: previewPayload.metadata,
                },
                null,
                2
              )}
            </pre>
          )}
        </div>

        {/* Result transcript box */}
        {lastResult && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-sm font-semibold text-emerald-800">
                <CheckCircle2 className="h-4 w-4" />
                Call Logged: {lastResult.status} ({lastResult.mode.toUpperCase()})
              </span>
              <code className="text-[11px] text-emerald-700">{lastResult.callSid}</code>
            </div>
            <pre className="whitespace-pre-wrap rounded-lg bg-white/90 p-3 font-sans text-xs leading-relaxed text-slate-700 border border-emerald-100">
              {lastResult.transcript}
            </pre>
          </div>
        )}

        <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-100">
          <button type="button" onClick={closeAICallModal} className="btn-secondary">
            Close
          </button>
          <button
            type="button"
            onClick={handleDispatch}
            disabled={calling}
            className="btn-primary"
          >
            {calling ? <Loader2 className="h-4 w-4 animate-spin" /> : <PhoneCall className="h-4 w-4" />}
            {calling ? 'Dispatching AI Call...' : 'Trigger AI Voice Call'}
          </button>
        </div>
      </div>
    </Modal>
  );
}
