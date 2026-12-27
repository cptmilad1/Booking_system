import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { ActionButton, Brand, GlassCard } from '../../../shared/components'
import { authApi } from '../api/authApi'
import ThemeToggle from '../../../shared/components/ThemeToggle'
import LanguageToggle from '../../../shared/components/LanguageToggle'

export default function ForgotPasswordPage() {
  const { t, i18n } = useTranslation()
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const { register, handleSubmit, formState: { errors } } = useForm()

  const submit = handleSubmit(async ({ email }) => {
    setError('')
    setMessage('')
    setIsSubmitting(true)
    try {
      const result = await authApi.requestPasswordReset(email.trim())
      setMessage(result.msg || t('password.success'))
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setIsSubmitting(false)
    }
  })

  return (
    <main className="mx-auto flex min-h-screen w-[min(1180px,calc(100%-64px))] flex-col bg-transparent font-vazirmatn text-[#24243a] max-md:w-[calc(100%-36px)]" dir={i18n.language === 'fa' ? 'rtl' : 'ltr'}>
      <header className="flex h-[76px] items-center justify-between border-b border-[#242820]/10">
        <Link to="/intro" aria-label={t('auth.backHome')}><Brand /></Link>
        <div className="flex items-center gap-3"><LanguageToggle /><ThemeToggle /><Link className="text-xs font-bold text-[#7157f5]" to="/auth">{t('auth.backToLogin')}</Link></div>
      </header>
      <section className="grid flex-1 place-items-center py-10">
        <GlassCard className="w-full max-w-[440px] rounded-[26px] bg-white p-[30px] max-sm:p-5">
          <h1 className="mb-2 mt-0 text-[25px] font-bold">{t('auth.forgotTitle')}</h1>
          <p className="mb-6 text-[11px] leading-[1.9] text-[#85877f]">{t('auth.forgotDescription')}</p>
          <form className="grid gap-4" onSubmit={submit}>
            <label className="grid gap-2 text-[11px] font-bold">
              {t('auth.email')}
              <input
                className="h-11 rounded-xl border border-[#242820]/10 bg-white/75 px-3 text-xs outline-none focus:border-[#9aaf98]"
                type="email"
                autoComplete="email"
                {...register('email', { required: t('password.emailRequired'), pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: t('password.invalidEmail') } })}
              />
              {errors.email && <span className="text-[10px] text-[#ad5146]">{errors.email.message}</span>}
            </label>
            {message && <p className="m-0 text-[11px] leading-relaxed text-[#435c4b]" role="status">{message}</p>}
            {error && <p className="m-0 text-[11px] leading-relaxed text-[#a9483e]" role="alert">{error}</p>}
            <ActionButton type="submit" className="w-full" loading={isSubmitting}>{t('password.submit')}</ActionButton>
          </form>
        </GlassCard>
      </section>
    </main>
  )
}
