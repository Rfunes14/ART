import { createClient } from '@supabase/supabase-js';

const FALLBACK_URL = 'https://tqrfuktulzatqqridfur.supabase.co';
const FALLBACK_KEY = '';

const rawUrl = (import.meta.env.VITE_SUPABASE_URL || '').trim();
const rawKey = (import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim();

const supabaseUrl = rawUrl.startsWith('http')
  ? rawUrl.replace(/\/rest\/v1\/?$/, '')
  : FALLBACK_URL;

const supabaseAnonKey = rawKey.length > 20 ? rawKey : FALLBACK_KEY;

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;
