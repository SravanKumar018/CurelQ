import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { getRoleFromClaims, ROLE_HOME_PATHS } from '@/lib/supabase/auth-helpers';
import { LoginScreen } from '@/components/shared/LoginScreen';

export default async function HomePage() {
  const supabase = await createClient();

  if (supabase) {
    const { data } = await supabase.auth.getClaims();
    if (!data?.claims?.sub) {
      redirect('/login');
    }
    const role = getRoleFromClaims(data.claims as Record<string, unknown>);
    redirect(ROLE_HOME_PATHS[role]);
  }

  // Fallback when Supabase is not configured yet (local demo mode)
  return <LoginScreen />;
}
