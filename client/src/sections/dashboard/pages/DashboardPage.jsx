import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { useGsapEntrance } from '../../../shared/hooks'
import { useAppStore } from '../../../shared/store/useAppStore'
import { authApi } from '../../auth/api/authApi'
import DashboardHeader from '../components/DashboardHeader'
import DashboardSidebar from '../components/DashboardSidebar'
import StatCard from '../components/StatCard'
import BookingList from '../components/BookingList'
import { useDashboardData } from '../hooks/useDashboardData'
import { useBookingUpdates } from '../hooks/useBookingUpdates'
import { useDashboardStore } from '../store/useDashboardStore'
import { dashboardApi } from '../api/dashboardApi'
import ServiceList from '../components/ServiceList'
import { getBookingStart } from '../utils/booking'

export default function DashboardPage() {
  const { t, i18n } = useTranslation()
  const root = useRef(null)
  const [actionError, setActionError] = useState('')
  const [bookingId, setBookingId] = useState(null)
  const navigate = useNavigate()
  const user = useAppStore((state) => state.user)
  const clearUser = useAppStore((state) => state.clearUser)
  const selectedView = useDashboardStore((state) => state.selectedView)
  const setSelectedView = useDashboardStore((state) => state.setSelectedView)
  const { bookings, services, isLoading, error, reload } = useDashboardData(user)
  const connectionError = useBookingUpdates(reload)
  useGsapEntrance(root)

  const upcomingBookings = bookings.filter((booking) => {
    const start = getBookingStart(booking.during)
    return ['pending', 'confirmed'].includes(booking.status) && start && new Date(start) > new Date()
  })

  const logout = async () => {
    setActionError('')
    try {
      await authApi.logout()
      clearUser()
      navigate('/intro')
    } catch (requestError) {
      setActionError(requestError.message)
    }
  }

  const createBooking = async (serviceId, localStartAt) => {
    setActionError('')
    setBookingId(serviceId)
    try {
      const startAt = new Date(localStartAt).toISOString()
      await dashboardApi.createBooking({ service_id: serviceId, start_at: startAt })
      await reload()
      setSelectedView('upcoming')
    } catch (requestError) {
      setActionError(requestError.message)
    } finally {
      setBookingId(null)
    }
  }

  const cancelBooking = async (id) => {
    setActionError('')
    try {
      await dashboardApi.updateBooking(id, { status: 'cancelled' })
      await reload()
    } catch (requestError) {
      setActionError(requestError.message)
    }
  }

  const todayLabel = new Intl.DateTimeFormat(i18n.language === 'fa' ? 'fa-IR' : 'en-US', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(new Date())

  return (
    <main className="relative isolate min-h-screen overflow-hidden font-vazirmatn text-[#24243a]" ref={root} dir={i18n.language === "fa" ? "rtl" : "ltr"}>
      <div aria-hidden="true" className="pointer-events-none absolute inset-0" />
      <div className="relative mx-auto flex min-h-screen w-[min(1240px,calc(100%-64px))] flex-col max-md:w-[calc(100%-36px)]">
        <DashboardHeader user={user} onLogout={logout} onHome={() => navigate('/intro')} />
        <div className="grid flex-1 grid-cols-[230px_1fr] gap-[32px] max-md:flex max-md:flex-col max-md:gap-0">
          <DashboardSidebar
            selectedView={selectedView}
            onSelect={setSelectedView}
            counts={{ upcoming: upcomingBookings.length, services: services.length }}
          />
          <section className="min-w-0 py-[42px] pb-6 max-md:py-[30px] max-md:pb-4">
          <div className="flex items-center justify-between" data-enter>
            <div>
              <span className="inline-flex items-center gap-2 text-xs font-bold text-[#7157f5]">
                <span className="size-[7px] rounded-full bg-[#86a286] shadow-[0_0_0_4px_rgba(134,162,134,0.13)]" />
                {todayLabel}
              </span>
              <h1 className="mb-1.5 mt-3 text-[28px] font-bold tracking-tight max-md:text-[23px]">
                {t('dashboard.goodDay', { name: user?.name ? `${i18n.language === 'fa' ? '، ' : ', '}${user.name.split(' ')[0]}` : '' })}
              </h1>
              <p className="m-0 text-[11px] text-[#85877f]">{t('dashboard.overview')}</p>
            </div>
            <div className="text-[76px] font-extrabold text-[#7157f5]/[0.12] max-md:text-[55px]" aria-hidden="true">{t("common.brandInitial")}</div>
          </div>

          {actionError && <p className="mt-4 text-[11px] leading-relaxed text-[#a9483e]" role="alert">{actionError}</p>}
          {connectionError && <p className="mt-2 text-[10px] leading-relaxed text-[#8a795c]" role="status">{connectionError}</p>}

          <div className="mt-[27px] grid grid-cols-3 gap-[13px] max-md:mt-[21px] max-md:gap-2">
            <StatCard icon="◷" label={t("dashboard.upcoming")} value={isLoading ? '—' : upcomingBookings.length} note={t("dashboard.active")} accent tone="violet" />
            <StatCard icon="✦" label={t("dashboard.services")} value={isLoading ? '—' : services.length} note={t("dashboard.choose")} tone="cyan" />
            <StatCard icon="✓" label={t("dashboard.completed")} value={isLoading ? '—' : bookings.filter((item) => item.status === 'completed').length} note={t("dashboard.untilToday")} tone="coral" />
          </div>

          <section className="mt-[35px] max-md:mt-[29px]" data-enter>
            <div className="mb-[15px] flex items-end justify-between">
              <div>
                <span className="text-[9px] font-bold text-[#9a9c93]">{t('dashboard.yourPlan')}</span>
                <h2 className="mb-0 mt-1 text-[17px] font-bold">{selectedView === 'upcoming' ? t('dashboard.upcoming') : t('dashboard.services')}</h2>
              </div>
              <span className="text-[10px] text-[#999b92]">{selectedView === 'upcoming' ? upcomingBookings.length : services.length} {t('common.items')}</span>
            </div>
            {selectedView === 'upcoming' ? (
              <BookingList bookings={upcomingBookings} services={services} isLoading={isLoading} error={error} onRetry={reload} onCancel={cancelBooking} user={user} />
            ) : error ? (
              <div className="grid min-h-[150px] place-content-center justify-items-center gap-2.5 rounded-[18px] border border-white/60 bg-white/45 p-5 text-center text-[11px] text-[#a9483e] shadow-[0_12px_36px_rgba(38,42,34,0.07)] backdrop-blur-xl">
                <p className="m-0">{error}</p>
                <button type="button" className="cursor-pointer border-0 bg-transparent text-[11px] font-bold text-[#7157f5]" onClick={reload}>{t('common.retry')}</button>
              </div>
            ) : isLoading ? (
              <div className="grid min-h-[150px] place-content-center justify-items-center gap-2.5 rounded-[18px] border border-white/60 bg-white/45 p-5 text-[11px] text-[#85877f] shadow-[0_12px_36px_rgba(38,42,34,0.07)] backdrop-blur-xl">
                <span className="size-2 rounded-full bg-[#81947c]" /> {t('dashboard.fetchServices')}
              </div>
            ) : (
              <div className="grid gap-2.5">
                <ServiceList services={services} user={user} bookingId={bookingId} onBook={createBooking} />
              </div>
            )}
          </section>
          <footer className="pt-8 text-center text-[9px] text-[#a0a197]">{t('dashboard.registered')} <span className="mr-1 text-[#879a81]">✦</span></footer>
          </section>
        </div>
      </div>
    </main>
  )
}
