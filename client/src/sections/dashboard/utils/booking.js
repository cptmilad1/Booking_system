export function getBookingStart(value) {
  if (Array.isArray(value)) return value[0]
  if (typeof value !== 'string') return null
  const match = value.match(/\[?([^,]+)/)
  return match?.[1]?.trim() ?? null
}

export function getBookingStatus(status) {
  const labels = {
    pending: 'در انتظار تأیید',
    confirmed: 'تأیید شده',
    cancelled: 'لغو شده',
    completed: 'انجام شده',
    no_show: 'عدم حضور',
  }
  return labels[status] ?? status
}
