'use client'

import { useCallback, useEffect, useRef } from 'react'
import { useLenis } from 'lenis/react'
import { gsap } from 'gsap'
import { BlurImage } from '@/components/ui/blur-image'
import { Grid, GridItem } from '@/components/layout/grid'
import type { Project } from '@/payload-types'

export function ProjectHeroClient({ project }: { project: Project }) {
  const titleRef = useRef<HTMLHeadingElement>(null)
  const tocRef = useRef<HTMLDivElement>(null)
  const imageRef = useRef<HTMLDivElement>(null)

  const lenis = useLenis()
  const scrollToSection = useCallback(
    (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
      e.preventDefault()
      const target = document.getElementById(id)
      if (!target) return
      if (lenis) {
        lenis.scrollTo(target, { duration: 1.2, easing: (t) => 1 - Math.pow(1 - t, 4) })
      } else {
        target.scrollIntoView({ behavior: 'instant' })
      }
    },
    [lenis],
  )

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'expo.out' } })

      tl.from(titleRef.current, { y: 40, opacity: 0, duration: 1, delay: 0.2 })

      if (tocRef.current?.childElementCount) {
        tl.from(
          gsap.utils.toArray(tocRef.current.children),
          { x: -12, opacity: 0, duration: 0.6, stagger: 0.05, ease: 'power3.out' },
          '-=0.5',
        )
      }

      if (imageRef.current) {
        gsap.from(imageRef.current, {
          scale: 1.04,
          opacity: 0,
          duration: 1.1,
          delay: 0.3,
          ease: 'power3.out',
        })
      }
    })
    return () => ctx.revert()
  }, [])

  return (
    <Grid as="section" withMargins={false} withGap={false}>
      <GridItem
        span={'full'}
        className="p-6 pt-24 md:px-[calc(2*var(--grid-margin))] md:pb-12 flex flex-col justify-between bg-white min-h-svh md:col-span-6!"
      >
        <div className="flex flex-col justify-between h-full w-full">
          <h1
            ref={titleRef}
            className="opacity-80 text-blue-700 font-bold text-4xl sm:text-6xl lg:text-8xl leading-tight wrap-anywhere"
          >
            {project.name}
          </h1>
          <div className="flex items-center justify-center py-8 md:hidden">
            {project.image && typeof project.image === 'object' && project.image.url && (
              <BlurImage
                src={project.image.url}
                alt={project.image.alt}
                width={project.image.width || 1920}
                height={project.image.height || 1080}
                className="mx-auto w-auto max-h-[45svh] object-contain"
                loading="eager"
                sizes="(min-width: 768px) 40vw, 80vw"
              />
            )}
          </div>
          <div ref={tocRef}>
            {project.content?.map((content, idx) => (
              <a
                href={`#${content.id}`}
                key={idx}
                onClick={(e) => scrollToSection(e, content.id ?? '')}
                className="flex flex-row justify-between border-b-2 p-3 border-blue-700 text-blue-700 font-bold"
              >
                <span>{content.title.toLocaleLowerCase()}</span>
                <span>{idx + 1 >= 10 ? idx + 1 : `0${idx + 1}`}</span>
              </a>
            ))}
          </div>
        </div>
      </GridItem>
      <GridItem
        span={6}
        className="items-center justify-center p-[calc(2*var(--grid-margin))] hidden md:flex"
      >
        {project.image && typeof project.image === 'object' && project.image.url && (
          <div ref={imageRef} className="w-4/5">
            <BlurImage
              key={project.image.id}
              src={project.image.url}
              alt={project.image.alt}
              width={project.image.width || 1920}
              height={project.image.height || 1080}
              className="w-full max-h-[80svh] object-contain"
              loading="eager"
              sizes="(min-width: 768px) 40vw, 80vw"
            />
          </div>
        )}
      </GridItem>
    </Grid>
  )
}
