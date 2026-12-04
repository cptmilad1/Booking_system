import { create } from 'zustand'

export const useDashboardStore = create((set) => ({
  selectedView: 'upcoming',
  setSelectedView: (selectedView) => set({ selectedView }),
}))
