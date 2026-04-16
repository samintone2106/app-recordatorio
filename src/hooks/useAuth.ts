import { useAuthStore } from '@/store/auth'

export function useAuth() {
  const { user, session, profile, loading, signOut } = useAuthStore()
  return {
    user, session, profile, loading,
    isAuthenticated: !!session,
    signOut
  }
}
