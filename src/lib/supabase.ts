import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const rawUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() ?? '';
const rawAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() ?? '';

const hasPlaceholderValues =
  !rawUrl ||
  !rawAnonKey ||
  rawUrl.includes('your-project-id') ||
  rawAnonKey.includes('your-supabase-anon');

const isValidHttpUrl = (() => {
  if (!rawUrl) return false;
  try {
    const parsed = new URL(rawUrl);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
})();

export const isSupabaseConfigured = !hasPlaceholderValues && isValidHttpUrl;

export const supabaseConfigDiagnostics = {
  hasUrl: Boolean(rawUrl) && !rawUrl.includes('your-project-id'),
  hasAnonKey: Boolean(rawAnonKey) && !rawAnonKey.includes('your-supabase-anon'),
  isValidUrl: isValidHttpUrl,
};

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(rawUrl, rawAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;
