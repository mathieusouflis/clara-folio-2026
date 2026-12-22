'use client'

import { gsap } from 'gsap'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { usePathname } from '@/i18n/navigation'
import { useTranslations } from 'next-intl'
import { cn } from '@/lib/utils/cn'
import { NavPathLink } from './nav-path-link'
import { TransitionLink } from '@/components/layout/transition/TransitionLink'
import { LocaleSwitcher } from './locale-switcher'
import { Logo } from '@/components/ui/logo'

export function NavClient() {
  const t = useTranslations('nav')
  const pages = [
    { label: t('home'), href: '/' },
    { label: t('projects'), href: '/categories' },
    { label: t('services'), href: '/services' },
    { label: t('about'), href: '/about' },
    { label: t('contact'), href: 'mailto:contact@clarabaptista.com' },
  ]
  const [isOpen, setIsOpen] = useState(false)
  const pathname = usePathname()
  const [lastPathname, setLastPathname] = useState(pathname)

  // Ferme le menu à chaque changement de page. Ajusté pendant le rendu plutôt
  // que dans un useEffect : React relance le rendu immédiatement, sans passe
  // de rendu supplémentaire committée.
  if (lastPathname !== pathname) {
    setLastPathname(pathname)
    setIsOpen(false)
  }

  const menuRef = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const menu = menuRef.current
    if (!menu) return
    const items = menu.querySelectorAll('li')
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      gsap.set([menu, ...items], { clearProps: 'visibility,opacity,transform' })
      return
    }
    if (isOpen) {
      gsap.set(menu, { visibility: 'visible' })
      gsap.fromTo(menu, { opacity: 0 }, { opacity: 1, duration: 0.25, ease: 'power2.out' })
      gsap.fromTo(
        items,
        { y: 24, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          delay: 0.1,
          stagger: 0.07,
          duration: 0.5,
          ease: 'power3.out',
        },
      )
    } else if (menu.style.visibility === 'visible') {
      gsap.to(menu, { autoAlpha: 0, duration: 0.2 })
    }
    return () => {
      gsap.killTweensOf(menu)
      gsap.killTweensOf(items)
    }
  }, [isOpen])

  useEffect(() => {
    if (!isOpen) return
    const close = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsOpen(false)
    }
    document.addEventListener('keydown', close)
    return () => document.removeEventListener('keydown', close)
  }, [isOpen])

  return (
    <>
      <nav
        className={cn(
          'fixed flex items-center justify-between top-0 left-0 w-full px-(--grid-margin) py-3 z-[10000]',
          pathname.startsWith('/projects/') && 'bg-[#0000ff]',
        )}
      >
        {/* Logo — mix-blend-difference le fait s'inverser selon le fond */}
        <TransitionLink
          href="/"
          className="text-white opacity-80 hover:opacity-100 transition-opacity mix-blend-difference"
          aria-label="Clara Baptista — Home"
        >
          <Logo className="h-9 w-auto" />
        </TransitionLink>

        {/* Liens desktop + switcher de langue */}
        <div className="ml-auto flex items-center gap-4">
          <ul className="hidden md:flex flex-row gap-4">
            {pages.map((page) => (
              <NavPathLink key={page.href} href={page.href}>
                {page.label}
              </NavPathLink>
            ))}
          </ul>

          <LocaleSwitcher />
        </div>

        {/* Bouton hamburger / fermer (mobile uniquement) */}
        <button
          className="flex md:hidden flex-col items-center justify-center gap-[5px] w-12 h-12 -mr-2"
          onClick={() => setIsOpen((v) => !v)}
          aria-expanded={isOpen}
          aria-controls="mobile-menu"
          aria-label={isOpen ? t('closeMenu') : t('openMenu')}
        >
          <span
            className={cn(
              'block w-6 h-[1.5px] bg-white transition-all duration-300 origin-center',
              isOpen && 'rotate-45 translate-y-[6.5px]',
            )}
          />
          <span
            className={cn(
              'block w-6 h-[1.5px] bg-white transition-all duration-300',
              isOpen && 'opacity-0',
            )}
          />
          <span
            className={cn(
              'block w-6 h-[1.5px] bg-white transition-all duration-300 origin-center',
              isOpen && '-rotate-45 -translate-y-[6.5px]',
            )}
          />
        </button>
      </nav>

      {/* Overlay menu mobile */}
      <div
        id="mobile-menu"
        className={cn('fixed inset-0 md:hidden z-[9995] bg-[#0000ff]', !isOpen && 'invisible')}
        ref={menuRef}
        inert={!isOpen}
        aria-hidden={!isOpen}
      >
        <ul className="flex h-full items-center justify-center flex-col gap-[min(5svh,2.5rem)] pt-16">
          {pages.map((page) => (
            <li key={page.href}>
              <TransitionLink
                onClick={() => setIsOpen(false)}
                href={page.href}
                className="text-white text-[min(2.25rem,8svh)] font-bold uppercase tracking-wide opacity-80 hover:opacity-100 transition-opacity"
              >
                {page.label}
              </TransitionLink>
            </li>
          ))}
        </ul>
      </div>
    </>
  )
}
