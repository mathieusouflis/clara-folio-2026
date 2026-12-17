import { cache } from 'react'
import { getPayload } from 'payload'
import { getLocale } from 'next-intl/server'
import { notFound, permanentRedirect } from 'next/navigation'
import { ProjectListPage } from '@/features/project-list'
import config from '@/payload.config'
import type { Metadata } from 'next'
import type { Project } from '@/payload-types'
import { BASE_URL, breadcrumbList, graph, localeAlternates, type Locale } from '@/lib/seo'

const findCategory = cache(async (slug: string, locale: Locale) => {
  const payload = await getPayload({ config })
  const base = `${locale === 'fr' ? '/fr' : ''}/categories`
  const query = {
    collection: 'categories',
    locale,
    limit: 1,
    depth: 2,
    populate: { projects: { image: true, name: true, releaseDate: true, slug: true } },
  } as const
  const result = await payload.find({ ...query, where: { slug: { equals: slug } } })
  if (result.docs[0]) return result.docs[0]

  // Canonical numeric slugs take precedence over legacy IDs.
  if (/^\d+$/.test(slug) && Number(slug) <= 2147483647) {
    const byId = await payload.find({ ...query, where: { id: { equals: Number(slug) } } })
    const doc = byId.docs[0]
    if (doc?.slug) permanentRedirect(`${base}/${doc.slug}`)
    if (doc) return doc
  }

  const redirect = await payload.find({
    collection: 'redirects',
    where: { and: [{ from: { equals: slug } }, { collectionType: { equals: 'category' } }] },
    limit: 1,
    depth: 0,
  })
  const to = redirect.docs[0]?.to
  if (to && to !== slug) permanentRedirect(`${base}/${to}`)
  return null
})

export async function generateMetadata({
  params,
}: {
  params: Promise<{ categorySlug: string }>
}): Promise<Metadata> {
  const { categorySlug } = await params
  const locale = (await getLocale()) as Locale
  const category = await findCategory(categorySlug, locale)
  if (!category) return { title: 'Graphic Designer' }

  const canonicalSlug = category.slug ?? String(category.id)
  const ogUrl = `${BASE_URL}/api/og?type=Category&title=${encodeURIComponent(category.categoryName)}`
  return {
    title: category.categoryName,
    alternates: localeAlternates(locale, `/categories/${canonicalSlug}`),
    openGraph: { images: [{ url: ogUrl, width: 1200, height: 630 }] },
    twitter: { card: 'summary_large_image', images: [ogUrl] },
  }
}

export default async function Page({ params }: { params: Promise<{ categorySlug: string }> }) {
  const { categorySlug } = await params

  const locale = (await getLocale()) as Locale
  const category = await findCategory(categorySlug, locale)
  if (!category) notFound()

  const canonicalSlug = category.slug ?? String(category.id)
  const categoryPath = `/categories/${canonicalSlug}`
  const projectItems = ((category.relatedProjects ?? []) as (number | Project)[])
    .filter((p): p is Project => typeof p === 'object' && Boolean(p.slug))
    .map((p, i) => ({
      '@type': 'ListItem' as const,
      position: i + 1,
      url: `${BASE_URL}/projects/${p.slug}`,
      name: p.name,
    }))

  const jsonLd = graph(
    {
      '@type': 'CollectionPage',
      name: category.categoryName,
      url: `${BASE_URL}${locale === 'fr' ? '/fr' : ''}${categoryPath}`,
      mainEntity: {
        '@type': 'ItemList',
        numberOfItems: projectItems.length,
        itemListElement: projectItems,
      },
    },
    breadcrumbList([
      { name: 'Home', path: '/' },
      { name: 'Projects', path: '/categories' },
      { name: category.categoryName, path: categoryPath },
    ]),
  )

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
      <ProjectListPage category={category} />
    </>
  )
}
