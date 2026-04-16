import { useEffect } from 'react'
import { useUIStore } from '@/store/ui'

export function useTheme() {
  const theme = useUIStore(s => s.theme)
  useEffect(() => {
    const root = document.documentElement
    const apply = (t: 'dark' | 'light') => {
      root.classList.toggle('dark', t === 'dark')
      root.classList.toggle('light', t === 'light')
      root.style.colorScheme = t
    }
    if (theme === 'system') {
      const mq = window.matchMedia('(prefers-color-scheme: dark)')
      apply(mq.matches ? 'dark' : 'light')
      const listener = (e: MediaQueryListEvent) => apply(e.matches ? 'dark' : 'light')
      mq.addEventListener('change', listener)
      return () => mq.removeEventListener('change', listener)
    }
    apply(theme)
  }, [theme])
}
