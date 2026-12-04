import { ActionButton, Brand, GlassCard } from '../../../shared/components'

export default function DashboardHeader({ user, onLogout, onHome }) {
  const displayName = user?.name || 'دوست نوبتی'
  return (
    <header className="relative isolate my-4 shrink-0 overflow-hidden rounded-[26px] bg-gradient-to-br from-[#f7e9dc] via-[#f2f1e9] to-[#e5eee4] p-[5px] max-md:my-3">
      <div aria-hidden="true" className="pointer-events-none absolute -left-8 -top-12 size-36 rounded-full bg-[#e87532]/25 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-16 right-1/3 size-40 rounded-full bg-[#6f8b70]/25 blur-3xl" />
      <GlassCard className="relative flex h-[78px] items-center justify-between rounded-[22px] bg-white/55 px-5 shadow-[0_8px_24px_rgba(38,42,34,0.05)] max-md:h-[62px] max-md:px-3.5">
        <button className="border-0 bg-transparent p-0" onClick={onHome} aria-label="رفتن به صفحه‌ی معرفی"><Brand /></button>
        <nav className="flex items-center gap-3" aria-label="منوی اصلی">
          <span className="text-[11px] text-[#6e7168] max-md:hidden">سلام، {displayName}</span>
          <span className="grid size-[34px] place-items-center rounded-xl bg-[#e5ebe2] text-[13px] font-bold text-[#435c4b]">{displayName.slice(0, 1)}</span>
          <ActionButton className="min-h-[35px] border border-[#242820]/10 px-3.5 text-[10px]" onClick={onLogout}>خروج</ActionButton>
        </nav>
      </GlassCard>
    </header>
  )
}
