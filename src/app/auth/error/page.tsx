import Link from 'next/link';
import { AlertTriangle, ArrowLeft, HeartPulse } from 'lucide-react';

export default async function AuthErrorPage({
  searchParams,
}: {
  searchParams: Promise<{ reason?: string }>;
}) {
  const params = await searchParams;
  const reasonMap: Record<string, string> = {
    invalid_or_expired_link:
      'Your verification or password reset link is invalid or has expired. Please request a new one.',
    oauth_callback_failed:
      'We could not complete your sign-in session. Please try signing in again.',
  };
  const message =
    (params.reason && reasonMap[params.reason]) ||
    'Something went wrong during authentication. Please try again.';

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-50 via-white to-teal-50/40 p-6">
      <div className="clinical-card w-full max-w-md p-8 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
          <AlertTriangle className="h-6 w-6" />
        </div>
        <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700">
          <HeartPulse className="h-3.5 w-3.5" />
          MedPulse Auth
        </div>
        <h1 className="mt-2 text-xl font-bold text-slate-900">Authentication Error</h1>
        <p className="mt-2 text-sm text-slate-600">{message}</p>
        <div className="mt-6 flex flex-col gap-2">
          <Link href="/login" className="btn-primary w-full">
            <ArrowLeft className="h-4 w-4" />
            Back to Sign In
          </Link>
          <Link href="/signup" className="btn-secondary w-full">
            Create a New Account
          </Link>
        </div>
      </div>
    </div>
  );
}
