import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const usePreferences = create(persist(set => ({
  dark: false,
  toggle: () => set(state => ({ dark: !state.dark })),
}), { name: 'lab-preferences' }))
