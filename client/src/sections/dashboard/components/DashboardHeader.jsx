import { ActionButton, Brand, GlassCard } from '../../../shared/components'
import { useTranslation } from 'react-i18next'
import LanguageToggle from '../../../shared/components/LanguageToggle'
import ThemeToggle from '../../../shared/components/ThemeToggle'

export default function DashboardHeader({ user, onLogout, onHome }) {
  const { t } = useTranslation()
  const displayName = user?.name || t('dashboard.greeting', { name: '' })
  return (
    <header className="my-4 shrink-0 max-md:my-3">
      <GlassCard className="flex h-[78px] items-center justify-between rounded-[22px] bg-white/45 px-5 shadow-[0_8px_24px_rgba(38,42,34,0.05)] backdrop-blur-xl max-md:h-[62px] max-md:px-3.5">
        <button className="border-0 bg-transparent p-0" onClick={onHome} aria-label={t("dashboard.homeLabel")}><Brand /></button>
        <nav className="flex items-center gap-3" aria-label="منوی اصلی">
          <LanguageToggle /><ThemeToggle />
          <span className="text-[11px] text-[#6e7168] max-md:hidden">{t("dashboard.greeting", { name: displayName })}</span>
          <span className="grid size-[34px] place-items-center rounded-xl bg-[#e5ebe2] text-[13px] font-bold text-[#435c4b]">{displayName.slice(0, 1)}</span>
          <ActionButton className="min-h-[35px] border border-[#242820]/10 px-3.5 text-[10px]" onClick={onLogout}>{t("common.logout")}</ActionButton>
        </nav>
      </GlassCard>
    </header>
  )
}
