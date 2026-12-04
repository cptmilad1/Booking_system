export const nameValidation = {
  required: 'نامت را وارد کن.',
  minLength: { value: 2, message: 'نام باید حداقل دو حرف باشد.' },
  maxLength: { value: 100, message: 'نام بیش از حد طولانی است.' },
}

export const emailValidation = {
  required: 'ایمیل را وارد کن.',
  pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'یک ایمیل معتبر وارد کن.' },
}

export const passwordValidation = {
  required: 'رمز عبور را وارد کن.',
  minLength: { value: 8, message: 'رمز عبور باید حداقل ۸ کاراکتر باشد.' },
  maxLength: { value: 72, message: 'رمز عبور بیش از حد طولانی است.' },
}

export const phoneValidation = {
  maxLength: { value: 30, message: 'شماره تلفن بیش از حد طولانی است.' },
  validate: (value) => !value || value.length >= 10 || 'شماره تلفن باید حداقل ۱۰ رقم باشد.',
}

export const verificationCodeValidation = {
  required: 'کد تأیید را وارد کن.',
  pattern: { value: /^\d{6}$/, message: 'کد باید ۶ رقم باشد.' },
}
