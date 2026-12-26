import { GlassCard } from '../../../shared/components'
import { formatDate, formatTime } from '../../../shared/utils'
import { getBookingStart, getBookingStatus } from '../utils/booking'

const statusClassNames = {
  confirmed: 'bg-[#edf3eb] text-[#5e795c]',
  pending: 'bg-[#f5efe4] text-[#9a7951]',
  cancelled: 'bg-[#f8ecea] text-[#a66c64]',
  no_show: 'bg-[#f8ecea] text-[#a66c64]',
  completed: 'bg-[#edf1f5] text-[#637a91]',
}

export default function BookingList({ bookings, services, isLoading, error, onRetry, onCancel, user }) {
  const serviceById = new Map(services.map((service) => [service.id, service]))

  if (isLoading) {
    return <GlassCard className="grid min-h-[150px] place-content-center justify-items-center gap-2.5 rounded-[18px] bg-white/45 p-5 text-[11px] text-[#85877f] backdrop-blur-xl"><span className="size-2 rounded-full bg-[#81947c]" />در حال دریافت قرارها...</GlassCard>
  }
  if (error) {
    return (
      <GlassCard className="grid min-h-[150px] place-content-center justify-items-center gap-2.5 rounded-[18px] bg-white/45 p-5 text-center text-[11px] text-[#a9483e] backdrop-blur-xl">
        <p className="m-0">{error}</p>
        <button type="button" className="cursor-pointer border-0 bg-transparent text-[11px] font-bold text-[#7157f5]" onClick={onRetry}>تلاش دوباره</button>
      </GlassCard>
    )
  }
  if (bookings.length === 0) {
    return (
      <GlassCard className="grid min-h-[150px] place-content-center justify-items-center gap-2.5 rounded-[18px] bg-white/45 p-5 text-center backdrop-blur-xl">
        <span className="text-[25px] text-[#81947c]">◷</span>
        <strong className="text-xs">هنوز قراری نداری</strong>
        <p className="m-0 text-[10px] text-[#8a8c83]">وقتی قراری ثبت کنی، جزئیاتش اینجا نمایش داده می‌شود.</p>
      </GlassCard>
    )
  }

  return (
    <div className="grid gap-2.5">
      {bookings.map((booking) => {
        const startsAt = getBookingStart(booking.during)
        const service = serviceById.get(booking.service_id)
        return (
          <GlassCard className="flex min-h-[83px] items-center gap-3 rounded-[19px] border border-white/70 bg-white/65 p-3 backdrop-blur-xl max-md:gap-2.5 max-md:p-2.5" key={booking.id}>
            <div className="grid size-12 shrink-0 content-center justify-items-center gap-0.5 rounded-[13px] bg-[#eeeaff] text-[#7157f5]">
              {startsAt && (
                <>
                  <strong className="text-[15px]">{new Intl.DateTimeFormat('fa-IR', { day: 'numeric' }).format(new Date(startsAt))}</strong>
                  <span className="text-[9px] text-[#818a7d]">{new Intl.DateTimeFormat('fa-IR', { month: 'short' }).format(new Date(startsAt))}</span>
                </>
              )}
            </div>
            <div className="grid min-w-0 gap-1.5">
              <strong className="overflow-hidden text-ellipsis whitespace-nowrap text-[11px]">{service?.title || booking.service_title || 'قرار رزرو شده'}</strong>
              <span className="text-[9px] text-[#8c8e85]">{startsAt ? `${formatDate(startsAt)}، ساعت ${formatTime(startsAt)}` : 'زمان قرار ثبت شده'}</span>
            </div>
            <span className={`mr-auto whitespace-nowrap rounded-full px-2.5 py-1.5 text-[9px] max-md:px-2 max-md:text-[8px] ${statusClassNames[booking.status] || 'bg-[#f0f0ec] text-[#777a71]'}`}>{getBookingStatus(booking.status)}</span>
            {user?.role === 'customer' && String(booking.customer_id) === String(user.id) && ['pending', 'confirmed'].includes(booking.status) && (
              <button
                type="button"
                className="cursor-pointer border-0 bg-transparent text-[9px] font-bold text-[#a9483e]"
                onClick={() => onCancel(booking.id)}
              >
                لغو
              </button>
            )}
            <span className="text-[15px] text-[#9ca196] max-md:hidden" aria-hidden="true">←</span>
          </GlassCard>
        )
      })}
    </div>
  )
}
