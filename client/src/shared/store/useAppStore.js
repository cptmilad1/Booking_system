import { create } from 'zustand'

export const useAppStore = create((set) => ({
  user: null,
  activePage: 'intro',
  authView: 'login',
  setUser: (user) => set({ user }),
  clearUser: () => set({ user: null }),
  setActivePage: (activePage) => set({ activePage }),
  setAuthView: (authView) => set({ authView }),
}))
