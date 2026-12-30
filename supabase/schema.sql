-- =============================================================================
-- MedPulse Medical CRM — Supabase (PostgreSQL) Schema
-- Run this entire script in: Supabase Dashboard -> SQL Editor -> New Query
-- =============================================================================

-- Enable UUID helper if needed
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Helper trigger to auto-maintain updated_at timestamps
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- Macro-style uniform document + indexed column pattern for clean 1:1 sync
-- with TypeScript models across Patient, Doctor, Nurse & Admin portals.

CREATE TABLE IF NOT EXISTS public.patients (
  id TEXT PRIMARY KEY,
  mrn TEXT,
  name TEXT,
  triage_status TEXT,
  data JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.doctors (
  id TEXT PRIMARY KEY,
  name TEXT,
  department TEXT,
  status TEXT,
  data JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.nurses (
  id TEXT PRIMARY KEY,
  name TEXT,
  ward TEXT,
  status TEXT,
  data JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.appointments (
  id TEXT PRIMARY KEY,
  patient_id TEXT,
  doctor_id TEXT,
  date TEXT,
  status TEXT,
  data JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.vitals (
  id TEXT PRIMARY KEY,
  patient_id TEXT,
  recorded_at TEXT,
  data JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.prescriptions (
  id TEXT PRIMARY KEY,
  patient_id TEXT,
  status TEXT,
  data JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.lab_reports (
  id TEXT PRIMARY KEY,
  patient_id TEXT,
  status TEXT,
  data JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.beds (
  id TEXT PRIMARY KEY,
  ward TEXT,
  status TEXT,
  data JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.nurse_tasks (
  id TEXT PRIMARY KEY,
  patient_id TEXT,
  completed BOOLEAN DEFAULT FALSE,
  data JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.handovers (
  id TEXT PRIMARY KEY,
  patient_id TEXT,
  status TEXT,
  data JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.payments (
  id TEXT PRIMARY KEY,
  patient_id TEXT,
  status TEXT,
  data JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.ai_calls (
  id TEXT PRIMARY KEY,
  call_sid TEXT,
  patient_id TEXT,
  status TEXT,
  data JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.webhook_events (
  id TEXT PRIMARY KEY,
  call_sid TEXT,
  status TEXT,
  data JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.audit_logs (
  id TEXT PRIMARY KEY,
  category TEXT,
  data JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.chat_messages (
  id TEXT PRIMARY KEY,
  channel TEXT,
  data JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes for fast portal queries
CREATE INDEX IF NOT EXISTS idx_appointments_patient ON public.appointments(patient_id);
CREATE INDEX IF NOT EXISTS idx_appointments_date ON public.appointments(date);
CREATE INDEX IF NOT EXISTS idx_vitals_patient ON public.vitals(patient_id);
CREATE INDEX IF NOT EXISTS idx_prescriptions_patient ON public.prescriptions(patient_id);
CREATE INDEX IF NOT EXISTS idx_lab_reports_patient ON public.lab_reports(patient_id);
CREATE INDEX IF NOT EXISTS idx_ai_calls_sid ON public.ai_calls(call_sid);
CREATE INDEX IF NOT EXISTS idx_webhooks_sid ON public.webhook_events(call_sid);
CREATE INDEX IF NOT EXISTS idx_chat_channel ON public.chat_messages(channel);

-- Attach updated_at triggers
DO $$
DECLARE
  tbl TEXT;
BEGIN
  FOREACH tbl IN ARRAY ARRAY[
    'patients','doctors','nurses','appointments','vitals','prescriptions',
    'lab_reports','beds','nurse_tasks','handovers','payments','ai_calls',
    'webhook_events','audit_logs','chat_messages'
  ] LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS trg_%I_updated_at ON public.%I;', tbl, tbl);
    EXECUTE format(
      'CREATE TRIGGER trg_%I_updated_at BEFORE UPDATE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();',
      tbl, tbl
    );
  END LOOP;
END $$;

-- =============================================================================
-- Row Level Security (RLS)
-- NOTE: Policies below allow fast hackathon/demo access using the anon key.
-- For production HIPAA/clinical deployment, restrict policies to auth.uid()
-- and custom JWT role claims (patient/doctor/nurse/admin).
-- =============================================================================
DO $$
DECLARE
  tbl TEXT;
BEGIN
  FOREACH tbl IN ARRAY ARRAY[
    'patients','doctors','nurses','appointments','vitals','prescriptions',
    'lab_reports','beds','nurse_tasks','handovers','payments','ai_calls',
    'webhook_events','audit_logs','chat_messages'
  ] LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY;', tbl);
    EXECUTE format('DROP POLICY IF EXISTS "demo_public_read_%I" ON public.%I;', tbl, tbl);
    EXECUTE format('DROP POLICY IF EXISTS "demo_public_write_%I" ON public.%I;', tbl, tbl);
    EXECUTE format('DROP POLICY IF EXISTS "demo_public_insert_%I" ON public.%I;', tbl, tbl);
    EXECUTE format('DROP POLICY IF EXISTS "demo_public_update_%I" ON public.%I;', tbl, tbl);
    EXECUTE format('DROP POLICY IF EXISTS "demo_public_delete_%I" ON public.%I;', tbl, tbl);
    EXECUTE format('CREATE POLICY "demo_public_read_%I" ON public.%I FOR SELECT TO anon, authenticated USING (true);', tbl, tbl);
    EXECUTE format('CREATE POLICY "demo_public_insert_%I" ON public.%I FOR INSERT TO anon, authenticated WITH CHECK (true);', tbl, tbl);
    EXECUTE format('CREATE POLICY "demo_public_update_%I" ON public.%I FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);', tbl, tbl);
    EXECUTE format('CREATE POLICY "demo_public_delete_%I" ON public.%I FOR DELETE TO anon, authenticated USING (true);', tbl, tbl);
  END LOOP;
END $$;
