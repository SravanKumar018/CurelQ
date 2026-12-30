'use client';

import { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Globe2,
  PhoneCall,
  PhoneMissed,
  Radio,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { useHospital } from '@/context/HospitalContext';
import { StatCard } from '@/components/shared/StatCard';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { SARVAM_MULTILINGUAL_PROMPTS } from '@/lib/sarvam';
import { formatDateTime, formatDuration, LANGUAGE_LABELS } from '@/lib/utils';
import type { VoiceLanguage } from '@/types';

export function AIVoiceDashboard() {
  const { aiCalls, webhooks, patients, openAICallModal, setSettingsOpen } = useHospital();
  const [activeLang, setActiveLang] = useState<VoiceLanguage>('te-en');
  const [testPatientId, setTestPatientId] = useState(patients[0]?.id || 'PAT-1001');

  const completed = aiCalls.filter((c) => c.status === 'Completed').length;
  const queued = aiCalls.filter((c) => c.status === 'Queued' || c.status === 'In Progress').length;
  const failed = aiCalls.filter((c) => c.status === 'Failed' || c.status === 'No Answer').length;

  const selectedPrompt = SARVAM_MULTILINGUAL_PROMPTS[activeLang];
  const selectedPatient = patients.find((p) => p.id === testPatientId) || patients[0];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            Sarvam AI + Twilio Voice Agent Dashboard
          </h1>
          <p className="text-sm text-slate-500">
            Multilingual appointment calling, webhook event tracking, and zero-cost mock test runner.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => setSettingsOpen(true)} className="btn-secondary">
            API Keys Setup
          </button>
          <button
            type="button"
            onClick={() =>
              openAICallModal({
                patient: selectedPatient,
                defaultLanguage: activeLang,
                defaultPurpose: 'Appointment Reminder',
              })
            }
            className="btn-primary"
          >
            <PhoneCall className="h-4 w-4" />
            Test Call (Mock Mode)
          </button>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Total Calls Today" value={aiCalls.length} icon={PhoneCall} tone="teal" />
        <StatCard label="Completed" value={completed} icon={CheckCircle2} tone="emerald" />
        <StatCard label="Pending / Queue" value={queued} icon={Clock} tone="sky" />
        <StatCard
          label="Failed / No Answer"
          value={failed}
          sublabel="See failure reason below"
          icon={PhoneMissed}
          tone="rose"
        />
      </div>

      {/* Multilingual Sarvam AI Agent Config Panel */}
      <div className="clinical-card p-5 space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Globe2 className="h-4 w-4 text-teal-600" />
              Multilingual Voice Prompt Config (7 Languages)
            </h2>
            <p className="text-xs text-slate-500">
              Covers English, Telugu, Hindi, Tamil, Malayalam, plus mixed Telugu-English & Hindi-English.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <label className="text-xs text-slate-500">Test Patient:</label>
            <select
              value={testPatientId}
              onChange={(e) => setTestPatientId(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700"
            >
              {patients.slice(0, 12).map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({LANGUAGE_LABELS[p.preferredLanguage].short})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {(Object.keys(LANGUAGE_LABELS) as VoiceLanguage[]).map((code) => (
            <button
              key={code}
              type="button"
              onClick={() => setActiveLang(code)}
              className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                activeLang === code
                  ? 'border-teal-600 bg-teal-600 text-white'
                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
              }`}
            >
              {LANGUAGE_LABELS[code].name} ({LANGUAGE_LABELS[code].native})
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-teal-800 flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-teal-600" />
                {selectedPrompt.agentName}
              </span>
              <span className="rounded bg-white px-2 py-0.5 text-[10px] font-mono text-slate-600 border border-slate-200">
                {selectedPrompt.sarvamModel} • voice: {selectedPrompt.voiceSpeaker}
              </span>
            </div>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 pt-1">
              System Prompt
            </p>
            <p className="text-xs leading-relaxed text-slate-700">{selectedPrompt.systemPrompt}</p>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 pt-1">
              Opening Greeting
            </p>
            <p className="rounded-lg border border-teal-200 bg-teal-50/70 p-2.5 text-xs text-teal-900">
              {selectedPrompt.greeting}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-900 p-4 text-xs text-sky-100 flex flex-col justify-between">
            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="font-semibold text-teal-300 flex items-center gap-1.5">
                  <Radio className="h-3.5 w-3.5" />
                  Webhook Endpoint Active
                </span>
                <code className="rounded bg-slate-800 px-2 py-0.5 text-[10px] text-emerald-300">
                  POST /api/webhooks/twilio
                </code>
              </div>
              <pre className="whitespace-pre-wrap font-mono text-[11px] leading-relaxed text-slate-200">
                {selectedPrompt.sampleTranscript
                  .replaceAll('{patientName}', selectedPatient.name)
                  .replaceAll('{purpose}', 'appointment reminder')
                  .replaceAll('{doctorName}', selectedPatient.assignedDoctorName)}
              </pre>
            </div>
            <button
              type="button"
              onClick={() =>
                openAICallModal({
                  patient: selectedPatient,
                  defaultLanguage: activeLang,
                })
              }
              className="mt-4 btn-primary w-full py-2 text-xs"
            >
              <PhoneCall className="h-3.5 w-3.5" />
              Dispatch Test Call to {selectedPatient.name} ({LANGUAGE_LABELS[activeLang].short})
            </button>
          </div>
        </div>
      </div>

      {/* Webhook Event Log */}
      <div className="clinical-card overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-3.5">
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              Webhook Event Log (<code className="font-mono text-xs text-teal-700">/api/webhooks/twilio</code>)
            </h2>
            <p className="text-xs text-slate-500">
              Real-time status callbacks (Completed / Failed / No Answer) with exact failure reasons.
            </p>
          </div>
          <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 border border-emerald-200">
            {webhooks.length} Events Logged
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 font-semibold uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3">Call SID / Event</th>
                <th className="px-4 py-3">Patient & Phone</th>
                <th className="px-4 py-3">Provider</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Exact Failure Reason</th>
                <th className="px-4 py-3 text-right">Received</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {webhooks.map((wh) => (
                <tr key={wh.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3">
                    <p className="font-mono text-[11px] font-semibold text-slate-800">
                      {wh.callSid.slice(0, 18)}...
                    </p>
                    <p className="text-[11px] text-slate-400">{wh.eventType}</p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-slate-900">{wh.patientName}</p>
                    <p className="text-[11px] text-slate-500">{wh.phone}</p>
                  </td>
                  <td className="px-4 py-3 font-medium text-slate-700">{wh.provider}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={wh.status} dot />
                  </td>
                  <td className="px-4 py-3 max-w-xs">
                    {wh.failureReason ? (
                      <span className="inline-flex items-start gap-1 text-rose-700 font-medium">
                        <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                        {wh.failureReason}
                      </span>
                    ) : (
                      <span className="text-emerald-600">— Delivered cleanly (HTTP {wh.httpStatus})</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right text-slate-500 whitespace-nowrap">
                    {formatDateTime(wh.receivedAt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* All AI Calls Queue Table */}
      <div className="clinical-card overflow-hidden">
        <div className="border-b border-slate-100 px-5 py-3.5">
          <h2 className="text-sm font-bold text-slate-900">Recent AI Call Logs ({aiCalls.length})</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 font-semibold uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3">Patient</th>
                <th className="px-4 py-3">Direction & Language</th>
                <th className="px-4 py-3">Purpose</th>
                <th className="px-4 py-3">Duration</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Transcript Snippet</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {aiCalls.map((call) => (
                <tr key={call.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3">
                    <p className="font-semibold text-slate-900">{call.patientName}</p>
                    <p className="text-[11px] text-slate-500">{call.phone}</p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-slate-800">{call.direction}</p>
                    <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600">
                      {LANGUAGE_LABELS[call.language].name}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-700">{call.purpose}</td>
                  <td className="px-4 py-3 text-slate-600">{formatDuration(call.durationSec)}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={call.status} dot />
                  </td>
                  <td className="px-4 py-3 max-w-xs truncate text-slate-500">
                    {call.failureReason || call.transcript.replace(/\n/g, ' ')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
