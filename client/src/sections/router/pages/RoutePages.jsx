import { lazy, Suspense } from 'react'
import { Navigate } from 'react-router-dom'
import { useAppStore } from '../../../shared/store/useAppStore'
import Layout from '../../../shared/layout/Layout'

const DashboardPage = lazy(() => import('../../dashboard/pages/DashboardPage'))
const AuthPage = lazy(() => import('../../auth/pages/AuthPage'))
const IntroPage = lazy(() => import('../../intro/pages/IntroPage'))
const ForgotPasswordPage = lazy(() => import('../../auth/pages/ForgotPasswordPage'))
const ResetPasswordPage = lazy(() => import('../../auth/pages/ResetPasswordPage'))

function LoadingPage() {
  return <main className="grid min-h-screen place-items-center bg-white font-vazirmatn text-sm text-[#697468]">در حال بررسی حساب کاربری...</main>
}

export function HomeRoute() {
  const isAuthReady = useAppStore((state) => state.isAuthReady)
  const user = useAppStore((state) => state.user)
  if (!isAuthReady) return <LoadingPage />
  return <Navigate to={user ? '/dashboard' : '/intro'} replace />
}

export function DashboardRoute() {
  const isAuthReady = useAppStore((state) => state.isAuthReady)
  const user = useAppStore((state) => state.user)
  if (!isAuthReady) return <LoadingPage />
  if (!user) return <Navigate to="/intro" replace />
  return <Suspense fallback={<LoadingPage />}><Layout><DashboardPage /></Layout></Suspense>
}

export function AuthRoute() {
  const isAuthReady = useAppStore((state) => state.isAuthReady)
  const user = useAppStore((state) => state.user)
  if (!isAuthReady) return <LoadingPage />
  if (user) return <Navigate to="/dashboard" replace />
  return <Suspense fallback={<LoadingPage />}><AuthPage /></Suspense>
}

export function ForgotPasswordRoute() {
  const isAuthReady = useAppStore((state) => state.isAuthReady)
  const user = useAppStore((state) => state.user)
  if (!isAuthReady) return <LoadingPage />
  if (user) return <Navigate to="/dashboard" replace />
  return <Suspense fallback={<LoadingPage />}><ForgotPasswordPage /></Suspense>
}

export function ResetPasswordRoute() {
  const isAuthReady = useAppStore((state) => state.isAuthReady)
  const user = useAppStore((state) => state.user)
  if (!isAuthReady) return <LoadingPage />
  if (user) return <Navigate to="/dashboard" replace />
  return <Suspense fallback={<LoadingPage />}><ResetPasswordPage /></Suspense>
}

export function IntroRoute() {
  return <Suspense fallback={<LoadingPage />}><IntroPage /></Suspense>
}
