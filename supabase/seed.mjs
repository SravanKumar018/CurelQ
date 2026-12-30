import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';
import { createClient } from '@supabase/supabase-js';

const cwd = process.cwd();
const envPath = path.join(cwd, '.env.local');
if (!fs.existsSync(envPath)) {
  throw new Error('Missing .env.local — copy .env.local.example and fill in Supabase keys first.');
}

const envRaw = fs.readFileSync(envPath, 'utf8');
const env = Object.fromEntries(
  envRaw
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith('#') && l.includes('='))
    .map((l) => {
      const idx = l.indexOf('=');
      return [l.slice(0, idx).trim(), l.slice(idx + 1).trim()];
    })
);

const url = env.NEXT_PUBLIC_SUPABASE_URL;
const key =
  env.SUPABASE_SERVICE_ROLE_KEY ||
  env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!url || !key) {
  throw new Error('Missing NEXT_PUBLIC_SUPABASE_URL or Supabase API key in .env.local');
}

const mockSource = fs.readFileSync(path.join(cwd, 'src/data/mockData.ts'), 'utf8');
const compiled = ts.transpileModule(mockSource, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
}).outputText;

const mod = { exports: {} };
new Function('exports', 'require', 'module', compiled)(mod.exports, () => ({}), mod);
const mock = mod.exports;

const mapping = [
  ['patients', mock.INITIAL_PATIENTS, (x) => ({ mrn: x.mrn, name: x.name, triage_status: x.triageStatus })],
  ['doctors', mock.INITIAL_DOCTORS, (x) => ({ name: x.name, department: x.department, status: x.status })],
  ['nurses', mock.INITIAL_NURSES, (x) => ({ name: x.name, ward: x.ward, status: x.status })],
  ['appointments', mock.INITIAL_APPOINTMENTS, (x) => ({ patient_id: x.patientId, doctor_id: x.doctorId, date: x.date, status: x.status })],
  ['vitals', mock.INITIAL_VITALS, (x) => ({ patient_id: x.patientId, recorded_at: x.recordedAt })],
  ['prescriptions', mock.INITIAL_PRESCRIPTIONS, (x) => ({ patient_id: x.patientId, status: x.status })],
  ['lab_reports', mock.INITIAL_LAB_REPORTS, (x) => ({ patient_id: x.patientId, status: x.status })],
  ['beds', mock.INITIAL_BEDS, (x) => ({ ward: x.ward, status: x.status })],
  ['nurse_tasks', mock.INITIAL_NURSE_TASKS, (x) => ({ patient_id: x.patientId ?? null, completed: Boolean(x.completed) })],
  ['handovers', mock.INITIAL_HANDOVERS, (x) => ({ patient_id: x.patientId, status: x.status })],
  ['payments', mock.INITIAL_PAYMENTS, (x) => ({ patient_id: x.patientId, status: x.status })],
  ['ai_calls', mock.INITIAL_AI_CALLS, (x) => ({ call_sid: x.callSid, patient_id: x.patientId, status: x.status })],
  ['webhook_events', mock.INITIAL_WEBHOOKS, (x) => ({ call_sid: x.callSid, status: x.status })],
  ['audit_logs', mock.INITIAL_AUDIT_LOGS, (x) => ({ category: x.category })],
  ['chat_messages', mock.INITIAL_CHAT_MESSAGES, (x) => ({ channel: x.channel })],
];

const sb = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });

let total = 0;
for (const [table, items, extraFn] of mapping) {
  const rows = items.map((item) => ({ id: item.id, ...extraFn(item), data: item }));
  const { error } = await sb.from(table).upsert(rows, { onConflict: 'id' });
  if (error) {
    console.error('ERROR', table, error.message);
    process.exit(1);
  }
  console.log('SEEDED', table, rows.length);
  total += rows.length;
}
console.log('TOTAL_ROWS_SEEDED:', total);
