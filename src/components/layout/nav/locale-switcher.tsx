'use client'

import { useLocale } from 'next-intl'
import { useRef, useLayoutEffect } from 'react'
import { gsap } from 'gsap'
import { TransitionLink } from '../transition/TransitionLink'
import { usePathname } from '@/i18n/navigation'
import { cn } from '@/lib/utils/cn'

export function LocaleSwitcher({ className }: { className?: string }) {
  const locale = useLocale()
  const pathname = usePathname()
  const targetLocale = locale === 'en' ? 'fr' : 'en'

  const labels = useRef<HTMLSpanElement>(null)
  const slide = useRef<gsap.core.Timeline | null>(null)

  useLayoutEffect(
    () => () => {
      slide.current?.revert()
    },
    [locale],
  )

  function slideLabels() {
    const pair = labels.current
    if (!pair) return
    slide.current?.revert()
    slide.current = gsap
      .timeline()
      .to(pair.firstElementChild, { yPercent: -110, opacity: 0, duration: 0.22, ease: 'power2.in' })
      .fromTo(
        pair.lastElementChild,
        { yPercent: 110, opacity: 0 },
        { yPercent: 0, opacity: 1, duration: 0.3, ease: 'power3.out' },
      )
  }

  return (
    <TransitionLink
      onPageExit={slideLabels}
      href={pathname}
      locale={targetLocale}
      className={cn(
        'relative inline-flex h-9 items-center justify-center overflow-hidden rounded-full',
        'border-2 border-white/40 px-3 text-[11px] font-bold uppercase tracking-widest text-white',
        'mix-blend-difference transition-colors duration-300 hover:border-white',
        className,
      )}
      aria-label={`Switch to ${targetLocale === 'en' ? 'English' : 'Français'}`}
    >
      <span ref={labels} className="grid leading-none">
        <span className="col-start-1 row-start-1">{locale.toUpperCase()}</span>
        <span aria-hidden="true" className="col-start-1 row-start-1 opacity-0">
          {targetLocale.toUpperCase()}
        </span>
      </span>
    </TransitionLink>
  )
}
