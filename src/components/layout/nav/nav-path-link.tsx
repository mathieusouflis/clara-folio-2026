'use client'

import { usePathname } from '@/i18n/navigation'
import { cn } from '@/lib/utils/cn'
import { TransitionLink } from '@/components/layout/transition/TransitionLink'

export function NavPathLink({ href, children }: { href: string; children: React.ReactNode }) {
  const path = usePathname()
  const active =
    path === href || (href === '/categories' && /^\/(projects|categories)\//.test(path))

  return (
    <TransitionLink
      href={href}
      aria-current={path === href ? 'page' : undefined}
      className={cn(
        'text-black md:text-white hover:opacity-100 opacity-60 font-bold uppercase text-[16px] duration-300',
        active ? 'opacity-100' : '',
      )}
    >
      {children}
    </TransitionLink>
  )
}
