import { GlassCard } from '../../../shared/components'

export default function StatCard({ icon, label, value, note, accent = false }) {
  return (
    <GlassCard className={`min-h-[138px] rounded-[18px] bg-white/45 p-[17px] backdrop-blur-xl max-md:min-h-[118px] max-md:p-3 ${accent ? 'border-[#e87532]/20' : ''}`} data-enter>
      <div className="flex items-center justify-between">
        <span className="grid size-[29px] place-items-center rounded-[10px] bg-[#dee7da]/75 text-sm text-[#435c4b]">{icon}</span>
        <span className="text-[9px] text-[#a0a197] max-md:hidden">{note}</span>
      </div>
      <p className="mb-1 mt-3.5 min-h-4 text-[10px] text-[#777a71] max-md:mt-3 max-md:min-h-[25px] max-md:text-[9px] max-md:leading-relaxed">{label}</p>
      <strong className="text-[22px] tracking-tight max-md:text-lg">{value}</strong>
    </GlassCard>
  )
}
