'use client'

import Image from 'next/image'
import { useState } from 'react'
import type { ComponentProps } from 'react'

import { SERVER_URL } from '@/lib/server-url'

type Props = ComponentProps<typeof Image>

// Payload renvoie des URLs de médias absolues. Les ramener à un chemin relatif
// quand elles pointent vers notre propre origine : Next les traite alors comme
// des images locales, sans aller les rechercher en HTTP auprès de lui-même.
// C'est aussi ce qui évite le blocage des IP privées de l'optimiseur (Next 16),
// qui rejette http://localhost:3000/... en développement.
function toSameOriginPath(src: Props['src']): Props['src'] {
  if (typeof src !== 'string') return src
  try {
    const url = new URL(src, SERVER_URL)
    if (url.origin !== new URL(SERVER_URL).origin) return src
    return `${url.pathname}${url.search}`
  } catch {
    return src
  }
}

export function BlurImage(props: Props) {
  if (!props.src) return null
  const src = toSameOriginPath(props.src)
  const key = typeof src === 'string' ? src : 'default' in src ? src.default.src : src.src
  // The local RustFS bucket runs on its own loopback port. Let the browser
  // request it directly while the production optimizer keeps its private-IP guard.
  const localBucket =
    process.env.NODE_ENV === 'development' &&
    typeof src === 'string' &&
    /^https?:\/\/(localhost|127\.0\.0\.1|\[::1\])(:\d+)?\//.test(src)
  return (
    <ImageWithPlaceholder
      key={key}
      {...props}
      unoptimized={props.unoptimized ?? localBucket}
      src={src}
    />
  )
}

function ImageWithPlaceholder({ onLoad, onError, alt, ...props }: Props) {
  const [status, setStatus] = useState<'pending' | 'loaded' | 'error'>('pending')

  // Next/Image also calls onLoad for images already complete at hydration.
  // Keep the placeholder behind the image so it can never hide decoded pixels.
  return (
    <div
      data-image-loaded={status === 'loaded' ? '' : undefined}
      className={props.fill ? 'absolute inset-0 isolate' : 'relative isolate'}
    >
      {status === 'pending' && (
        <div
          aria-hidden="true"
          className="blur-image-skeleton pointer-events-none absolute inset-0 -z-10"
        />
      )}
      <Image
        {...props}
        alt={alt}
        onLoad={(event) => {
          setStatus('loaded')
          onLoad?.(event)
        }}
        onError={(event) => {
          setStatus('error')
          onError?.(event)
        }}
      />
    </div>
  )
}
