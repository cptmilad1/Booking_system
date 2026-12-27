import { useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { ActionButton, Brand, GlassCard } from '../../../shared/components'
import { useGsapEntrance } from '../../../shared/hooks'
import { useAppStore } from '../../../shared/store/useAppStore'
import ThemeToggle from '../../../shared/components/ThemeToggle'
import LanguageToggle from '../../../shared/components/LanguageToggle'

export default function IntroPage() {
  const { t, i18n } = useTranslation()
  const highlights = t('intro.highlights', { returnObjects: true })
  const root = useRef(null)
  const navigate = useNavigate()
  const user = useAppStore((state) => state.user)
  const setAuthView = useAppStore((state) => state.setAuthView)
  useGsapEntrance(root)

  const openAuth = (view = 'signup') => {
    setAuthView(view)
    navigate(user ? '/dashboard' : '/auth')
  }

  return (
    <main
      className="mx-auto flex min-h-screen w-[min(1180px,calc(100%-64px))] flex-col bg-transparent font-vazirmatn text-[#24243a] max-md:w-[calc(100%-36px)]"
      ref={root}
      dir={i18n.language === "fa" ? "rtl" : "ltr"}
    >
      <header className="flex h-[76px] shrink-0 items-center justify-between border-b border-[#242820]/10 max-md:h-[66px]" data-enter>
        <Brand />
        <div className="flex items-center gap-2"><LanguageToggle /><ThemeToggle /><button className="cursor-pointer rounded-xl border border-[#7157f5]/20 bg-white/80 px-5 py-2.5 text-[13px] font-bold text-[#5944c7] shadow-sm transition hover:border-[#7157f5]/50 hover:text-[#7157f5] dark:bg-[#252a43]" onClick={() => openAuth('login')}>{t('common.login')}</button></div>
      </header>

      <section className="grid min-h-[500px] flex-1 grid-cols-[1fr_0.92fr] items-center gap-[clamp(36px,6vw,80px)] py-12 pb-9 max-md:min-h-0 max-md:grid-cols-1 max-md:gap-1 max-md:py-9 max-md:pb-2">
        <div className="pb-3" data-enter>
          <span className="inline-flex items-center gap-2 text-xs font-bold text-[#7157f5]">
            <span className="size-[7px] rounded-full bg-[#86a286] shadow-[0_0_0_4px_rgba(134,162,134,0.13)]" />
            {t('intro.eyebrow')}
          </span>
          <h1 className="my-5 text-[clamp(40px,4.2vw,52px)] leading-[1.5] font-extrabold tracking-[-1.5px] max-md:my-4 max-md:text-[34px] max-md:leading-[1.65] max-md:tracking-[-1px]">
            {t('intro.title')}<br /><span className="text-[#7157f5]">{t('intro.titleAccent')}</span>
          </h1>
          <p className="max-w-[430px] text-[15px] leading-[2] text-[#777a71] max-md:text-[13px]">
            {t('intro.description')}
          </p>
          <div className="mt-7 flex items-center gap-4 max-sm:flex-wrap">
            <ActionButton className="min-w-36 gap-3 shadow-[0_10px_26px_rgba(113,87,245,0.25)] hover:shadow-[0_12px_24px_rgba(232,117,50,0.3)]" onClick={() => openAuth('signup')}>
              {t('intro.start')} <span aria-hidden="true">←</span>
            </ActionButton>
            <button className="cursor-pointer rounded-xl border border-[#242820]/10 bg-white px-4 py-3 text-[12px] font-bold text-[#73766e] transition hover:border-[#242820]/20 hover:text-[#242820]" onClick={() => openAuth('login')}>{t('intro.existing')}</button>
          </div>
          <div className="mt-9 flex items-center gap-3 text-[11px] text-[#85877f] max-md:mt-6">
            <span className="flex flex-row pl-1" aria-hidden="true">
              <i className="-ml-1.5 grid size-[27px] place-items-center rounded-full border-2 border-white bg-[#dce5db] text-[10px] not-italic text-[#7157f5]">م</i>
              <i className="-ml-1.5 grid size-[27px] place-items-center rounded-full border-2 border-white bg-[#eee2d1] text-[10px] not-italic text-[#876e55]">ر</i>
              <i className="-ml-1.5 grid size-[27px] place-items-center rounded-full border-2 border-white bg-[#e4dfe8] text-[10px] not-italic text-[#6b6178]">ن</i>
            </span>
            <span>{t('intro.social')}</span>
          </div>
        </div>

        <div className="relative grid min-h-[360px] place-items-center overflow-hidden max-md:mt-1 max-md:min-h-[300px]" data-enter>
          <div className="absolute h-[285px] w-[365px] rotate-[-24deg] rounded-[50%] border border-[#35bed3]/10 max-md:h-[230px] max-md:w-[min(330px,90vw)]" />
          <div className="absolute h-[350px] w-[300px] rotate-[27deg] rounded-[50%] border border-[#7157f5]/10 max-md:h-[290px] max-md:w-[min(270px,76vw)]" />
          <GlassCard className="z-10 w-[min(360px,86%)] rounded-[25px] bg-white p-6 max-md:w-[min(350px,92%)]">
            <div className="mb-6 flex items-center justify-between">
              <span className="text-[11px] text-[#8a8c83]">{t('intro.next')}</span>
              <span className="flex items-center gap-1.5 rounded-full bg-[#edf3eb] px-2.5 py-1.5 text-[10px] text-[#527254]">
                <i className="size-1.5 rounded-full bg-[#70a175]" /> {t('intro.confirmed')}
              </span>
            </div>
            <div className="flex items-center gap-3">
              <div className="grid size-[43px] place-items-center rounded-[14px] bg-[#e8ede6] text-lg font-extrabold text-[#4a604c]">{t("intro.studioInitial")}</div>
              <div className="grid gap-1.5"><strong className="text-xs">{t('intro.studio')}</strong><span className="text-[11px] text-[#8a8c83]">{t('intro.service')}</span></div>
              <span className="mr-auto tracking-[2px] text-[#9a9c94]">•••</span>
            </div>
            <div className="mt-6 flex items-center gap-3">
              <div className="grid size-[43px] place-items-center rounded-[14px] bg-[#e8ede6] text-[13px] font-extrabold text-[#4a604c]">۲۴</div>
              <div className="grid gap-1.5"><strong className="text-xs">{t('intro.date')}</strong><span className="text-[11px] text-[#8a8c83]">{t('intro.time')}</span></div>
            </div>
            <div className="my-5 h-px bg-[#242820]/10" />
            <div className="flex items-center justify-between text-[11px] font-bold text-[#7157f5]"><span>{t('intro.details')}</span><span aria-hidden="true">←</span></div>
          </GlassCard>
          <GlassCard className="absolute bottom-10 left-0 z-20 flex items-center gap-2 rounded-2xl bg-white px-4 py-3 text-[11px] font-bold max-md:bottom-7">
            <span className="grid size-[23px] place-items-center rounded-full bg-[#769274] text-white">✓</span>
            {t('intro.registered')}
          </GlassCard>
          <span className="absolute right-1 bottom-1 text-[10px] text-[#93958d] max-md:right-2 max-md:-bottom-1">{t('intro.experience')}</span>
        </div>
      </section>

      <section className="grid grid-cols-3 gap-4 pb-10 max-md:grid-cols-1 max-md:gap-2.5 max-md:py-5 max-md:pb-8" aria-label={t("intro.benefits")}>
        {highlights.map((item, index) => (
          <GlassCard className="relative flex min-h-[108px] items-start gap-3 rounded-[20px] bg-white p-5 max-md:min-h-[88px] max-md:items-center" key={item.title} data-enter>
            <span className="grid size-[34px] shrink-0 place-items-center rounded-xl bg-[#ebefe8] text-[17px] text-[#7157f5]">{item.icon}</span>
            <div><h2 className="mb-2 mt-0 text-[13px]">{item.title}</h2><p className="m-0 text-[10px] leading-[1.9] text-[#898b82]">{item.text}</p></div>
            <span className="absolute top-4 left-4 text-[9px] text-[#b6b8af]">{String(index + 1).padStart(2, "0")}</span>
          </GlassCard>
        ))}
      </section>

      <footer className="mt-auto flex items-center justify-between border-t border-[#242820]/10 py-4 pb-5">
        <Brand />
        <span className="text-[10px] text-[#9a9c93]">{t('intro.footer')}</span>
      </footer>
    </main>
  )
}
