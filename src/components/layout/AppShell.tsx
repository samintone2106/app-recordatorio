import { useRef, type ReactNode } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { TopBar } from './TopBar'
import { BottomNav } from './BottomNav'
import { ToastContainer } from '@/components/ui/Toast'

gsap.registerPlugin(useGSAP)

export function AppShell({ children }: { children: ReactNode }) {
  const auroraRef = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(
        {
          isDesktop: '(min-width: 768px)',
          reduceMotion: '(prefers-reduced-motion: reduce)'
        },
        (ctx) => {
          const { isDesktop, reduceMotion } = ctx.conditions as {
            isDesktop: boolean
            reduceMotion: boolean
          }
          if (reduceMotion) return
          // Suave deriva de los blobs aurora. Más intenso en desktop.
          const el = auroraRef.current
          if (!el) return
          gsap.to(el, {
            backgroundPosition: isDesktop ? '60% 40%' : '55% 45%',
            duration: isDesktop ? 18 : 22,
            ease: 'sine.inOut',
            yoyo: true,
            repeat: -1
          })
        }
      )
    },
    { scope: auroraRef }
  )

  return (
    <div className="min-h-screen flex flex-col relative">
      <div ref={auroraRef} className="aurora" aria-hidden />
      <TopBar />
      <main className="relative z-10 flex-1 max-w-3xl w-full mx-auto px-4 pt-5 pb-28">{children}</main>
      <BottomNav />
      <ToastContainer />
    </div>
  )
}
