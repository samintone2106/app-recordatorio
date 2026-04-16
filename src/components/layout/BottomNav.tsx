import { useLayoutEffect, useRef, useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import gsap from 'gsap'
import { Home, Users, Dumbbell, BookOpen, Bell } from 'lucide-react'
import { cn } from '@/lib/cn'

const tabs = [
  { to: '/',            label: 'Inicio',       icon: Home },
  { to: '/relations',   label: 'Vínculos',     icon: Users },
  { to: '/routines',    label: 'Rutinas',      icon: Dumbbell },
  { to: '/devotionals', label: 'Devocional',   icon: BookOpen },
  { to: '/reminders',   label: 'Alarmas',      icon: Bell }
]

export function BottomNav() {
  const { pathname } = useLocation()
  const wrapRef = useRef<HTMLUListElement>(null)
  const pillRef = useRef<HTMLDivElement>(null)
  const [mounted, setMounted] = useState(false)

  useLayoutEffect(() => {
    const activeIdx = tabs.findIndex(t => (t.to === '/' ? pathname === '/' : pathname.startsWith(t.to)))
    const idx = activeIdx === -1 ? 0 : activeIdx
    const li = wrapRef.current?.children[idx] as HTMLElement | undefined
    const pill = pillRef.current
    if (!li || !pill) return
    const targetX = li.offsetLeft + li.offsetWidth / 2 - pill.offsetWidth / 2
    if (!mounted) {
      gsap.set(pill, { x: targetX, autoAlpha: 1 })
      setMounted(true)
    } else {
      gsap.to(pill, { x: targetX, duration: 0.45, ease: 'power3.out' })
    }
  }, [pathname, mounted])

  return (
    <nav
      className="fixed bottom-0 inset-x-0 z-40 glass border-t border-white/10 pb-[env(safe-area-inset-bottom)]"
      aria-label="Navegación principal"
    >
      <div className="relative max-w-3xl mx-auto">
        <div
          ref={pillRef}
          className="pointer-events-none absolute top-1.5 left-0 w-14 h-10 rounded-2xl bg-gradient-to-br from-brand-500/90 to-accent-500/90 shadow-glow opacity-0"
          aria-hidden
        />
        <ul ref={wrapRef} className="relative grid grid-cols-5">
          {tabs.map(t => (
            <li key={t.to} className="flex">
              <NavLink
                to={t.to}
                end={t.to === '/'}
                className={({ isActive }) => cn(
                  'relative flex flex-col items-center gap-0.5 py-2.5 w-full text-[11px] font-medium transition-colors',
                  isActive ? 'text-white' : 'text-surface-200/60 hover:text-surface-50'
                )}
              >
                <t.icon className="w-5 h-5" />
                <span>{t.label}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  )
}
