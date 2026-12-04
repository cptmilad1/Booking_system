export const introHighlights = [
  { icon: '◷', title: 'زمان، دست خودت', text: 'وقت‌های خالی را یک‌جا ببین و راحت انتخاب کن.' },
  { icon: '◇', title: 'آدم‌های حرفه‌ای', text: 'خدمات مناسب را از ارائه‌دهنده‌های معتبر پیدا کن.' },
  { icon: '⌁', title: 'رزرو بی‌دردسر', text: 'قرارها و جزئیاتت همیشه مرتب و در دسترس‌اند.' },
]

export function toPersianDigits(value) {
  return String(value).replace(/\d/g, (digit) => '۰۱۲۳۴۵۶۷۸۹'[Number(digit)])
}
