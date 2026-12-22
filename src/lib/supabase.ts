import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

let cachedClient: SupabaseClient | null = null;

/**
 * True only when both VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY
 * are supplied via environment variables.
 */
export function isSupabaseConfigured(): boolean {
  return Boolean(
    supabaseUrl &&
      supabaseUrl.trim().length > 0 &&
      supabaseAnonKey &&
      supabaseAnonKey.trim().length > 0 &&
      !supabaseUrl.includes('your-project-ref')
  );
}

/**
 * Returns a singleton Supabase client using the public/publishable key only.
 * Never embeds secrets or service_role keys in frontend code.
 */
export function getSupabaseClient(): SupabaseClient | null {
  if (!isSupabaseConfigured()) {
    return null;
  }
  if (!cachedClient) {
    cachedClient = createClient(supabaseUrl!.trim(), supabaseAnonKey!.trim(), {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    });
  }
  return cachedClient;
}
