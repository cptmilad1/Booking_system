import { useState } from 'react'
import { useTranslation } from 'react-i18next'

function ServiceRow({ service, user, bookingId, onBook }) {
  const { t, i18n } = useTranslation()
  const [startAt, setStartAt] = useState('')

  return (
    <article className="flex flex-wrap items-center gap-3 rounded-[20px] border border-white/70 bg-white/65 shadow-[0_16px_38px_rgba(54,48,112,0.08)] p-[13px] shadow-[0_10px_30px_rgba(38,42,34,0.06)] backdrop-blur-xl">
      <span className="grid size-[34px] place-items-center rounded-xl bg-[#eeeaff] text-[#7157f5]">◇</span>
      <div className="grid min-w-[120px] gap-1">
        <strong className="text-[11px]">{service.title}</strong>
        <span className="text-[9px] text-[#898b82]">{t('dashboard.serviceDuration', { minutes: service.duration_min })}</span>
      </div>
      <span className="mr-auto text-[10px] text-[#686e63]">
        {t('dashboard.price', { price: new Intl.NumberFormat(i18n.language === 'fa' ? 'fa-IR' : 'en-US').format(service.price_cents) })}
      </span>
      {user?.role === 'customer' && (
        <form
          className="flex w-full flex-wrap items-center gap-2"
          onSubmit={(event) => {
            event.preventDefault()
            onBook(service.id, startAt)
          }}
        >
          <label className="sr-only" htmlFor={`booking-time-${service.id}`}>{t('dashboard.bookTime', { service: service.title })}</label>
          <input
            id={`booking-time-${service.id}`}
            className="h-9 min-w-[190px] flex-1 rounded-lg border border-[#242820]/10 bg-white/80 px-2 text-[10px] text-[#242820]"
            type="datetime-local"
            value={startAt}
            onChange={(event) => setStartAt(event.target.value)}
            required
          />
          <button
            type="submit"
            disabled={bookingId === service.id}
            className="h-9 cursor-pointer rounded-lg border-0 bg-[#7157f5] px-3 text-[10px] font-bold text-white disabled:opacity-60"
          >
            {bookingId === service.id ? t('common.booking') : t('common.book')}
          </button>
        </form>
      )}
    </article>
  )
}

export default function ServiceList({ services, user, bookingId, onBook }) {
  const { t } = useTranslation()
  if (services.length === 0) {
    return <p className="text-[11px] text-[#8b8d84]">{t('dashboard.noServices')}</p>
  }

  return (
    <div className="grid gap-2.5">
      {services.slice(0, 6).map((service) => (
        <ServiceRow key={service.id} service={service} user={user} bookingId={bookingId} onBook={onBook} />
      ))}
    </div>
  )
}
