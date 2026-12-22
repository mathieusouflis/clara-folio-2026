'use client'

import { useSyncExternalStore } from 'react'
import { Grid, GridItem } from '@/components/layout/grid'
import { AnimatedSection } from '@/components/ui/animated-section'
import InfiniteScrollColumn from './components/infinite-scroll-column'
import { groupCovers } from './gallery'
import { HomeHero } from './components/home-hero'

const speeds = [40, 60, 80, 90, 70, 50]
const breakpoints = ['(min-width: 640px)', '(min-width: 1024px)']

function subscribe(onChange: () => void) {
  const queries = breakpoints.map((query) => window.matchMedia(query))
  queries.forEach((query) => query.addEventListener('change', onChange))
  return () => queries.forEach((query) => query.removeEventListener('change', onChange))
}

function columnCount() {
  return window.matchMedia(breakpoints[1]).matches
    ? 6
    : window.matchMedia(breakpoints[0]).matches
      ? 4
      : 2
}

export function HomePage({ images }: { images: string[] }) {
  const columns = useSyncExternalStore(subscribe, columnCount, () => 6)
  const groups = groupCovers(images, columns)

  return (
    <div className="relative overflow-hidden">
      <HomeHero />
      {images.length > 0 && (
        <AnimatedSection
          mountOnly
          selector=".grid-container > *"
          y={0}
          duration={1.2}
          stagger={0.1}
          delay={0.4}
        >
          <Grid aria-hidden="true" className="h-svh pointer-events-none grid-rows-[minmax(0,1fr)]">
            {groups.map((group, idx) => (
              <GridItem key={idx} className="relative grid-span-6 sm:grid-span-3 lg:grid-span-2">
                <InfiniteScrollColumn
                  images={group}
                  speed={(speeds[idx] * group.length) / 4}
                  offset={idx * 0.137}
                />
                {idx < columns - 1 && (
                  <span className="absolute top-0 -right-[calc(var(--grid-gap)/2)] bg-black w-0.5 h-full translate-x-1/2 opacity-15" />
                )}
              </GridItem>
            ))}
          </Grid>
        </AnimatedSection>
      )}
    </div>
  )
}
