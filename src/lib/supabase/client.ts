import { createBrowserClient } from '@supabase/ssr';
import type { SupabaseClient } from '@supabase/supabase-js';

export function getSupabasePublicEnv() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    '';
  const configured = Boolean(
    url &&
      key &&
      !url.includes('your-project-ref') &&
      !key.startsWith('your_')
  );
  return { url, key, configured };
}

let cachedBrowserClient: SupabaseClient | null = null;

/**
 * Cookie-synced browser client using `@supabase/ssr`.
 * Automatically keeps Supabase Auth sessions in cookies so Middleware and Server Components
 * can verify claims with `supabase.auth.getClaims()`.
 */
export function createClient(): SupabaseClient | null {
  const { url, key, configured } = getSupabasePublicEnv();
  if (!configured) return null;
  if (!cachedBrowserClient) {
    cachedBrowserClient = createBrowserClient(url, key);
  }
  return cachedBrowserClient;
}
