import { useEffect } from 'react'
import { useAppStore } from './shared/store/useAppStore'
import { authApi } from './sections/auth/api/authApi'
import Routers from './sections/router/router'
import i18n from './i18n'

export default function App() {
  const setUser = useAppStore((state) => state.setUser)
  const clearUser = useAppStore((state) => state.clearUser)
  const setAuthReady = useAppStore((state) => state.setAuthReady)
  const setAuthError = useAppStore((state) => state.setAuthError)
  const theme = useAppStore((state) => state.theme)
  const language = useAppStore((state) => state.language)

  useEffect(() => {
    i18n.changeLanguage(language)
    document.documentElement.lang = language
    document.documentElement.dir = language === 'fa' ? 'rtl' : 'ltr'
    document.title = language === 'fa' ? 'نوبت | قرارهای بهتر، با خیال آسوده' : 'Nobat | Better appointments, with peace of mind'
  }, [language])

  useEffect(() => {
    let active = true

    async function restoreSession() {
      try {
        const result = await authApi.me()
        if (active) {
          setUser(result.user)
          setAuthError('')
        }
      } catch (sessionError) {
        if (sessionError.status !== 401) {
          if (active) {
            clearUser()
            setAuthError(sessionError.message)
          }
          return
        }
        try {
          await authApi.refresh()
          const result = await authApi.me()
          if (active) {
            setUser(result.user)
            setAuthError('')
          }
        } catch (refreshError) {
          if (active) {
            clearUser()
            setAuthError(refreshError.status === 401 ? '' : refreshError.message)
          }
        }
      } finally {
        if (active) setAuthReady(true)
      }
    }

    restoreSession()
    return () => {
      active = false
    }
  }, [clearUser, setAuthError, setAuthReady, setUser])

  const authError = useAppStore((state) => state.authError)
  return (
    <div className={`app-root min-h-screen ${theme === 'dark' ? 'dark' : ''}`} data-theme={theme} dir={language === 'fa' ? 'rtl' : 'ltr'}>
      <Routers />
      {authError && (
        <p className="fixed inset-x-4 top-4 z-50 mx-auto max-w-xl rounded-xl bg-[#fff3ea] px-4 py-3 text-center text-xs text-[#a9483e] shadow" role="alert">
          {language === 'fa' ? 'بررسی نشست انجام نشد:' : 'Session check failed:'} {authError}
        </p>
      )}
    </div>
  )
}
