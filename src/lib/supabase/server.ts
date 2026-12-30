import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import type { SupabaseClient } from '@supabase/supabase-js';
import { getSupabasePublicEnv } from './client';

/**
 * Server-side Supabase client for Server Components, Server Actions, and Route Handlers.
 * Always instantiate a fresh client per request — never share across requests.
 */
export async function createClient(): Promise<SupabaseClient | null> {
  const { url, key, configured } = getSupabasePublicEnv();
  if (!configured) return null;

  const cookieStore = await cookies();

  return createServerClient(url, key, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          );
        } catch {
          // `setAll` was called from a Server Component.
          // Safe to ignore when middleware refreshes sessions on each request.
        }
      },
    },
  });
}
