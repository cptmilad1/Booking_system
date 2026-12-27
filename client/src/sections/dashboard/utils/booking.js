export function getBookingStart(value) {
  if (Array.isArray(value)) return value[0]
  if (typeof value !== 'string') return null
  const match = value.match(/\[?([^,]+)/)
  return match?.[1]?.trim() ?? null
}

export function getBookingStatus(status, t) {
  return t ? t(`bookingStatus.${status}`, { defaultValue: status }) : status
}
