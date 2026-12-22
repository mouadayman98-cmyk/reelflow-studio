import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type ThemeMode = 'dark-charcoal' | 'midnight-violet' | 'pitch-black'
export type AccentColor = 'neon-violet' | 'electric-cyan' | 'emerald'
export type FrameyMode = 'fast' | 'creative' | 'viral'

export interface SettingsState {
  // General
  skipDistance: number
  sounds: boolean
  transcribeSpeech: boolean
  shareScreenRecordings: boolean
  telemetry: boolean
  agentTraces: boolean

  // Appearance
  theme: ThemeMode
  accent: AccentColor
  timelineSnapping: boolean
  uiFontScale: number

  // Storage
  autoSaveIntervalSec: number

  // Framey
  frameyMode: FrameyMode
  autoBroll: boolean

  // Voices
  voiceEngine: 'browser' | 'edge' | 'elevenlabs'
  voiceName: string
  voicePitch: number
  voiceRate: number
  elevenLabsKey: string

  // UI
  settingsOpen: boolean
  settingsTab: string

  set: <K extends keyof SettingsState>(key: K, value: SettingsState[K]) => void
  openSettings: (tab?: string) => void
  closeSettings: () => void
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      skipDistance: 5,
      sounds: true,
      transcribeSpeech: false,
      shareScreenRecordings: false,
      telemetry: false,
      agentTraces: false,

      theme: 'dark-charcoal',
      accent: 'neon-violet',
      timelineSnapping: true,
      uiFontScale: 100,

      autoSaveIntervalSec: 10,

      frameyMode: 'fast',
      autoBroll: false,

      voiceEngine: 'browser',
      voiceName: '',
      voicePitch: 1,
      voiceRate: 1,
      elevenLabsKey: '',

      settingsOpen: false,
      settingsTab: 'general',

      set: (key, value) => set({ [key]: value } as Partial<SettingsState>),
      openSettings: (tab) => set({ settingsOpen: true, settingsTab: tab ?? 'general' }),
      closeSettings: () => set({ settingsOpen: false }),
    }),
    {
      name: 'reelflow-settings',
      partialize: (s) => ({
        skipDistance: s.skipDistance,
        sounds: s.sounds,
        transcribeSpeech: s.transcribeSpeech,
        shareScreenRecordings: s.shareScreenRecordings,
        telemetry: s.telemetry,
        agentTraces: s.agentTraces,
        theme: s.theme,
        accent: s.accent,
        timelineSnapping: s.timelineSnapping,
        uiFontScale: s.uiFontScale,
        autoSaveIntervalSec: s.autoSaveIntervalSec,
        frameyMode: s.frameyMode,
        autoBroll: s.autoBroll,
        voiceEngine: s.voiceEngine,
        voiceName: s.voiceName,
        voicePitch: s.voicePitch,
        voiceRate: s.voiceRate,
        elevenLabsKey: s.elevenLabsKey,
        settingsTab: s.settingsTab,
      }),
    },
  ),
)

export function accentToHex(accent: AccentColor): string {
  switch (accent) {
    case 'electric-cyan': return '#06b6d4'
    case 'emerald': return '#10b981'
    default: return '#8b5cf6'
  }
}
