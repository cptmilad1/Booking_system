# سامانه‌ی رزرو

## راه‌اندازی

1. وابستگی‌های ریشه، کلاینت و سرور را نصب کنید:

   ```sh
   npm install
   npm install --prefix client
   npm install --prefix server
   ```

2. فایل `.env.example` را به `.env` کپی کنید، مقدارهای دیتابیس و کلیدهای JWT را تنظیم کنید و schema موجود در `server/src/db/schema/schema.sql` را روی PostgreSQL اجرا کنید. برای ثبت‌نام و تأیید ایمیل، تنظیمات SMTP را هم وارد کنید.
3. سرویس‌ها را از ریشه‌ی پروژه اجرا کنید:

   ```sh
   npm run dev
   ```

کلاینت روی پورت 5173 و API و Socket.IO روی پورتی که در `PORT` مشخص شده اجرا می‌شوند. در توسعه، Vite درخواست‌های API و Socket.IO را به پورت 4000 پراکسی می‌کند.

## ساختار و نشست کاربر

صفحات در `client/src/sections` و کد مشترک در `client/src/shared` نگهداری می‌شوند. مسیرها با React Router، وضعیت رابط با Zustand، فرم‌ها با React Hook Form و انیمیشن ورود صفحه با GSAP مدیریت می‌شوند. Tailwind CSS برای استایل‌دهی استفاده شده است.

اطلاعات نمایشی کاربر در localStorage نگهداری می‌شود؛ access و refresh token فقط در کوکی‌های HttpOnly بک‌اند هستند. تغییرهای رزرو به کاربران مرتبط از طریق Socket.IO می‌رسند.

برای بررسی کلاینت:

```sh
npm run lint --prefix client
npm run build --prefix client
```
