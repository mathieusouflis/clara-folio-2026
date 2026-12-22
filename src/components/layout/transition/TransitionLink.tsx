'use client'

import { useContext, type ComponentProps } from 'react'
import { useLocale } from 'next-intl'
import { Link, usePathname, useRouter } from '@/i18n/navigation'
import { TransitionContext } from './TransitionProvider'

type LinkProps = Omit<ComponentProps<typeof Link>, 'href' | 'onNavigate'> & {
  href: string
  onPageExit?: () => void
}

export function TransitionLink({ href, children, locale, onPageExit, ...props }: LinkProps) {
  const transition = useContext(TransitionContext)
  const router = useRouter()
  const pathname = usePathname()
  const currentLocale = useLocale()

  if (!href.startsWith('/') || href.startsWith('//')) {
    return (
      <a href={href} {...props}>
        {children}
      </a>
    )
  }

  return (
    <Link
      {...props}
      href={href}
      locale={locale}
      onNavigate={(event) => {
        if (
          !transition ||
          (href.split(/[?#]/)[0] === pathname && (!locale || locale === currentLocale))
        )
          return
        event.preventDefault()
        onPageExit?.()
        transition(() => {
          const navigate = props.replace ? router.replace : router.push
          navigate(href, { locale, scroll: props.scroll })
        })
      }}
    >
      {children}
    </Link>
  )
}
