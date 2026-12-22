import { getPayload } from 'payload'
import { getLocale } from 'next-intl/server'
import config from '@/payload.config'
import { HomePage } from './index-page'

export async function HomePageWrapper() {
  const payloadConfig = await config
  const payload = await getPayload({ config: payloadConfig })
  const locale = (await getLocale()) as 'en' | 'fr'
  const categories = await payload.find({
    collection: 'categories',
    locale,
    select: { showcasedProjects: true },
    populate: {
      projects: {
        image: true,
      },
    },
    pagination: false,
    depth: 2,
  })

  const images = categories.docs
    .flatMap((category) => category.showcasedProjects ?? [])
    .flatMap((project) => {
      if (typeof project === 'number') return []
      const image = project.image
      return image && typeof image !== 'number' && image.url ? [image.url] : []
    })

  return <HomePage images={images} />
}
