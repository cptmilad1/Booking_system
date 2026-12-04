import { ActionButton, GlassCard } from '../../../shared/components'
import AuthField from './AuthField'
import {
  emailValidation,
  nameValidation,
  passwordValidation,
  phoneValidation,
  verificationCodeValidation,
} from '../utils/validation'

export default function AuthForm({ auth }) {
  const {
    authView,
    error,
    isSubmitting,
    isVerifying,
    register,
    formState: { errors },
    resetVerification,
    submitCredentials,
    submitVerification,
  } = auth

  if (isVerifying) {
    return (
      <GlassCard className="rounded-[26px] bg-white p-[30px] max-sm:p-5" data-enter>
        <div className="mb-[22px]">
          <span className="text-[10px] font-bold text-[#697468]">یک قدم تا شروع</span>
          <h1 className="mb-2 mt-2 text-[25px] font-bold tracking-tight">ایمیلت را بررسی کن</h1>
          <p className="m-0 text-[11px] leading-[1.9] text-[#85877f]">کد ۶ رقمی فرستاده‌شده به ایمیلت را وارد کن.</p>
        </div>
        <form className="grid gap-[15px]" onSubmit={submitVerification} noValidate>
          <AuthField
            label="کد تأیید"
            name="code"
            placeholder="مثلاً ۱۲۳۴۵۶"
            autoComplete="one-time-code"
            register={register}
            rules={verificationCodeValidation}
            error={errors.code}
          />
          {error && <p className="m-0 text-[11px] leading-relaxed text-[#a9483e]" role="alert">{error}</p>}
          <ActionButton type="submit" className="mt-0.5 w-full" loading={isSubmitting}>تأیید و ادامه</ActionButton>
          <button type="button" className="mx-auto cursor-pointer border-0 bg-transparent text-[11px] font-bold text-[#435c4b]" onClick={resetVerification}>بازگشت</button>
        </form>
      </GlassCard>
    )
  }

  const isSignup = authView === 'signup'
  return (
    <GlassCard className="rounded-[26px] bg-white p-[30px] max-sm:p-5" data-enter>
      <div className="mb-[22px]">
        <span className="text-[10px] font-bold text-[#697468]">{isSignup ? 'خوش آمدی به نوبت' : 'خوش برگشتی'}</span>
        <h1 className="mb-2 mt-2 text-[25px] font-bold tracking-tight">{isSignup ? 'حساب بساز' : 'وارد حسابت شو'}</h1>
        <p className="m-0 text-[11px] leading-[1.9] text-[#85877f]">
          {isSignup ? 'شروع یک تجربه‌ی ساده برای رزرو قرارهایت.' : 'برای دیدن قرارهایت وارد حساب شو.'}
        </p>
      </div>
      <form className="grid gap-[15px]" onSubmit={submitCredentials} noValidate>
        {isSignup && (
          <>
            <AuthField
              label="نام و نام خانوادگی"
              name="name"
              placeholder="مثلاً نازنین احمدی"
              autoComplete="name"
              register={register}
              rules={nameValidation}
              error={errors.name}
            />
            <AuthField
              label="شماره تلفن (اختیاری)"
              name="phone"
              type="tel"
              placeholder="۰۹۱۲۱۲۳۴۵۶۷"
              autoComplete="tel"
              register={register}
              rules={phoneValidation}
              error={errors.phone}
            />
          </>
        )}
        <AuthField
          label="ایمیل"
          name="email"
          type="email"
          placeholder="name@example.com"
          autoComplete="email"
          register={register}
          rules={emailValidation}
          error={errors.email}
        />
        <AuthField
          label="رمز عبور"
          name="password"
          type="password"
          placeholder="حداقل ۸ کاراکتر"
          autoComplete={isSignup ? 'new-password' : 'current-password'}
          register={register}
          rules={passwordValidation}
          error={errors.password}
        />
        {error && <p className="m-0 text-[11px] leading-relaxed text-[#a9483e]" role="alert">{error}</p>}
        <ActionButton type="submit" className="mt-0.5 w-full" loading={isSubmitting}>
          {isSignup ? 'ساخت حساب' : 'ورود به حساب'}
        </ActionButton>
      </form>
      <p className="mb-0 mt-[18px] text-center text-[9px] leading-relaxed text-[#9a9c93]">
        با ادامه، شرایط استفاده و حریم خصوصی نوبت را می‌پذیری.
      </p>
    </GlassCard>
  )
}
