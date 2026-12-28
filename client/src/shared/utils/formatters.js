export const formatDate = (value, locale = 'fa-IR') => new Intl.DateTimeFormat(locale, { weekday: 'short', month: 'long', day: 'numeric' }).format(new Date(value))
export const formatTime = (value, locale = 'fa-IR') => new Intl.DateTimeFormat(locale, { hour: '2-digit', minute: '2-digit' }).format(new Date(value))
export const formatPrice = (value, locale = 'fa-IR') => `${new Intl.NumberFormat(locale).format(value)} cents`
