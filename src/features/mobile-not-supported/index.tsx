import { useTranslations } from 'next-intl'

export function MobileNotSupported() {
  const t = useTranslations('mobile')

  return (
    <div className="fixed inset-0 hidden max-[426px]:flex z-[99999] flex-col justify-center items-center text-white text-[16px]">
      <p className="text-center">{t('message')}</p>
    </div>
  )
}
