import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const useAppStore = create(
  persist(
    (set) => ({
      user: null,
      isAuthReady: false,
      authError: '',
      authView: 'login',
      setUser: (user) => set({ user }),
      clearUser: () => set({ user: null }),
      setAuthReady: (isAuthReady) => set({ isAuthReady }),
      setAuthError: (authError) => set({ authError }),
      setAuthView: (authView) => set({ authView }),
    }),
    {
      name: 'booking-user',
      partialize: (state) => ({ user: state.user, authView: state.authView }),
    },
  ),
)
