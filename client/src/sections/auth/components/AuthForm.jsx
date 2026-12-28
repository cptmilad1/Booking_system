import { ActionButton, GlassCard } from '../../../shared/components'
import { useTranslation } from 'react-i18next'
import AuthField from './AuthField'
import {
  emailValidation,
  nameValidation,
  passwordValidation,
  phoneValidation,
  verificationCodeValidation,
} from '../utils/validation'

export default function AuthForm({ auth }) {
  const { t } = useTranslation()
  const nameRules = nameValidation(t)
  const emailRules = emailValidation(t)
  const passwordRules = passwordValidation(t)
  const phoneRules = phoneValidation(t)
  const codeRules = verificationCodeValidation(t)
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
          <span className="text-[10px] font-bold text-[#697468]">{t('auth.verifyTag')}</span>
          <h1 className="mb-2 mt-2 text-[25px] font-bold tracking-tight">{t('auth.verifyTitle')}</h1>
          <p className="m-0 text-[11px] leading-[1.9] text-[#85877f]">{t('auth.verifyDescription')}</p>
        </div>
        <form className="grid gap-[15px]" onSubmit={submitVerification} noValidate>
          <AuthField
            label={t("auth.verificationCode")}
            name="code"
            placeholder={t("auth.codePlaceholder")}
            autoComplete="one-time-code"
            register={register}
            rules={codeRules}
            error={errors.code}
          />
          {error && <p className="m-0 text-[11px] leading-relaxed text-[#a9483e]" role="alert">{error}</p>}
          <ActionButton type="submit" className="mt-0.5 w-full" loading={isSubmitting}>{t('auth.verifyContinue')}</ActionButton>
          <button type="button" className="mx-auto cursor-pointer border-0 bg-transparent text-[11px] font-bold text-[#435c4b]" onClick={resetVerification}>{t('common.back')}</button>
        </form>
      </GlassCard>
    )
  }

  const isSignup = authView === 'signup'
  return (
    <GlassCard className="rounded-[26px] bg-white p-[30px] max-sm:p-5" data-enter>
      <div className="mb-[22px]">
        <span className="text-[10px] font-bold text-[#697468]">{isSignup ? t('auth.welcome') : t('auth.welcomeBack')}</span>
        <h1 className="mb-2 mt-2 text-[25px] font-bold tracking-tight">{isSignup ? t('auth.createTitle') : t('auth.loginTitle')}</h1>
        <p className="m-0 text-[11px] leading-[1.9] text-[#85877f]">
          {isSignup ? t('auth.signupDescription') : t('auth.loginDescription')}
        </p>
      </div>
      <form className="grid gap-[15px]" onSubmit={submitCredentials} noValidate>
        {isSignup && (
          <>
            <AuthField
              label={t("auth.fullName")}
              name="name"
              placeholder={t("auth.fullNamePlaceholder")}
              autoComplete="name"
              register={register}
              rules={nameRules}
              error={errors.name}
            />
            <AuthField
              label={t("auth.phone")}
              name="phone"
              type="tel"
              placeholder={t("auth.phonePlaceholder")}
              autoComplete="tel"
              register={register}
              rules={phoneRules}
              error={errors.phone}
            />
          </>
        )}
        <AuthField
          label={t("auth.email")}
          name="email"
          type="email"
          placeholder="name@example.com"
          autoComplete="email"
          register={register}
          rules={emailRules}
          error={errors.email}
        />
        <AuthField
          label={t("auth.password")}
          name="password"
          type="password"
          placeholder={t("auth.passwordPlaceholder")}
          autoComplete={isSignup ? 'new-password' : 'current-password'}
          register={register}
          rules={passwordRules}
          error={errors.password}
        />
        {error && <p className="m-0 text-[11px] leading-relaxed text-[#a9483e]" role="alert">{error}</p>}
        <ActionButton type="submit" className="mt-0.5 w-full" loading={isSubmitting}>
          {isSignup ? t('auth.createAccount') : t('auth.loginAccount')}
        </ActionButton>
      </form>
      <p className="mb-0 mt-[18px] text-center text-[9px] leading-relaxed text-[#9a9c93]">
        {t('auth.terms')}
      </p>
    </GlassCard>
  )
}
