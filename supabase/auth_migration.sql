-- =============================================================================
-- MedPulse Medical CRM — Supabase Auth, Profiles & Role-Based RLS Migration
-- Run this script in: Supabase Dashboard -> SQL Editor -> New Query
-- =============================================================================

-- 1. User Profiles table linked 1:1 to auth.users
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT,
  full_name TEXT,
  role TEXT NOT NULL DEFAULT 'patient'
    CHECK (role IN ('patient', 'doctor', 'nurse', 'admin')),
  department TEXT,
  phone TEXT,
  avatar_initials TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_profiles_role ON public.profiles(role);

-- Auto-update updated_at
DROP TRIGGER IF EXISTS trg_profiles_updated_at ON public.profiles;
CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 2. Enable RLS on profiles (strict ownership + no self-role-escalation)
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
GRANT SELECT, UPDATE ON public.profiles TO authenticated;

DROP POLICY IF EXISTS "profiles_select_own_or_admin" ON public.profiles;
CREATE POLICY "profiles_select_own_or_admin"
  ON public.profiles
  FOR SELECT
  TO authenticated
  USING (
    (SELECT auth.uid()) = id
    OR ((SELECT auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
  );

DROP POLICY IF EXISTS "profiles_update_own_safe" ON public.profiles;
CREATE POLICY "profiles_update_own_safe"
  ON public.profiles
  FOR UPDATE
  TO authenticated
  USING ((SELECT auth.uid()) = id)
  WITH CHECK (
    (SELECT auth.uid()) = id
    -- Prevent users from modifying their own role column
    AND role = (SELECT p.role FROM public.profiles p WHERE p.id = (SELECT auth.uid()))
  );

DROP POLICY IF EXISTS "profiles_admin_manage" ON public.profiles;
CREATE POLICY "profiles_admin_manage"
  ON public.profiles
  FOR ALL
  TO authenticated
  USING (((SELECT auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin')
  WITH CHECK (((SELECT auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

-- 3. Auto-create profile row on signup
-- SECURITY: Reads role ONLY from raw_app_meta_data (admin-controlled),
-- NEVER from raw_user_meta_data (user-editable). Defaults every new signup to 'patient'.
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  assigned_role TEXT;
  display_name TEXT;
  initials TEXT;
BEGIN
  assigned_role := COALESCE(NEW.raw_app_meta_data ->> 'role', 'patient');
  IF assigned_role NOT IN ('patient', 'doctor', 'nurse', 'admin') THEN
    assigned_role := 'patient';
  END IF;

  display_name := COALESCE(
    NULLIF(TRIM(NEW.raw_user_meta_data ->> 'full_name'), ''),
    SPLIT_PART(NEW.email, '@', 1)
  );

  initials := UPPER(LEFT(display_name, 2));

  INSERT INTO public.profiles (id, email, full_name, role, avatar_initials)
  VALUES (NEW.id, NEW.email, display_name, assigned_role, initials)
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
END;
$$;

-- Trigger functions should not be callable directly via PostgREST RPC
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 4. Tighten clinical table RLS to require authenticated users
-- (Uses TO authenticated + app_metadata.role claim — never auth.role() or user_metadata)
DO $$
DECLARE
  tbl TEXT;
BEGIN
  FOREACH tbl IN ARRAY ARRAY[
    'patients','doctors','nurses','appointments','vitals','prescriptions',
    'lab_reports','beds','nurse_tasks','handovers','payments','ai_calls',
    'webhook_events','audit_logs','chat_messages'
  ] LOOP
    -- Remove permissive anonymous demo policies
    EXECUTE format('DROP POLICY IF EXISTS "demo_public_read_%I" ON public.%I;', tbl, tbl);
    EXECUTE format('DROP POLICY IF EXISTS "demo_public_insert_%I" ON public.%I;', tbl, tbl);
    EXECUTE format('DROP POLICY IF EXISTS "demo_public_update_%I" ON public.%I;', tbl, tbl);
    EXECUTE format('DROP POLICY IF EXISTS "demo_public_delete_%I" ON public.%I;', tbl, tbl);
    EXECUTE format('DROP POLICY IF EXISTS "demo_public_write_%I" ON public.%I;', tbl, tbl);

    -- Revoke anonymous access; authenticated users & service_role keep access
    EXECUTE format('REVOKE ALL ON public.%I FROM anon;', tbl);
    EXECUTE format('GRANT SELECT, INSERT, UPDATE, DELETE ON public.%I TO authenticated;', tbl);

    -- Clinical/Admin/Staff authenticated read policy
    EXECUTE format('DROP POLICY IF EXISTS "auth_read_%I" ON public.%I;', tbl, tbl);
    EXECUTE format(
      'CREATE POLICY "auth_read_%I" ON public.%I FOR SELECT TO authenticated USING (
        ((SELECT auth.jwt()) -> ''app_metadata'' ->> ''role'') IN (''admin'', ''doctor'', ''nurse'')
        OR (
          %L IN (''patients'', ''appointments'', ''vitals'', ''prescriptions'', ''lab_reports'', ''doctors'', ''nurses'')
        )
      );',
      tbl, tbl, tbl
    );

    -- Write policy restricted to staff/admin (admins full access; doctors/nurses operational tables)
    EXECUTE format('DROP POLICY IF EXISTS "auth_write_%I" ON public.%I;', tbl, tbl);
    EXECUTE format(
      'CREATE POLICY "auth_write_%I" ON public.%I FOR INSERT TO authenticated WITH CHECK (
        ((SELECT auth.jwt()) -> ''app_metadata'' ->> ''role'') IN (''admin'', ''doctor'', ''nurse'')
        OR (%L = ''appointments'')
      );',
      tbl, tbl, tbl
    );

    EXECUTE format('DROP POLICY IF EXISTS "auth_update_%I" ON public.%I;', tbl, tbl);
    EXECUTE format(
      'CREATE POLICY "auth_update_%I" ON public.%I FOR UPDATE TO authenticated
       USING (((SELECT auth.jwt()) -> ''app_metadata'' ->> ''role'') IN (''admin'', ''doctor'', ''nurse''))
       WITH CHECK (((SELECT auth.jwt()) -> ''app_metadata'' ->> ''role'') IN (''admin'', ''doctor'', ''nurse''));',
      tbl, tbl
    );

    EXECUTE format('DROP POLICY IF EXISTS "auth_delete_%I" ON public.%I;', tbl, tbl);
    EXECUTE format(
      'CREATE POLICY "auth_delete_%I" ON public.%I FOR DELETE TO authenticated
       USING (((SELECT auth.jwt()) -> ''app_metadata'' ->> ''role'') = ''admin'');',
      tbl, tbl
    );
  END LOOP;
END $$;

-- =============================================================================
-- HELPER: Promote an existing user to 'doctor', 'nurse', or 'admin'
-- Run manually in SQL Editor (replace email and desired role):
-- =============================================================================
-- UPDATE auth.users
-- SET raw_app_meta_data = COALESCE(raw_app_meta_data, '{}'::jsonb) || '{"role": "admin"}'::jsonb
-- WHERE email = 'you@medpulse.health';
--
-- UPDATE public.profiles
-- SET role = 'admin'
-- WHERE email = 'you@medpulse.health';
--
-- Note: After updating app_metadata, the user must sign out and sign back in
-- (or refresh their token) for the new role claim to appear in their JWT.
