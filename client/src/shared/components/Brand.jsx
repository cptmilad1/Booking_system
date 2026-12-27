import { useTranslation } from 'react-i18next'

export default function Brand({ light = false }) {
  const { t } = useTranslation()
  return (
    <span className={`inline-flex items-center gap-2.5 text-[19px] font-extrabold tracking-tight ${light ? 'text-white' : 'text-[#24243a] dark:text-white'}`}>
      <span className="grid size-[35px] place-items-center rounded-xl bg-gradient-to-br from-[#8267ff] via-[#7157f5] to-[#35bed3] text-xl text-white shadow-[0_6px_18px_rgba(113,87,245,0.28)]" aria-hidden="true">ن</span>
      <span>{t('common.brand')}</span>
    </span>
  )
}
