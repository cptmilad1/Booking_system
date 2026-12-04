const persianDate = new Intl.DateTimeFormat('fa-IR', {
  weekday: 'short',
  month: 'long',
  day: 'numeric',
})

const persianTime = new Intl.DateTimeFormat('fa-IR', {
  hour: '2-digit',
  minute: '2-digit',
})

const persianPrice = new Intl.NumberFormat('fa-IR')

export const formatDate = (value) => persianDate.format(new Date(value))
export const formatTime = (value) => persianTime.format(new Date(value))
export const formatPrice = (value) => `${persianPrice.format(value)} سنت`
