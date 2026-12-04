import { Button } from 'glisse'

const PRIMARY_TINT = '#e87532'

export default function ActionButton({
  children,
  variant = 'filled',
  tint,
  className = '',
  ...props
}) {
  const resolvedTint = tint ?? (variant === 'filled' ? PRIMARY_TINT : undefined)
  const textColor = resolvedTint === PRIMARY_TINT ? 'text-white' : 'text-[#242820]'

  return (
    <Button
      variant={variant}
      tint={resolvedTint}
      className={`min-h-11 rounded-2xl font-[inherit] text-sm font-bold ${textColor} ${className}`.trim()}
      {...props}
    >
      {children}
    </Button>
  )
}
