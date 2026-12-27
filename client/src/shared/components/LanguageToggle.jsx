import { useAppStore } from '../store/useAppStore'

export default function LanguageToggle() {
  const language = useAppStore((state) => state.language)
  const toggleLanguage = useAppStore((state) => state.toggleLanguage)

  return (
    <button
      type="button"
      onClick={toggleLanguage}
      className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-[#35bed3]/25 bg-white/75 px-3 text-[11px] font-bold text-[#147f91] shadow-sm transition hover:-translate-y-0.5 hover:border-[#35bed3]/50 dark:border-white/10 dark:bg-[#252a43] dark:text-[#8be4ef]"
      aria-label={language === 'fa' ? 'Switch to English' : 'تغییر زبان به فارسی'}
      title={language === 'fa' ? 'English' : 'فارسی'}
    >
      <span aria-hidden="true">文</span>
      <span>{language === 'fa' ? 'EN' : 'فا'}</span>
    </button>
  )
}
