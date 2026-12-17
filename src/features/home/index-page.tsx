import { cn } from '@/lib/utils/cn'
import { Grid, GridItem } from '@/components/layout/grid'
import type { Project } from '@/payload-types'
import InfiniteScrollColumn from './components/infinite-scroll-column'
import { HomeHero } from './components/home-hero'

// Responsive visibility + span par index de colonne
//   Mobile  (<sm):  affiche cols 0-1  → span-6 (2 colonnes)
//   Tablet (sm-lg): affiche cols 0-3  → span-3 (4 colonnes)
//   Desktop (lg+):  affiche cols 0-5  → span-2 (6 colonnes)
const colClass = (idx: number) =>
  cn(
    // Spans responsifs (pas de prop span= pour éviter le conflit de classe)
    'relative',
    idx < 2 && 'grid-span-6 sm:grid-span-3 lg:grid-span-2',
    idx >= 2 && idx < 4 && 'hidden sm:block sm:grid-span-3 lg:grid-span-2',
    idx >= 4 && 'hidden lg:block lg:grid-span-2',
  )

const speeds = [40, 60, 80, 90, 70, 50]

export function HomePage({ projectsList }: { projectsList: Project[] }) {
  const count = projectsList.length
  const padded = count
    ? Array.from({ length: Math.max(24, count) }, (_, i) => projectsList[i % count])
    : []
  const groups = speeds.map((_, i) =>
    padded.slice((i * padded.length) / 6, ((i + 1) * padded.length) / 6),
  )

  return (
    <div className="relative overflow-hidden">
      <HomeHero />
      <Grid aria-hidden="true" className="h-svh pointer-events-none grid-rows-[minmax(0,1fr)]">
        {count > 0 &&
          groups.map((group, idx) => (
            <GridItem key={idx} className={colClass(idx)}>
              <InfiniteScrollColumn projects={group} speed={speeds[idx]} offset={idx * 0.137} />
              {idx < 5 && (
                <span
                  className={cn(
                    'absolute top-0 -right-[calc(var(--grid-gap)/2)] bg-black w-0.5 h-full translate-x-1/2 opacity-15',
                    idx === 1 && 'hidden sm:block',
                    idx === 3 && 'hidden lg:block',
                  )}
                />
              )}
            </GridItem>
          ))}
      </Grid>
    </div>
  )
}
