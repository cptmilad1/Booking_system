import { Glass } from 'glisse'

export default function GlassCard({ className = '', children, ...props }) {
  return (
    <Glass
      variant="clear"
      interactive
      style={{
        "--lg-glass-bend": "0.55",
        "--lg-glass-dispersion": "0.35",
        "--lg-glass-blur": "0",
        "--lg-rim-shine": "0.18",
      }}
      className={`rounded-3xl border border-[#242820]/[0.06] text-[#242820] shadow-[0_12px_36px_rgba(38,42,34,0.07)] ${className}`.trim()}
      {...props}
    >
      {children}
    </Glass>
  )
}
