import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const anon = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!url || !anon) {
  // No abortamos — la app debe renderizar en entornos sin env todavía.
  console.warn('[supabase] VITE_SUPABASE_URL o VITE_SUPABASE_ANON_KEY faltan. Configura .env')
}

export const supabase = createClient(url ?? 'http://localhost', anon ?? 'public-anon', {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
  realtime: { params: { eventsPerSecond: 10 } }
})
