import { getLocale } from 'next-intl/server'

export default async function Loading() {
  const locale = await getLocale()
  return (
    <div
      role="progressbar"
      aria-label={locale === 'fr' ? 'Chargement' : 'Loading'}
      className="min-h-svh"
    >
      {/* With motion enabled, the curtain owns the visible loading bar. */}
      <div className="fixed bottom-3 left-(--grid-margin) hidden h-px w-[30vw] bg-white/75 motion-reduce:block" />
    </div>
  )
}
