import { create } from 'zustand'
import { persist } from 'zustand/middleware'

type Theme = 'dark' | 'light' | 'system'

interface UIState {
  theme: Theme
  dashboardOrder: string[]
  setTheme: (t: Theme) => void
  setDashboardOrder: (o: string[]) => void
}

export const DEFAULT_DASHBOARD = [
  'today-summary',
  'ai-suggestions',
  'streak',
  'active-relationships',
  'next-reminder',
  'devotional-today'
]

export const useUIStore = create<UIState>()(
  persist(
    (set) => ({
      theme: 'dark',
      dashboardOrder: DEFAULT_DASHBOARD,
      setTheme: (theme) => set({ theme }),
      setDashboardOrder: (dashboardOrder) => set({ dashboardOrder })
    }),
    { name: 'vinculo-ui' }
  )
)
