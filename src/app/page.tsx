import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import {
  getRoleFromClaims,
  isStrictAuthEnabled,
  ROLE_HOME_PATHS,
} from '@/lib/supabase/auth-helpers';
import { LoginScreen } from '@/components/shared/LoginScreen';

export default async function HomePage() {
  if (isStrictAuthEnabled()) {
    const supabase = await createClient();
    if (supabase) {
      const { data } = await supabase.auth.getClaims();
      if (!data?.claims?.sub) {
        redirect('/login');
      }
      const role = getRoleFromClaims(data.claims as Record<string, unknown>);
      redirect(ROLE_HOME_PATHS[role]);
    }
  }

  // Demo / hackathon landing page with 1-click access to all 4 portals
  return <LoginScreen />;
}
