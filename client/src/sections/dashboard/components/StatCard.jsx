import { GlassCard } from '../../../shared/components'

const tones = {
  violet: { icon: 'bg-[#eeeaff] text-[#7157f5]', edge: 'border-[#7157f5]/20' },
  cyan: { icon: 'bg-[#e2f8fb] text-[#1597ad]', edge: 'border-[#35bed3]/20' },
  coral: { icon: 'bg-[#fff0e9] text-[#e87552]', edge: 'border-[#ff805d]/20' },
}

export default function StatCard({ icon, label, value, note, accent = false, tone = 'violet' }) {
  const palette = tones[tone] || tones.violet
  return (
    <GlassCard className={`min-h-[138px] rounded-[20px] border bg-white/65 p-[17px] backdrop-blur-xl max-md:min-h-[118px] max-md:p-3 ${accent ? palette.edge : 'border-white/70'}`} data-enter>
      <div className="flex items-center justify-between">
        <span className={`grid size-[31px] place-items-center rounded-[11px] text-sm ${palette.icon}`}>{icon}</span>
        <span className="text-[9px] text-[#a0a197] max-md:hidden">{note}</span>
      </div>
      <p className="mb-1 mt-3.5 min-h-4 text-[10px] text-[#777a71] max-md:mt-3 max-md:min-h-[25px] max-md:text-[9px] max-md:leading-relaxed">{label}</p>
      <strong className="text-[25px] tracking-tight max-md:text-lg">{value}</strong>
    </GlassCard>
  )
}
