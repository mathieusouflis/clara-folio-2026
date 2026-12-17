'use client'

import { useLocale } from 'next-intl'
import { usePathname, Link } from '@/i18n/navigation'
import { cn } from '@/lib/utils/cn'

export function LocaleSwitcher({ className }: { className?: string }) {
  const locale = useLocale()
  const pathname = usePathname()
  const targetLocale = locale === 'en' ? 'fr' : 'en'

  return (
    <Link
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
      <span className="block leading-none">{locale.toUpperCase()}</span>
    </Link>
  )
}
