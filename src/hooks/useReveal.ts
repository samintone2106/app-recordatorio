import { useRef, type RefObject } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'

gsap.registerPlugin(useGSAP)

/**
 * Revela descendientes con `data-reveal` o `.reveal`.
 * - Desktop: stagger + y-slide + fade.
 * - Móvil: fade más corto y ligero.
 * - prefers-reduced-motion: sin animación.
 *
 * Diseñado para que si GSAP falla o no corre, los elementos permanezcan VISIBLES
 * (no usa `from()` que los dejaría ocultos en estado inicial).
 */
export function useReveal<T extends HTMLElement = HTMLDivElement>(
  deps: unknown[] = []
): RefObject<T> {
  const ref = useRef<T>(null)

  useGSAP(
    () => {
      const targets = ref.current?.querySelectorAll<HTMLElement>('[data-reveal], .reveal')
      if (!targets || targets.length === 0) return

      const mm = gsap.matchMedia()
      mm.add(
        {
          isDesktop: '(min-width: 768px)',
          isMobile: '(max-width: 767px)',
          reduceMotion: '(prefers-reduced-motion: reduce)'
        },
        (ctx) => {
          const { isDesktop, reduceMotion } = ctx.conditions as {
            isDesktop: boolean
            isMobile: boolean
            reduceMotion: boolean
          }
          if (reduceMotion) return
          gsap.fromTo(
            targets,
            { autoAlpha: 0, y: isDesktop ? 24 : 12 },
            {
              autoAlpha: 1,
              y: 0,
              duration: isDesktop ? 0.6 : 0.4,
              ease: 'power3.out',
              stagger: isDesktop ? 0.08 : 0.05,
              clearProps: 'transform',
              immediateRender: false
            }
          )
        }
      )
    },
    { scope: ref, dependencies: deps }
  )

  return ref
}
