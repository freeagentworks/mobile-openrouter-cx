"use client"
import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import type { ORModel } from '@/lib/types'

type Privacy = { collect: boolean; training: boolean; sharing: boolean }

type SettingsState = {
  apiKey: string | null
  temperature: number
  topP: number
  selectedModel?: string
  models: ORModel[]
  privacy: Privacy
}

type SettingsActions = {
  setApiKey: (k: string) => void
  setTemperature: (t: number) => void
  setTopP: (p: number) => void
  setSelectedModel: (id?: string) => void
  setModels: (m: ORModel[]) => void
  setPrivacy: (patch: Partial<Privacy>) => void
}

export const useSettingsStore = create<SettingsState & SettingsActions>()(
  persist(
    (set, get) => ({
      apiKey: null,
      temperature: 0.7,
      topP: 1,
      selectedModel: undefined,
      models: [],
      privacy: { collect: false, training: false, sharing: false },
      setApiKey: (k) => set({ apiKey: k }),
      setTemperature: (t) => set({ temperature: t }),
      setTopP: (p) => set({ topP: p }),
      setSelectedModel: (id) => set({ selectedModel: id }),
      setModels: (m) => set({ models: m }),
      setPrivacy: (patch) => set({ privacy: { ...get().privacy, ...patch } }),
    }),
    {
      name: 'or-settings',
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ apiKey: s.apiKey, temperature: s.temperature, topP: s.topP, selectedModel: s.selectedModel, privacy: s.privacy, models: s.models }),
    },
  ),
)

