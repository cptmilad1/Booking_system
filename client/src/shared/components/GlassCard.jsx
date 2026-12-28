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
      className={`rounded-3xl border border-[#24243a]/[0.07] bg-white/75 text-[#24243a] shadow-[0_14px_38px_rgba(42,43,82,0.08)] transition-colors duration-200 dark:border-white/10 dark:bg-[#1f243a]/85 dark:text-[#f2f3ff] ${className}`.trim()}
      {...props}
    >
      {children}
    </Glass>
  )
}
