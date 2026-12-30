import { type NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getRoleFromClaims, getSafeNextPath, ROLE_HOME_PATHS } from '@/lib/supabase/auth-helpers';

/**
 * PKCE OAuth / Magic Link callback handler.
 * Exchanges `?code=...` for a cookie-backed Supabase Auth session.
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');
  const rawNext = searchParams.get('next');

  if (code) {
    const supabase = await createClient();
    if (supabase) {
      const { error } = await supabase.auth.exchangeCodeForSession(code);
      if (!error) {
        const { data } = await supabase.auth.getClaims();
        const role = getRoleFromClaims(data?.claims as Record<string, unknown> | undefined);
        const nextPath = getSafeNextPath(rawNext, ROLE_HOME_PATHS[role]);

        const forwardedHost = request.headers.get('x-forwarded-host');
        const isLocalEnv = process.env.NODE_ENV === 'development';
        if (isLocalEnv) {
          return NextResponse.redirect(`${origin}${nextPath}`);
        }
        if (forwardedHost) {
          return NextResponse.redirect(`https://${forwardedHost}${nextPath}`);
        }
        return NextResponse.redirect(`${origin}${nextPath}`);
      }
    }
  }

  return NextResponse.redirect(`${origin}/auth/error?reason=oauth_callback_failed`);
}
