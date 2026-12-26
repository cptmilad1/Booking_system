import { Button } from 'glisse'

const PRIMARY_TINT = '#7157f5'

export default function ActionButton({
  children,
  variant = 'filled',
  tint,
  className = '',
  ...props
}) {
  const resolvedTint = tint ?? (variant === 'filled' ? PRIMARY_TINT : undefined)
  const textColor = resolvedTint === PRIMARY_TINT ? 'text-white' : 'text-[#24243a] dark:text-white'

  return (
    <Button
      variant={variant}
      tint={resolvedTint}
      className={`min-h-11 rounded-2xl font-[inherit] text-sm font-bold transition-all duration-200 hover:-translate-y-0.5 ${textColor} ${className}`.trim()}
      {...props}
    >
      {children}
    </Button>
  )
}
