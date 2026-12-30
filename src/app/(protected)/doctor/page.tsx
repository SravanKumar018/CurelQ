import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { getRoleFromClaims, isStrictAuthEnabled } from '@/lib/supabase/auth-helpers';
import { PortalRouteView } from '@/components/shared/PortalRouteView';

export default async function DoctorPortalPage() {
  if (isStrictAuthEnabled()) {
    const supabase = await createClient();
    if (supabase) {
      const { data } = await supabase.auth.getClaims();
      const role = getRoleFromClaims(data?.claims as Record<string, unknown> | undefined);
      if (role !== 'admin' && role !== 'doctor') {
        redirect(`/unauthorized?required=doctor&current=${role}`);
      }
    }
  }

  return <PortalRouteView portalRole="doctor" />;
}
