import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const useAppStore = create(
  persist(
    (set) => ({
      user: null,
      isAuthReady: false,
      authError: '',
      authView: 'login',
      theme: 'light',
      language: 'fa',
      setUser: (user) => set({ user }),
      clearUser: () => set({ user: null }),
      setAuthReady: (isAuthReady) => set({ isAuthReady }),
      setAuthError: (authError) => set({ authError }),
      setAuthView: (authView) => set({ authView }),
      setTheme: (theme) => set({ theme }),
      toggleTheme: () => set((state) => ({ theme: state.theme === 'dark' ? 'light' : 'dark' })),
      setLanguage: (language) => set({ language }),
      toggleLanguage: () => set((state) => ({ language: state.language === 'fa' ? 'en' : 'fa' })),
    }),
    {
      name: 'booking-user',
      partialize: (state) => ({ user: state.user, authView: state.authView, theme: state.theme, language: state.language }),
    },
  ),
)
