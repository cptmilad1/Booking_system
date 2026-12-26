import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { ActionButton, Brand, GlassCard } from '../../../shared/components'
import { authApi } from '../api/authApi'
import { useAppStore } from '../../../shared/store/useAppStore'
import ThemeToggle from '../../../shared/components/ThemeToggle'

export default function ResetPasswordPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const token = new URLSearchParams(location.hash.slice(1)).get('token')
  const setAuthView = useAppStore((state) => state.setAuthView)
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const { register, handleSubmit, getValues, formState: { errors } } = useForm()

  const submit = handleSubmit(async ({ password }) => {
    setError('')
    setIsSubmitting(true)
    try {
      await authApi.resetPassword(token, password)
      setAuthView('login')
      navigate('/auth', { replace: true })
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setIsSubmitting(false)
    }
  })

  return (
    <main className="mx-auto flex min-h-screen w-[min(1180px,calc(100%-64px))] flex-col bg-transparent font-vazirmatn text-[#24243a] max-md:w-[calc(100%-36px)]" dir="rtl">
      <header className="flex h-[76px] items-center justify-between border-b border-[#242820]/10">
        <Link to="/intro" aria-label="بازگشت به خانه"><Brand /></Link>
        <div className="flex items-center gap-3"><ThemeToggle /><Link className="text-xs font-bold text-[#7157f5]" to="/auth">بازگشت به ورود</Link></div>
      </header>
      <section className="grid flex-1 place-items-center py-10">
        <GlassCard className="w-full max-w-[440px] rounded-[26px] bg-white p-[30px] max-sm:p-5">
          <h1 className="mb-2 mt-0 text-[25px] font-bold">تنظیم رمز تازه</h1>
          <p className="mb-6 text-[11px] leading-[1.9] text-[#85877f]">رمز جدید باید دست‌کم ۸ نویسه داشته باشد.</p>
          {!token ? (
            <p className="text-[11px] text-[#a9483e]" role="alert">پیوند بازیابی کامل نیست. دوباره درخواست بازیابی بده.</p>
          ) : (
            <form className="grid gap-4" onSubmit={submit}>
              <label className="grid gap-2 text-[11px] font-bold">
                رمز جدید
                <input
                  className="h-11 rounded-xl border border-[#242820]/10 bg-white/75 px-3 text-xs outline-none focus:border-[#9aaf98]"
                  type="password"
                  autoComplete="new-password"
                  {...register('password', { required: 'رمز جدید را وارد کن.', minLength: { value: 8, message: 'رمز باید دست‌کم ۸ نویسه باشد.' }, maxLength: { value: 72, message: 'رمز بیش از حد طولانی است.' } })}
                />
                {errors.password && <span className="text-[10px] text-[#ad5146]">{errors.password.message}</span>}
              </label>
              <label className="grid gap-2 text-[11px] font-bold">
                تکرار رمز جدید
                <input
                  className="h-11 rounded-xl border border-[#242820]/10 bg-white/75 px-3 text-xs outline-none focus:border-[#9aaf98]"
                  type="password"
                  autoComplete="new-password"
                  {...register('confirmPassword', { required: 'رمز را دوباره وارد کن.', validate: (value) => value === getValues('password') || 'دو رمز یکسان نیستند.' })}
                />
                {errors.confirmPassword && <span className="text-[10px] text-[#ad5146]">{errors.confirmPassword.message}</span>}
              </label>
              {error && <p className="m-0 text-[11px] leading-relaxed text-[#a9483e]" role="alert">{error}</p>}
              <ActionButton type="submit" className="w-full" loading={isSubmitting}>ذخیره رمز جدید</ActionButton>
            </form>
          )}
        </GlassCard>
      </section>
    </main>
  )
}
