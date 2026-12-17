import { getPayload } from 'payload'
import { getLocale } from 'next-intl/server'
import config from '@/payload.config'
import { CategoriesPageClient } from './index-page'

export async function CategoriesPage() {
  const payloadConfig = await config
  const payload = await getPayload({ config: payloadConfig })
  const locale = (await getLocale()) as 'en' | 'fr'
  const categories = await payload.find({
    collection: 'categories',
    locale,
    limit: 0,
    sort: '-priority',
    select: { categoryName: true, slug: true, projectCount: true, showcasedProjects: true },
    populate: {
      projects: {
        image: true,
      },
    },
  })

  const categoriesData = categories.docs.map((category) => {
    const projectImages =
      category.showcasedProjects?.map((project) => {
        if (typeof project !== 'number' && project.image && typeof project.image !== 'number') {
          return project.image.url
        }
        return null
      }) ?? []

    const finalImages = projectImages.filter((image) => image !== null && image !== undefined)

    return {
      category: { id: category.id, slug: category.slug, categoryName: category.categoryName },
      images: finalImages,
      projectCount: category.projectCount ?? 0,
    }
  })

  return <CategoriesPageClient categoriesData={categoriesData} />
}
