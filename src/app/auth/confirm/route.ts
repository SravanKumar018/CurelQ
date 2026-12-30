import { type EmailOtpType } from '@supabase/supabase-js';
import { type NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getRoleFromClaims, getSafeNextPath, ROLE_HOME_PATHS } from '@/lib/supabase/auth-helpers';

/**
 * Handles email confirmation, magic-link, and password recovery links via token_hash.
 * Configure your Supabase email templates to link to:
 *   {{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email&next=/
 */
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const token_hash = searchParams.get('token_hash');
  const type = searchParams.get('type') as EmailOtpType | null;
  const rawNext = searchParams.get('next');

  if (token_hash && type) {
    const supabase = await createClient();
    if (supabase) {
      const { error } = await supabase.auth.verifyOtp({
        type,
        token_hash,
      });

      if (!error) {
        const { data } = await supabase.auth.getClaims();
        const role = getRoleFromClaims(data?.claims as Record<string, unknown> | undefined);
        const safeNext = getSafeNextPath(rawNext, ROLE_HOME_PATHS[role]);

        const redirectTo = request.nextUrl.clone();
        redirectTo.pathname = safeNext;
        redirectTo.search = '';
        return NextResponse.redirect(redirectTo);
      }
    }
  }

  const errorUrl = request.nextUrl.clone();
  errorUrl.pathname = '/auth/error';
  errorUrl.search = '?reason=invalid_or_expired_link';
  return NextResponse.redirect(errorUrl);
}
