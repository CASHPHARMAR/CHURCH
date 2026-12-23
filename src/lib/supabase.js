import { createClient } from '@supabase/supabase-js';

// Public client-side Supabase configuration (safe for browsers; protected by Row Level Security).
// Environment variables (VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY) override these defaults.
const DEFAULT_PUBLIC_SUPABASE_URL = 'https://yvhwlepeartirzkmspas.supabase.co';
const DEFAULT_PUBLIC_SUPABASE_KEY = 'sb_publishable_RF_5efaY-810K8CD_oX_YQ_w-ilItdM';

function normalizeSupabaseUrl(raw) {
  const value = (raw || '').trim().replace(/\/+$/, '');
  if (!value) return '';

  // Convert a pasted Supabase dashboard URL into the API URL
  const dashboardMatch = value.match(
    /^https?:\/\/(?:www\.)?supabase\.com\/dashboard\/project\/([a-z0-9-]+)(?:\/|$)/i
  );
  if (dashboardMatch) {
    return `https://${dashboardMatch[1]}.supabase.co`;
  }

  return value;
}

const rawUrl = import.meta.env.VITE_SUPABASE_URL?.trim() || DEFAULT_PUBLIC_SUPABASE_URL;
const rawKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() || DEFAULT_PUBLIC_SUPABASE_KEY;

const supabaseUrl = normalizeSupabaseUrl(rawUrl);
const isSecretKeyMistake = rawKey.startsWith('sb_secret_');

let configError = '';
if (!supabaseUrl || !rawKey) {
  configError = 'missing';
} else if (isSecretKeyMistake) {
  configError =
    'A private Supabase secret key (sb_secret_...) was detected in VITE_SUPABASE_ANON_KEY. Replace it with your public publishable key (sb_publishable_...) or legacy anon key.';
} else {
  try {
    const parsed = new URL(supabaseUrl);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      configError = 'VITE_SUPABASE_URL must be a valid https:// URL.';
    }
  } catch {
    configError = 'VITE_SUPABASE_URL is not a valid URL.';
  }
}

export const supabaseConfigError = configError;
export const isSupabaseConfigured = Boolean(supabaseUrl && rawKey && !configError);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, rawKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      },
    })
  : null;
