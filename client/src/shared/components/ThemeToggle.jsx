import { useTranslation } from 'react-i18next'
import { useAppStore } from '../store/useAppStore'

export default function ThemeToggle() {
  const { t } = useTranslation()
  const theme = useAppStore((state) => state.theme)
  const toggleTheme = useAppStore((state) => state.toggleTheme)
  const isDark = theme === 'dark'

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-[#7157f5]/15 bg-white/75 px-3 text-[11px] font-bold text-[#5944c7] shadow-sm transition hover:-translate-y-0.5 hover:border-[#7157f5]/35 dark:border-white/10 dark:bg-[#252a43] dark:text-[#c9c0ff]"
      aria-label={isDark ? t('common.themeLight') : t('common.themeDark')}
      aria-pressed={isDark}
      title={isDark ? t('common.themeLight') : t('common.themeDark')}
    >
      <span className="text-base" aria-hidden="true">{isDark ? '☀' : '☾'}</span>
      <span>{isDark ? t('common.themeLight') : t('common.themeDark')}</span>
    </button>
  )
}
