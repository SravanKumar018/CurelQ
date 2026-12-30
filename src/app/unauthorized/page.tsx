import Link from 'next/link';
import { ArrowRight, ShieldAlert } from 'lucide-react';
import { isValidRole, ROLE_HOME_PATHS } from '@/lib/supabase/auth-helpers';

export default async function UnauthorizedPage({
  searchParams,
}: {
  searchParams: Promise<{ required?: string; current?: string }>;
}) {
  const params = await searchParams;
  const currentRole = isValidRole(params.current) ? params.current : 'patient';
  const requiredRole = isValidRole(params.required) ? params.required : 'admin';
  const homeHref = ROLE_HOME_PATHS[currentRole];

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-50 via-white to-amber-50/40 p-6">
      <div className="clinical-card w-full max-w-md p-8 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
          <ShieldAlert className="h-6 w-6" />
        </div>
        <h1 className="mt-4 text-xl font-bold text-slate-900">Access Restricted</h1>
        <p className="mt-2 text-sm text-slate-600">
          This portal requires the <strong className="capitalize">{requiredRole}</strong> role.
          Your account is currently assigned the{' '}
          <strong className="capitalize">{currentRole}</strong> role.
        </p>
        <p className="mt-2 text-xs text-slate-500">
          Contact a hospital administrator to update your role claim in Supabase Auth{' '}
          <code className="rounded bg-slate-100 px-1 py-0.5 font-mono">app_metadata</code>.
        </p>
        <div className="mt-6 flex flex-col gap-2">
          <Link href={homeHref} className="btn-primary w-full">
            Go to My {currentRole.charAt(0).toUpperCase() + currentRole.slice(1)} Portal
            <ArrowRight className="h-4 w-4" />
          </Link>
          <form action="/auth/signout" method="POST">
            <button type="submit" className="btn-secondary w-full">
              Sign Out & Switch Account
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
