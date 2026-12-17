'use client'

import { BlurImage } from '@/components/ui/blur-image'
import { useEffect, useState } from 'react'

export function ImageSwitcher({ images }: { images: string[] }) {
  const [index, setIndex] = useState(0)
  useEffect(() => {
    if (images.length < 2 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const timer = setInterval(() => setIndex((i) => (i + 1) % images.length), 2000)
    return () => clearInterval(timer)
  }, [images.length])

  const src = images[index] ?? images[0]
  if (!src) return null
  return (
    <div className="absolute right-(--grid-margin-mobile) top-12 bottom-12 aspect-3/4">
      <BlurImage src={src} alt="" fill sizes="75vh" className="object-cover" />
    </div>
  )
}
