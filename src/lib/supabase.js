import { createClient } from '@supabase/supabase-js'

const FALLBACK_URL = 'https://tqrfuktulzatqqridfur.supabase.co'
const FALLBACK_KEY = 'sb_publishable_svbe1qI1fpDy1L5Z7wIWhg_6fMW103q'

const rawUrl = (import.meta.env.VITE_SUPABASE_URL || '').trim()
const rawKey = (import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim()

const supabaseUrl = rawUrl.startsWith('http') ? rawUrl.replace(/\/rest\/v1\/?$/, '') : FALLBACK_URL
const supabaseAnonKey = rawKey.length > 20 ? rawKey : FALLBACK_KEY

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey)

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
