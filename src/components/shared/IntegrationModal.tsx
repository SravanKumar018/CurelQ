'use client';

import { useState } from 'react';
import {
  CheckCircle2,
  CloudUpload,
  Copy,
  Database,
  Loader2,
  PhoneCall,
  Radio,
  Sparkles,
} from 'lucide-react';
import { Modal } from './Modal';
import { useHospital } from '@/context/HospitalContext';

const ENV_TEMPLATE = `# Copy to .env.local in project root and restart dev server
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Supabase (Primary PostgreSQL Database)
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

# Sarvam AI (Multilingual Voice Agent)
SARVAM_API_KEY=your_sarvam_api_key

# Twilio Telephony (Incoming & Outgoing Calls)
TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
TWILIO_AUTH_TOKEN=your_twilio_auth_token
TWILIO_PHONE_NUMBER=+15005550006

# Optional Firebase fallback
NEXT_PUBLIC_FIREBASE_API_KEY=your_firebase_api_key
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-project-id`;

export function IntegrationModal() {
  const { settingsOpen, setSettingsOpen, integrations, syncDemoDataToSupabase, pushToast } =
    useHospital();
  const [syncing, setSyncing] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(ENV_TEMPLATE);
      pushToast({ title: '.env.local template copied', variant: 'success' });
    } catch {
      pushToast({ title: 'Copy failed — select text manually', variant: 'warning' });
    }
  };

  const handleSeedSupabase = async () => {
    setSyncing(true);
    try {
      await syncDemoDataToSupabase();
    } finally {
      setSyncing(false);
    }
  };

  return (
    <Modal
      open={settingsOpen}
      onClose={() => setSettingsOpen(false)}
      title="Integrations & Supabase Connection"
      subtitle="Connect Supabase PostgreSQL, Sarvam AI, and Twilio via .env.local — or run in Local Demo Mode."
      size="lg"
    >
      <div className="space-y-5">
        {/* Live status cards */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            {
              title: 'Supabase DB',
              desc: '15 Postgres tables',
              connected: integrations.supabaseConfigured,
              icon: Database,
            },
            {
              title: 'Firebase',
              desc: 'Optional fallback',
              connected: integrations.firebaseConfigured,
              icon: Database,
            },
            {
              title: 'Sarvam AI',
              desc: '7 Voice Languages',
              connected: integrations.sarvamConfigured,
              icon: Sparkles,
            },
            {
              title: 'Twilio',
              desc: 'Voice + Webhooks',
              connected: integrations.twilioConfigured,
              icon: PhoneCall,
            },
          ].map((svc) => {
            const Icon = svc.icon;
            return (
              <div
                key={svc.title}
                className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5"
              >
                <div className="flex items-center justify-between">
                  <Icon className="h-4 w-4 text-teal-600" />
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                      svc.connected
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {svc.connected ? 'Connected' : 'Fallback'}
                  </span>
                </div>
                <p className="mt-2 text-sm font-semibold text-slate-900">{svc.title}</p>
                <p className="text-xs text-slate-500">{svc.desc}</p>
              </div>
            );
          })}
        </div>

        {/* Supabase quick setup card */}
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-4 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="flex items-center gap-2 text-sm font-semibold text-emerald-900">
              <Database className="h-4 w-4 text-emerald-600" />
              Supabase Setup (3 Quick Steps)
            </span>
            <button
              type="button"
              onClick={handleSeedSupabase}
              disabled={!integrations.supabaseConfigured || syncing}
              className="btn-primary py-1.5 text-xs"
            >
              {syncing ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <CloudUpload className="h-3.5 w-3.5" />
              )}
              {syncing ? 'Syncing...' : 'Seed Demo Data to Supabase'}
            </button>
          </div>
          <ol className="list-decimal space-y-1 pl-5 text-xs text-emerald-900/90">
            <li>
              Paste <code className="rounded bg-white px-1 py-0.5 font-mono">supabase/schema.sql</code>{' '}
              into your Supabase Dashboard → <strong>SQL Editor</strong> and click <strong>Run</strong>.
            </li>
            <li>
              Add your Project URL, Anon Key, and Service Role Key to{' '}
              <code className="rounded bg-white px-1 py-0.5 font-mono">.env.local</code> and restart{' '}
              <code className="rounded bg-white px-1 py-0.5 font-mono">npm run dev</code>.
            </li>
            <li>
              Click <strong>Seed Demo Data to Supabase</strong> above to upload all 24 patients, doctors,
              nurses, labs, vitals, beds, payments & AI call logs in one click.
            </li>
          </ol>
        </div>

        {/* Webhook endpoints */}
        <div className="rounded-xl border border-teal-200 bg-teal-50/60 p-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-teal-900">
            <Radio className="h-4 w-4 text-teal-600" />
            Ready Backend API Routes
          </div>
          <ul className="mt-2 space-y-1.5 text-xs text-teal-800">
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-3.5 w-3.5 text-teal-600" />
              <code className="rounded bg-white px-1.5 py-0.5 font-mono">POST /api/ai-call</code>
              <span>Builds Sarvam AI prompt + triggers Twilio outbound call</span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-3.5 w-3.5 text-teal-600" />
              <code className="rounded bg-white px-1.5 py-0.5 font-mono">POST /api/webhooks/twilio</code>
              <span>Logs Twilio callbacks to memory & Supabase <code>webhook_events</code></span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-3.5 w-3.5 text-teal-600" />
              <code className="rounded bg-white px-1.5 py-0.5 font-mono">POST /api/twilio/incoming</code>
              <span>Returns multilingual TwiML greeting for inbound calls</span>
            </li>
          </ul>
        </div>

        {/* Env code block */}
        <div>
          <div className="mb-2 flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              .env.local Configuration Template
            </p>
            <button type="button" onClick={handleCopy} className="btn-secondary py-1.5 text-xs">
              <Copy className="h-3.5 w-3.5" />
              Copy Template
            </button>
          </div>
          <pre className="overflow-x-auto rounded-xl border border-slate-200 bg-slate-900 p-4 text-[11px] leading-relaxed text-teal-200">
            {ENV_TEMPLATE}
          </pre>
        </div>

        <p className="text-xs text-slate-500">
          Security note: Never commit <code className="font-mono">.env.local</code> to Git. Server
          secrets (<code className="font-mono">SUPABASE_SERVICE_ROLE_KEY</code>,{' '}
          <code className="font-mono">SARVAM_API_KEY</code>,{' '}
          <code className="font-mono">TWILIO_AUTH_TOKEN</code>) are only read inside Next.js API
          routes and are never exposed to the browser.
        </p>
      </div>
    </Modal>
  );
}
