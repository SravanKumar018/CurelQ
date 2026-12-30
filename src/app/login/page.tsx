'use client';

import { Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  Activity,
  ArrowRight,
  BedDouble,
  Eye,
  EyeOff,
  HeartPulse,
  Loader2,
  Lock,
  Mail,
  PhoneCall,
  ShieldCheck,
  Stethoscope,
  User,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import {
  getRoleFromClaims,
  getSafeNextPath,
  isStrictAuthEnabled,
  ROLE_HOME_PATHS,
} from '@/lib/supabase/auth-helpers';
import type { UserRole } from '@/types';

const QUICK_PORTALS: { role: UserRole; label: string; href: string; icon: typeof User }[] = [
  { role: 'patient', label: 'Patient', href: '/patient', icon: User },
  { role: 'doctor', label: 'Doctor', href: '/doctor', icon: Stethoscope },
  { role: 'nurse', label: 'Nurse', href: '/nurse', icon: BedDouble },
  { role: 'admin', label: 'Admin', href: '/admin', icon: ShieldCheck },
];

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextParam = searchParams.get('next');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [magicSent, setMagicSent] = useState(false);

  const handlePasswordSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMagicSent(false);
    setLoading(true);

    try {
      const supabase = createClient();
      if (!supabase) {
        setError('Supabase is not configured. Check NEXT_PUBLIC_SUPABASE_URL in .env.local.');
        return;
      }

      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (signInError) {
        setError(signInError.message);
        return;
      }

      const { data: claimsData } = await supabase.auth.getClaims();
      const role = getRoleFromClaims(claimsData?.claims as Record<string, unknown> | undefined);
      const target = getSafeNextPath(nextParam, ROLE_HOME_PATHS[role]);

      router.replace(target);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in right now.');
    } finally {
      setLoading(false);
    }
  };

  const handleMagicLink = async () => {
    if (!email.trim()) {
      setError('Enter your email address first to receive a magic sign-in link.');
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const supabase = createClient();
      if (!supabase) {
        setError('Supabase is not configured.');
        return;
      }
      const { error: otpError } = await supabase.auth.signInWithOtp({
        email: email.trim(),
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback`,
        },
      });
      if (otpError) {
        setError(otpError.message);
        return;
      }
      setMagicSent(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-teal-50/50">
      <div className="mx-auto grid min-h-screen max-w-6xl grid-cols-1 items-center gap-10 px-6 py-10 lg:grid-cols-12">
        {/* Left brand panel */}
        <div className="lg:col-span-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-teal-200 bg-teal-50 px-3 py-1 text-xs font-medium text-teal-800">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Protected by Supabase Auth & SSR Cookies
          </div>

          <div className="mt-6 flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-600 text-white shadow-sm">
              <HeartPulse className="h-7 w-7" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">MedPulse CRM</h1>
              <p className="text-sm text-slate-500">Hospital Management & Multilingual AI Voice</p>
            </div>
          </div>

          <h2 className="mt-8 text-3xl font-bold leading-tight tracking-tight text-slate-900 sm:text-4xl">
            Secure, role-based access to{' '}
            <span className="text-teal-600">every clinical portal.</span>
          </h2>
          <p className="mt-4 max-w-lg text-base text-slate-600">
            Authenticated via <strong>Supabase Auth</strong> with verified JWT claims, SSR session
            refresh, and role-scoped portals for Patients, Doctors, Nurses, and Administrators.
          </p>

          <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3">
            <div className="clinical-card p-3.5">
              <div className="flex items-center gap-2 text-teal-600">
                <Activity className="h-4 w-4" />
                <span className="text-xs font-semibold uppercase tracking-wide">4 Portals</span>
              </div>
              <p className="mt-1 text-sm font-medium text-slate-800">Protected Routes</p>
            </div>
            <div className="clinical-card p-3.5">
              <div className="flex items-center gap-2 text-sky-600">
                <PhoneCall className="h-4 w-4" />
                <span className="text-xs font-semibold uppercase tracking-wide">7 Languages</span>
              </div>
              <p className="mt-1 text-sm font-medium text-slate-800">Sarvam AI Voice</p>
            </div>
            <div className="clinical-card col-span-2 p-3.5 sm:col-span-1">
              <div className="flex items-center gap-2 text-emerald-600">
                <ShieldCheck className="h-4 w-4" />
                <span className="text-xs font-semibold uppercase tracking-wide">JWT Claims</span>
              </div>
              <p className="mt-1 text-sm font-medium text-slate-800">RLS Enforced</p>
            </div>
          </div>
        </div>

        {/* Right sign-in card */}
        <div className="lg:col-span-6 flex justify-center lg:justify-end">
          <div className="clinical-card w-full max-w-md p-7 shadow-elevated">
            <h3 className="text-xl font-bold text-slate-900">Sign in to MedPulse</h3>
            <p className="mt-1 text-sm text-slate-500">
              Use your registered hospital or patient account credentials.
            </p>

            {error && (
              <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
                {error}
              </div>
            )}

            {magicSent && (
              <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-800">
                Magic sign-in link sent to <strong>{email}</strong>. Check your inbox!
              </div>
            )}

            <form onSubmit={handlePasswordSignIn} className="mt-5 space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@medpulse.health"
                    autoComplete="email"
                    className="clinical-input pl-9"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Password</label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    className="clinical-input pl-9 pr-10"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-2.5 top-2 rounded p-0.5 text-slate-400 hover:text-slate-600"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <button type="submit" disabled={loading} className="btn-primary w-full py-2.5">
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <>
                    Sign In
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>

            <div className="my-4 flex items-center gap-3 text-xs text-slate-400">
              <div className="h-px flex-1 bg-slate-200" />
              <span>OR</span>
              <div className="h-px flex-1 bg-slate-200" />
            </div>

            <button
              type="button"
              onClick={handleMagicLink}
              disabled={loading}
              className="btn-secondary w-full py-2 text-xs"
            >
              <Mail className="h-3.5 w-3.5 text-teal-600" />
              Email Me a One-Click Sign-In Link
            </button>

            <p className="mt-5 text-center text-xs text-slate-500">
              Don&apos;t have an account?{' '}
              <Link href="/signup" className="font-semibold text-teal-600 hover:underline">
                Create patient account
              </Link>
            </p>

            {!isStrictAuthEnabled() && (
              <div className="mt-5 rounded-xl border border-teal-200 bg-teal-50/60 p-3.5">
                <p className="mb-2 text-center text-[11px] font-semibold uppercase tracking-wide text-teal-800">
                  Direct Portal Access (Demo Mode)
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {QUICK_PORTALS.map((portal) => {
                    const Icon = portal.icon;
                    return (
                      <Link
                        key={portal.role}
                        href={portal.href}
                        className="flex items-center justify-center gap-1.5 rounded-lg border border-teal-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-teal-400 hover:bg-teal-50 hover:text-teal-700"
                      >
                        <Icon className="h-3.5 w-3.5 text-teal-600" />
                        {portal.label} Portal
                      </Link>
                    );
                  })}
                </div>
              </div>
            )}

            <p className="mt-3 text-center text-[11px] text-slate-400">
              Set <code className="font-mono">NEXT_PUBLIC_STRICT_AUTH=true</code> in env to enforce
              strict <code className="font-mono">app_metadata</code> role gating.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-50" />}>
      <LoginFormContent />
    </Suspense>
  );
}
