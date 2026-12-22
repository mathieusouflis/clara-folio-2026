'use client'

import { gsap } from 'gsap'
import ReactLenis from 'lenis/react'
import { usePathname } from 'next/navigation'
import { createContext, useCallback, useLayoutEffect, useRef, useState } from 'react'

type Transition = (navigate: () => void) => void
export const TransitionContext = createContext<Transition | null>(null)

export function TransitionProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const curtain = useRef<HTMLDivElement>(null)
  const bar = useRef<HTMLDivElement>(null)
  const animation = useRef<gsap.core.Timeline | null>(null)
  const [motion, setMotion] = useState(false)

  useLayoutEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: no-preference)')
    const update = () => setMotion(media.matches)
    update()
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])

  const reveal = useCallback(() => {
    animation.current?.kill()
    animation.current = gsap
      .timeline()
      .set(bar.current, { scaleX: 0 })
      .fromTo(
        curtain.current,
        { scaleY: 1, transformOrigin: 'top center' },
        { scaleY: 0, duration: 0.7, delay: 0.1, ease: 'power3.inOut' },
      )
  }, [])

  useLayoutEffect(() => {
    if (!motion) return
    const overlay = curtain.current
    reveal()
    return () => {
      animation.current?.kill()
      gsap.set(overlay, { scaleY: 0 })
    }
  }, [motion, pathname, reveal])

  const transition = useCallback<Transition>(
    (navigate) => {
      animation.current?.kill()
      animation.current = gsap
        .timeline()
        .fromTo(
          curtain.current,
          { scaleY: 0, transformOrigin: 'bottom center' },
          { scaleY: 1, duration: 0.6, ease: 'power3.inOut' },
        )
        .call(navigate)
        .fromTo(
          bar.current,
          { scaleX: 0 },
          {
            scaleX: 1,
            duration: 1.8,
            repeat: -1,
            yoyo: true,
            repeatDelay: 0.1,
            ease: 'power1.inOut',
          },
        )
        // A cancelled navigation or redirect to the current URL never changes pathname.
        .call(reveal, [], 8)
    },
    [reveal],
  )

  return (
    <TransitionContext.Provider value={motion ? transition : null}>
      {motion && <ReactLenis root />}
      {children}
      <div
        ref={curtain}
        aria-hidden="true"
        data-page-transition=""
        className="fixed inset-0 z-[9998] bg-black pointer-events-none"
        style={{ transform: 'scaleY(0)' }}
      >
        <div
          ref={bar}
          className="absolute bottom-(--grid-margin) left-(--grid-margin) h-px w-[30vw] origin-left bg-white/75"
          style={{ transform: 'scaleX(0)' }}
        />
      </div>
    </TransitionContext.Provider>
  )
}
