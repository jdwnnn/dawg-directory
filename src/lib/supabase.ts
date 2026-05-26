import { createClient } from '@supabase/supabase-js'
import type { Database } from './database.types'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL ?? ''
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY ?? ''
const demoDataEnabled = import.meta.env.VITE_ENABLE_DEMO_DATA === 'true'
const fallbackSupabaseUrl = 'https://placeholder.supabase.co'
const fallbackSupabaseAnonKey = 'placeholder-anon-key'

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn(
    '[DawgDirectory] Supabase credentials are missing. Real data cannot load until .env is configured.'
  )
}

if (demoDataEnabled) {
  console.warn(
    '[DawgDirectory] Demo data is enabled. Set VITE_ENABLE_DEMO_DATA=false for real-data-only mode.'
  )
}

export const supabase = createClient<Database>(
  supabaseUrl || fallbackSupabaseUrl,
  supabaseAnonKey || fallbackSupabaseAnonKey,
  {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },
  realtime: {
    params: {
      eventsPerSecond: 10,
    },
  },
  }
)

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey)
export const isDemoMode = demoDataEnabled
