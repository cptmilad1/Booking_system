import { useRef, useState } from 'react'
import { useGsapEntrance } from '../../../shared/hooks'
import { useAppStore } from '../../../shared/store/useAppStore'
import { authApi } from '../../auth/api/authApi'
import DashboardHeader from '../components/DashboardHeader'
import DashboardSidebar from '../components/DashboardSidebar'
import StatCard from '../components/StatCard'
import BookingList from '../components/BookingList'
import { useDashboardData } from '../hooks/useDashboardData'
import { useDashboardStore } from '../store/useDashboardStore'
import { getBookingStart } from '../utils/booking'

export default function DashboardPage() {
  const root = useRef(null)
  const [logoutError, setLogoutError] = useState('')
  const user = useAppStore((state) => state.user)
  const clearUser = useAppStore((state) => state.clearUser)
  const setActivePage = useAppStore((state) => state.setActivePage)
  const selectedView = useDashboardStore((state) => state.selectedView)
  const setSelectedView = useDashboardStore((state) => state.setSelectedView)
  const { bookings, services, isLoading, error, reload } = useDashboardData()
  useGsapEntrance(root)

  const upcomingBookings = bookings.filter((booking) => {
    const start = getBookingStart(booking.during)
    return ['pending', 'confirmed'].includes(booking.status) && start && new Date(start) > new Date()
  })

  const logout = async () => {
    setLogoutError('')
    try {
      await authApi.logout()
      clearUser()
      setActivePage('intro')
    } catch (requestError) {
      setLogoutError(requestError.message)
    }
  }

  const todayLabel = new Intl.DateTimeFormat('fa-IR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(new Date())

  return (
    <main className="relative isolate min-h-screen overflow-hidden bg-gradient-to-br from-[#f7eee5] via-[#f0f3ed] to-[#e6eee8] font-vazirmatn text-[#242820]" ref={root} dir="rtl">
      <div aria-hidden="true" className="pointer-events-none absolute -right-32 -top-40 size-[520px] rounded-full bg-[#e87532]/15 blur-[120px] max-md:-right-40 max-md:-top-28 max-md:size-[360px] " />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-48 -left-36 size-[560px] rounded-full bg-[#78977a]/20 blur-[130px] max-md:-bottom-32 max-md:-left-40 max-md:size-[380px] " />
      <div aria-hidden="true" className="pointer-events-none absolute left-[36%] top-[38%] size-[300px] rounded-full bg-[#f7d8bd]/25 blur-[110px] max-md:hidden " />
      <div className="relative mx-auto flex min-h-screen w-[min(1180px,calc(100%-64px))] flex-col max-md:w-[calc(100%-36px)]">
        <DashboardHeader user={user} onLogout={logout} onHome={() => setActivePage('intro')} />
        <div className="grid flex-1 grid-cols-[220px_1fr] gap-[45px] max-md:flex max-md:flex-col max-md:gap-0">
          <DashboardSidebar
            selectedView={selectedView}
            onSelect={setSelectedView}
            counts={{ upcoming: upcomingBookings.length, services: services.length }}
          />
          <section className="min-w-0 py-[42px] pb-6 max-md:py-[30px] max-md:pb-4">
          <div className="flex items-center justify-between" data-enter>
            <div>
              <span className="inline-flex items-center gap-2 text-xs font-bold text-[#697468]">
                <span className="size-[7px] rounded-full bg-[#86a286] shadow-[0_0_0_4px_rgba(134,162,134,0.13)]" />
                {todayLabel}
              </span>
              <h1 className="mb-1.5 mt-3 text-[28px] font-bold tracking-tight max-md:text-[23px]">
                روزت به‌خیر{user?.name ? `، ${user.name.split(' ')[0]}` : ''}.
              </h1>
              <p className="m-0 text-[11px] text-[#85877f]">نگاهی به برنامه‌ها و قرارهایت بینداز.</p>
            </div>
            <div className="text-[76px] font-extrabold text-[#5e785f]/[0.11] max-md:text-[55px]" aria-hidden="true">ن</div>
          </div>

          {logoutError && <p className="mt-4 text-[11px] leading-relaxed text-[#a9483e]" role="alert">{logoutError}</p>}

          <div className="mt-[27px] grid grid-cols-3 gap-[13px] max-md:mt-[21px] max-md:gap-2">
            <StatCard icon="◷" label="قرارهای پیش‌رو" value={isLoading ? '—' : upcomingBookings.length} note="قرارهای فعال" accent />
            <StatCard icon="◇" label="خدمات در دسترس" value={isLoading ? '—' : services.length} note="برای انتخاب" />
            <StatCard icon="✓" label="قرارهای تکمیل‌شده" value={isLoading ? '—' : bookings.filter((item) => item.status === 'completed').length} note="تا امروز" />
          </div>

          <section className="mt-[35px] max-md:mt-[29px]" data-enter>
            <div className="mb-[15px] flex items-end justify-between">
              <div>
                <span className="text-[9px] font-bold text-[#9a9c93]">برنامه‌ی تو</span>
                <h2 className="mb-0 mt-1 text-[17px] font-bold">{selectedView === 'upcoming' ? 'قرارهای پیش‌رو' : 'خدمات در دسترس'}</h2>
              </div>
              <span className="text-[10px] text-[#999b92]">{selectedView === 'upcoming' ? upcomingBookings.length : services.length} مورد</span>
            </div>
            {selectedView === 'upcoming' ? (
              <BookingList bookings={upcomingBookings} services={services} isLoading={isLoading} error={error} onRetry={reload} />
            ) : error ? (
              <div className="grid min-h-[150px] place-content-center justify-items-center gap-2.5 rounded-[18px] border border-white/60 bg-white/45 p-5 text-center text-[11px] text-[#a9483e] shadow-[0_12px_36px_rgba(38,42,34,0.07)] backdrop-blur-xl">
                <p className="m-0">{error}</p>
                <button type="button" className="cursor-pointer border-0 bg-transparent text-[11px] font-bold text-[#435c4b]" onClick={reload}>تلاش دوباره</button>
              </div>
            ) : isLoading ? (
              <div className="grid min-h-[150px] place-content-center justify-items-center gap-2.5 rounded-[18px] border border-white/60 bg-white/45 p-5 text-[11px] text-[#85877f] shadow-[0_12px_36px_rgba(38,42,34,0.07)] backdrop-blur-xl">
                <span className="size-2 rounded-full bg-[#81947c]" /> در حال دریافت خدمات...
              </div>
            ) : (
              <div className="grid gap-2.5">
                {services.length === 0
                  ? <p className="text-[11px] text-[#8b8d84]">فعلاً خدمتی برای نمایش وجود ندارد.</p>
                  : services.slice(0, 6).map((service) => (
                    <article className="flex min-h-[68px] items-center gap-3 rounded-2xl border border-white/60 bg-white/45 p-[13px] shadow-[0_10px_30px_rgba(38,42,34,0.06)] backdrop-blur-xl" key={service.id}>
                      <span className="grid size-[34px] place-items-center rounded-xl bg-[#e9eee7] text-[#435c4b]">◇</span>
                      <div className="grid gap-1">
                        <strong className="text-[11px]">{service.title}</strong>
                        <span className="text-[9px] text-[#898b82]">{service.duration_min} دقیقه</span>
                      </div>
                      <span className="mr-auto text-[10px] text-[#686e63]">{new Intl.NumberFormat('fa-IR').format(service.price_cents)} سنت</span>
                    </article>
                  ))}
              </div>
            )}
          </section>
          <footer className="pt-8 text-center text-[9px] text-[#a0a197]">با خیال آسوده برنامه‌ریزی کن <span className="mr-1 text-[#879a81]">✦</span></footer>
          </section>
        </div>
      </div>
    </main>
  )
}
