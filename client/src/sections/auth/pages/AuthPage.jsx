import { useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate } from 'react-router-dom'
import { ActionButton, Brand } from '../../../shared/components'
import { useGsapEntrance } from '../../../shared/hooks'
import { useAppStore } from '../../../shared/store/useAppStore'
import { useAuthForm } from '../hooks/useAuthForm'
import AuthForm from '../components/AuthForm'
import ThemeToggle from '../../../shared/components/ThemeToggle'
import LanguageToggle from '../../../shared/components/LanguageToggle'

export default function AuthPage() {
  const { t, i18n } = useTranslation()
  const root = useRef(null)
  const authView = useAppStore((state) => state.authView)
  const setAuthView = useAppStore((state) => state.setAuthView)
  const navigate = useNavigate()
  const auth = useAuthForm()
  useGsapEntrance(root)

  const switchMode = (mode) => {
    auth.reset()
    setAuthView(mode)
  }

  return (
    <main className="mx-auto flex min-h-screen w-[min(1180px,calc(100%-64px))] flex-col bg-transparent font-vazirmatn text-[#24243a] max-md:w-[calc(100%-36px)]" ref={root} dir={i18n.language === "fa" ? "rtl" : "ltr"}>
      <header className="flex h-[76px] shrink-0 items-center justify-between border-b border-[#242820]/10 max-md:h-[66px]" data-enter>
        <button className="border-0 bg-transparent p-0" onClick={() => navigate('/intro')} aria-label={t("auth.introPage")}><Brand /></button>
        <div className="flex items-center gap-2"><LanguageToggle /><ThemeToggle /><button className="cursor-pointer rounded-xl border border-[#7157f5]/15 bg-white/80 px-4 py-2.5 text-[12px] font-bold text-[#5944c7] shadow-sm dark:bg-[#252a43]" onClick={() => navigate('/intro')}>{t('auth.backHome')}</button></div>
      </header>
      <section className="grid flex-1 grid-cols-[0.9fr_1fr] items-center gap-[8%] px-[3%] py-[43px] pb-[60px] max-md:grid-cols-1 max-md:gap-[15px] max-md:px-0 max-md:py-6 max-md:pb-10">
        <div className="relative flex min-h-[460px] flex-col justify-center overflow-hidden max-md:min-h-0 max-md:px-0.5 max-md:pt-3" data-enter>
          <span className="inline-flex items-center gap-2 text-xs font-bold text-[#697468]">
            <span className="size-[7px] rounded-full bg-[#86a286] shadow-[0_0_0_4px_rgba(134,162,134,0.13)]" />
            {t('auth.tagline')}
          </span>
          <h2 className="my-6 text-[clamp(38px,4vw,54px)] leading-[1.37] font-extrabold tracking-[-2.7px] max-md:my-3 max-md:text-[32px]">
            {t('auth.title')}<br /><span className="text-[#435c4b]">{t('auth.titleAccent')}</span>
          </h2>
          <p className="m-0 max-w-[365px] text-sm leading-[2.15] text-[#777a71] max-md:text-[11px]">
            {t('auth.description')}
          </p>
          <div className="pointer-events-none absolute -bottom-[180px] left-[-55px] text-[430px] leading-none font-extrabold text-[#5e785f]/[0.055] max-md:-bottom-[120px] max-md:left-[-15px] max-md:text-[260px]" aria-hidden="true">ن</div>
        </div>
        <div className="mx-auto w-full max-w-[440px] justify-self-center">
          {!auth.isVerifying && (
            <div className="mx-auto mb-[15px] flex w-max gap-1 rounded-[13px] border border-[#242820]/[0.08] bg-white p-1 shadow-sm" data-enter>
              <button
                type="button"
                className={`min-w-[75px] cursor-pointer rounded-[10px] border-0 px-3 py-2 text-[11px] ${authView === 'login' ? 'bg-[#fff3ea] font-bold text-[#cf6124]' : 'bg-white text-[#878980]'}`}
                onClick={() => switchMode('login')}
              >{t('common.login')}</button>
              <button
                type="button"
                className={`min-w-[75px] cursor-pointer rounded-[10px] border-0 px-3 py-2 text-[11px] ${authView === 'signup' ? 'bg-[#fff3ea] font-bold text-[#cf6124]' : 'bg-white text-[#878980]'}`}
                onClick={() => switchMode('signup')}
              >{t('common.signup')}</button>
            </div>
          )}
          <AuthForm auth={auth} />
          {!auth.isVerifying && (
            <p className="mt-[18px] text-center text-[11px] text-[#85877f]" data-enter>
              {authView === 'signup' ? t('auth.hasAccount') : t('auth.noAccount')}
              <button
                className="mr-2 cursor-pointer border-0 bg-transparent p-0 font-bold text-[#435c4b]"
                type="button"
                onClick={() => switchMode(authView === 'signup' ? 'login' : 'signup')}
              >
                {authView === 'signup' ? t('auth.signIn') : '{t('common.signup')} کن'}
              </button>
            </p>
          )}
          {authView === 'login' && !auth.isVerifying && (
            <Link className="mt-3 block text-center text-[11px] font-bold text-[#435c4b]" to="/forgot-password">
              {t('auth.forgot')}
            </Link>
          )}
          <ActionButton tint="#ffffff" className="mt-3 w-full border border-[#242820]/10" onClick={() => navigate('/intro')}>{t('auth.introPage')}</ActionButton>
        </div>
      </section>
    </main>
  )
}
