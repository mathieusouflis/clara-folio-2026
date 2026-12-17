'use client'

import { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { Grid, GridItem } from '@/components/layout/grid'
import type { Category as PayloadCategory } from '@/payload-types'
import { Category } from './components/category'
import { ImageSwitcher } from './components/images-switcher'

export function CategoriesPageClient({
  categoriesData,
}: {
  categoriesData: {
    category: Pick<PayloadCategory, 'id' | 'slug' | 'categoryName'>
    images: string[]
    projectCount: number
  }[]
}) {
  const [hoveredCategoryIndex, setHoveredCategoryIndex] = useState<number | null>(null)
  const active = hoveredCategoryIndex === null ? null : categoriesData[hoveredCategoryIndex]
  const listRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!listRef.current) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const ctx = gsap.context(() => {
      gsap.from(':scope > *', {
        x: -24,
        opacity: 0,
        duration: 0.9,
        stagger: 0.08,
        delay: 0.2,
        ease: 'power3.out',
      })
    }, listRef)
    return () => ctx.revert()
  }, [])

  return (
    <div className="min-h-screen flex flex-col justify-center relative">
      {/* ImageSwitcher visible uniquement sur desktop (feature hover) */}
      <div className="fixed inset-0 z-0 pointer-events-none hidden md:block">
        {active && <ImageSwitcher key={active.category.id} images={active.images} />}
      </div>

      <Grid className="px-0 relative z-10 py-24 md:py-0">
        <GridItem span={'full'} start={2}>
          <div ref={listRef} className="flex flex-col gap-2 sm:gap-1">
            {categoriesData.map((data, idx) => (
              <Category
                key={data.category.id}
                category={data.category}
                categoryNumber={idx + 1}
                projectsNumber={data.projectCount}
                onHoverChange={(hovering) => setHoveredCategoryIndex(hovering ? idx : null)}
              />
            ))}
          </div>
        </GridItem>
      </Grid>
    </div>
  )
}
