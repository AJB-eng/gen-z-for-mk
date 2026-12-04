import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() || '';
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() || '';

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
    supabaseAnonKey &&
    supabaseUrl.startsWith('https://') &&
    !supabaseUrl.includes('your-project')
);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;

export const BACKEND_NOT_CONFIGURED_MESSAGE =
  'Supabase backend credentials are not yet configured in this environment. To enable live database writes, authentication, and file uploads, set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your .env file and apply supabase/migrations/001_initial_schema.sql.';

export function requireSupabaseClient(): SupabaseClient {
  if (!supabase) {
    throw new Error(BACKEND_NOT_CONFIGURED_MESSAGE);
  }
  return supabase;
}
