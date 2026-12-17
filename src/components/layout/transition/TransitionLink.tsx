'use client'

import type { ComponentProps } from 'react'
import { Link } from '@/i18n/navigation'

type LinkProps = Omit<ComponentProps<typeof Link>, 'href'> & { href: string }

export function TransitionLink({ href, children, ...props }: LinkProps) {
  if (!href.startsWith('/')) {
    return (
      <a href={href} {...props}>
        {children}
      </a>
    )
  }
  return (
    <Link href={href} {...props}>
      {children}
    </Link>
  )
}
