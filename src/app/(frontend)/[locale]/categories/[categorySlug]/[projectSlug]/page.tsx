import { permanentRedirect } from 'next/navigation'
import type { Metadata } from 'next'

// This route exists only to catch old /categories/:cat/:project URLs.
// The next.config redirect handles most cases; this is a safety net.
export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; categorySlug: string; projectSlug: string }>
}): Promise<Metadata> {
  const { projectSlug, locale } = await params
  return { alternates: { canonical: `${locale === 'fr' ? '/fr' : ''}/projects/${projectSlug}` } }
}

export default async function Page({
  params,
}: {
  params: Promise<{ locale: string; categorySlug: string; projectSlug: string }>
}) {
  const { projectSlug, locale } = await params
  permanentRedirect(`${locale === 'fr' ? '/fr' : ''}/projects/${projectSlug}`)
}
