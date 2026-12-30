import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';

/**
 * Defense-in-depth server-side auth gate wrapping all protected portal routes.
 * Even if a request bypasses middleware, Server Components re-verify claims here.
 */
export default async function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();

  if (supabase) {
    const { data, error } = await supabase.auth.getClaims();
    if (error || !data?.claims?.sub) {
      redirect('/login');
    }
  }

  return <>{children}</>;
}
