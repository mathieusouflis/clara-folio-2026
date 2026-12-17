import { Grid, GridItem } from '@/components/layout/grid'
import { TransitionLink } from '@/components/layout/transition/TransitionLink'
import { BlurImage } from '@/components/ui/blur-image'
import type { Category } from '@/payload-types'
import { getTranslations } from 'next-intl/server'

export async function ProjectListPage({ category }: { category: Category }) {
  const t = await getTranslations('projectList')
  const projects = (category.relatedProjects ?? [])
    .filter((project) => typeof project !== 'number')
    .sort((a, b) => (b.releaseDate ?? '').localeCompare(a.releaseDate ?? ''))

  if (projects.length === 0)
    return (
      <Grid className="h-screen">
        <GridItem
          span={'full'}
          className="py-10 h-screen flex flex-col gap-10 items-center justify-center"
        >
          <h1 className="opacity-60 text-white text-4xl sm:text-5xl md:text-6xl lg:text-8xl font-bold text-center px-4">
            {t('wip')}
          </h1>
          <TransitionLink
            href="/categories"
            data-cursor="open"
            className="text-white px-12 py-4 min-h-[48px] flex items-center text-[14px] border border-white hover:bg-white hover:text-black duration-300 font-semibold"
          >
            {t('goBack')}
          </TransitionLink>
        </GridItem>
      </Grid>
    )

  return (
    <Grid className="pt-24 pb-10">
      <GridItem span={'full'}>
        <h1 className="text-white wrap-anywhere text-4xl sm:text-6xl lg:text-8xl">
          {category?.categoryName}
        </h1>
      </GridItem>
      <GridItem span={'full'}>
        <div
          className="grid grid-cols-2 sm:grid-cols-3! lg:grid-cols-6!"
          style={{ gap: 'var(--grid-gap)' }}
        >
          {projects.map((project) => (
            <TransitionLink
              key={project.id}
              href={`/projects/${project.slug || project.id}`}
              data-cursor="view"
              className="relative group block aspect-5/6 text-white"
            >
              {project.image && typeof project.image !== 'number' && project.image.url ? (
                <BlurImage
                  src={project.image.url}
                  alt={project.name || project.image.alt}
                  fill
                  sizes="(max-width: 639px) 50vw, (max-width: 1023px) 33vw, 17vw"
                  className="group-hover:opacity-50 transition-opacity duration-300 object-cover"
                />
              ) : (
                project.name
              )}
            </TransitionLink>
          ))}
        </div>
      </GridItem>
    </Grid>
  )
}
