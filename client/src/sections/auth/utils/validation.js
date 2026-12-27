export const nameValidation = (t) => ({
  required: t('validation.nameRequired'),
  minLength: { value: 2, message: t('validation.nameMin') },
  maxLength: { value: 100, message: t('validation.nameMax') },
})

export const emailValidation = (t) => ({
  required: t('validation.emailRequired'),
  pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: t('validation.emailInvalid') },
})

export const passwordValidation = (t) => ({
  required: t('validation.passwordRequired'),
  minLength: { value: 8, message: t('validation.passwordMin') },
  maxLength: { value: 72, message: t('validation.passwordMax') },
})

export const phoneValidation = (t) => ({
  maxLength: { value: 30, message: t('validation.phoneMax') },
  validate: (value) => !value || value.length >= 10 || t('validation.phoneMin'),
})

export const verificationCodeValidation = (t) => ({
  required: t('validation.codeRequired'),
  pattern: { value: /^\d{6}$/, message: t('validation.codeInvalid') },
})
