import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { isStrictAuthEnabled } from '@/lib/supabase/auth-helpers';

/**
 * Defense-in-depth server-side auth gate wrapping all protected portal routes.
 * Enforced when NEXT_PUBLIC_STRICT_AUTH=true.
 */
export default async function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  if (isStrictAuthEnabled()) {
    const supabase = await createClient();
    if (supabase) {
      const { data, error } = await supabase.auth.getClaims();
      if (error || !data?.claims?.sub) {
        redirect('/login');
      }
    }
  }

  return <>{children}</>;
}
