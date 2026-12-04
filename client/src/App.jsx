import { lazy, Suspense, useLayoutEffect } from 'react'
import { useAppStore } from './shared/store/useAppStore'

const IntroPage = lazy(() => import('./sections/intro/pages/IntroPage'))
const AuthPage = lazy(() => import('./sections/auth/pages/AuthPage'))
const DashboardPage = lazy(() => import('./sections/dashboard/pages/DashboardPage'))

const App = () => {
  const activePage = useAppStore((state) => state.activePage)

  useLayoutEffect(() => {
    window.scrollTo(0, 0)
  }, [activePage])

  return (
    <Suspense fallback={<main className="min-h-screen bg-white" aria-label="در حال بارگذاری" />}>
      {activePage === 'auth' && <AuthPage />}
      {activePage === 'dashboard' && <DashboardPage />}
      {activePage === 'intro' && <IntroPage />}
    </Suspense>
  );
}
 
export default App;