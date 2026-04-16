import { create } from 'zustand'
import type { Session, User } from '@supabase/supabase-js'
import { supabase } from '@/lib/supabase'
import type { UserProfile } from '@/types/database'

interface AuthState {
  user: User | null
  session: Session | null
  profile: UserProfile | null
  loading: boolean
  init: () => Promise<void>
  refreshProfile: () => Promise<void>
  signOut: () => Promise<void>
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  session: null,
  profile: null,
  loading: true,

  init: async () => {
    const { data } = await supabase.auth.getSession()
    set({ session: data.session ?? null, user: data.session?.user ?? null })
    if (data.session) await get().refreshProfile()
    set({ loading: false })

    supabase.auth.onAuthStateChange(async (_event, session) => {
      set({ session: session ?? null, user: session?.user ?? null })
      if (session) await get().refreshProfile()
      else set({ profile: null })
    })
  },

  refreshProfile: async () => {
    const { user } = get()
    if (!user) return
    const { data, error } = await supabase.from('users').select('*').eq('id', user.id).single()
    if (!error && data) set({ profile: data as UserProfile })
  },

  signOut: async () => {
    await supabase.auth.signOut()
    set({ user: null, session: null, profile: null })
  }
}))
