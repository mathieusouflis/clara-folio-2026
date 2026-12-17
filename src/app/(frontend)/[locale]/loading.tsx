import { getLocale } from 'next-intl/server'

export default async function Loading() {
  const locale = await getLocale()
  return (
    <div
      role="progressbar"
      aria-label={locale === 'fr' ? 'Chargement' : 'Loading'}
      className="min-h-svh"
    >
      <div className="fixed inset-x-0 top-0 h-0.5 bg-white motion-safe:animate-pulse z-[10001]" />
    </div>
  )
}
