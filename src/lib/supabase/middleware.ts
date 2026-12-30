import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
import { getSupabasePublicEnv } from './client';
import { getRoleFromClaims, isStrictAuthEnabled, ROLE_HOME_PATHS } from './auth-helpers';
import type { UserRole } from '@/types';

const PUBLIC_PATHS = [
  '/login',
  '/signup',
  '/auth/confirm',
  '/auth/callback',
  '/auth/error',
  '/auth/signout',
  '/unauthorized',
];

const PUBLIC_API_PATHS = [
  '/api/health',
  '/api/webhooks/twilio',
  '/api/twilio/incoming',
];

const PROTECTED_API_PATHS = ['/api/ai-call', '/api/assistant'];

const PORTAL_ROLE_MAP: { prefix: string; role: UserRole }[] = [
  { prefix: '/patient', role: 'patient' },
  { prefix: '/doctor', role: 'doctor' },
  { prefix: '/nurse', role: 'nurse' },
  { prefix: '/admin', role: 'admin' },
];

function isPathMatch(pathname: string, prefixes: string[]): boolean {
  return prefixes.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  const { url, key, configured } = getSupabasePublicEnv();
  if (!configured) {
    // Allow local demo mode when Supabase env vars are not set yet
    return supabaseResponse;
  }

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        supabaseResponse = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          supabaseResponse.cookies.set(name, value, options)
        );
      },
    },
  });

  // IMPORTANT: Do not run logic between createServerClient and supabase.auth.getClaims()
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims as Record<string, unknown> | undefined;
  const isAuthenticated = Boolean(claims?.sub);
  const role = getRoleFromClaims(claims);

  // In demo/hackathon mode (default), refresh session cookies if present but allow
  // direct access to all 4 portals (/patient, /doctor, /nurse, /admin) without RBAC blocks.
  if (!isStrictAuthEnabled()) {
    return supabaseResponse;
  }

  const { pathname, search } = request.nextUrl;

  // Always allow external webhooks & health checks
  if (isPathMatch(pathname, PUBLIC_API_PATHS)) {
    return supabaseResponse;
  }

  // Protect internal API routes that require a valid Supabase Auth session
  if (isPathMatch(pathname, PROTECTED_API_PATHS)) {
    if (!isAuthenticated) {
      return NextResponse.json(
        { error: 'Unauthorized — please sign in via Supabase Auth.' },
        { status: 401 }
      );
    }
    return supabaseResponse;
  }

  const isPublicPage = isPathMatch(pathname, PUBLIC_PATHS);

  // Redirect authenticated users away from /login or /signup straight to their portal
  if (isAuthenticated && (pathname === '/login' || pathname === '/signup')) {
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname = ROLE_HOME_PATHS[role];
    redirectUrl.search = '';
    const res = NextResponse.redirect(redirectUrl);
    supabaseResponse.cookies.getAll().forEach((c) => res.cookies.set(c));
    return res;
  }

  // Allow public auth routes
  if (isPublicPage) {
    return supabaseResponse;
  }

  // Redirect unauthenticated users to /login with safe return target
  if (!isAuthenticated) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = '/login';
    loginUrl.search = pathname === '/' ? '' : `?next=${encodeURIComponent(pathname + search)}`;
    const res = NextResponse.redirect(loginUrl);
    supabaseResponse.cookies.getAll().forEach((c) => res.cookies.set(c));
    return res;
  }

  // Root path routes authenticated users to their role's portal
  if (pathname === '/') {
    const portalUrl = request.nextUrl.clone();
    portalUrl.pathname = ROLE_HOME_PATHS[role];
    portalUrl.search = '';
    const res = NextResponse.redirect(portalUrl);
    supabaseResponse.cookies.getAll().forEach((c) => res.cookies.set(c));
    return res;
  }

  // Enforce role-based portal protection using trusted app_metadata.role claim.
  // Admins can inspect all portals; other roles are restricted to their assigned portal.
  const matchedPortal = PORTAL_ROLE_MAP.find((entry) =>
    pathname === entry.prefix || pathname.startsWith(`${entry.prefix}/`)
  );
  if (matchedPortal && role !== 'admin' && role !== matchedPortal.role) {
    const deniedUrl = request.nextUrl.clone();
    deniedUrl.pathname = '/unauthorized';
    deniedUrl.search = `?required=${matchedPortal.role}&current=${role}`;
    const res = NextResponse.redirect(deniedUrl);
    supabaseResponse.cookies.getAll().forEach((c) => res.cookies.set(c));
    return res;
  }

  // IMPORTANT: Always return supabaseResponse so refreshed auth cookies persist
  return supabaseResponse;
}
