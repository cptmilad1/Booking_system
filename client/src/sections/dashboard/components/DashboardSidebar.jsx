import { GlassCard } from '../../../shared/components'
import { useTranslation } from 'react-i18next'

const links = [
  { id: 'upcoming', icon: '◷', label: 'dashboard.myBookings' },
  { id: 'services', icon: '◇', label: 'dashboard.availableServices' },
]

export default function DashboardSidebar({ selectedView, onSelect, counts }) {\n  const { t } = useTranslation()
  return (
    <aside className="pt-[39px] max-md:order-2 max-md:pb-6 max-md:pt-0">
      <p className="mb-[13px] px-3 text-[10px] text-[#a0a197] max-md:hidden">{t('dashboard.workspace')}</p>
      <nav className="grid gap-1 max-md:flex max-md:rounded-[15px] max-md:border max-md:border-[#242820]/[0.07] max-md:bg-white/40 max-md:p-1 max-md:backdrop-blur-xl" aria-label={t("dashboard.sectionsLabel")}>
        {links.map((link) => (
          <button
            type="button"
            className={`flex w-full cursor-pointer items-center gap-2.5 rounded-xl border-0 px-3 py-3 text-right text-[11px] max-md:justify-center max-md:gap-1.5 max-md:px-2.5 max-md:py-2.5 max-md:text-[10px] ${selectedView === link.id ? 'bg-[#eeeaff] font-bold text-[#31483a]' : 'bg-transparent text-[#777a71] hover:bg-[#7157f5]/[0.06]'}`}
            onClick={() => onSelect(link.id)}
            key={link.id}
          >
            <span className="w-5 text-base max-md:w-auto">{link.icon}</span>
            <span>{t(link.label)}</span>
            <span className="mr-auto text-[10px] text-[#a2a49b] max-md:mr-0">{counts[link.id]}</span>
          </button>
        ))}
      </nav>
      <GlassCard className="mt-11 rounded-[20px] border border-[#7157f5]/10 bg-white/65 p-4 backdrop-blur-xl max-md:hidden">
        <span className="mb-3.5 grid size-[22px] place-items-center rounded-full bg-[#8a9e85] text-[11px] text-white">?</span>
        <strong className="text-[10px]">{t('dashboard.help')}</strong>
        <p className="mb-0 mt-2 text-[9px] leading-relaxed text-[#898b82]">{t('dashboard.helpText')}</p>
      </GlassCard>
    </aside>
  )
}
