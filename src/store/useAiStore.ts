import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type AiProviderId = 'groq' | 'ollama' | 'custom' | 'claude'

export interface AiProviderConfig {
  id: AiProviderId
  label: string
  baseUrl: string
  model: string
  apiKey: string
  note: string
}

export interface AiSettings {
  activeProvider: AiProviderId
  providers: Record<AiProviderId, AiProviderConfig>
}

export type ConnectionStatus = 'idle' | 'testing' | 'ok' | 'error'

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant' | 'system' | 'tool'
  content: string
  toolName?: string
  createdAt: number
}

interface AiState {
  settings: AiSettings
  connectionStatus: ConnectionStatus
  connectionMessage: string
  messages: ChatMessage[]
  isSending: boolean

  setActiveProvider: (id: AiProviderId) => void
  updateProvider: (id: AiProviderId, patch: Partial<AiProviderConfig>) => void
  testConnection: () => Promise<boolean>
  addMessage: (msg: Omit<ChatMessage, 'id' | 'createdAt'> & { id?: string }) => void
  clearMessages: () => void
  setSending: (v: boolean) => void
}

const envGroqKey = (import.meta.env.VITE_GROQ_API_KEY as string | undefined) || ''

export const defaultProviders: Record<AiProviderId, AiProviderConfig> = {
  groq: {
    id: 'groq',
    label: 'ReelFlow Agent (Groq Llama 3.3 70B - 0$ Fast)',
    baseUrl: 'https://api.groq.com/openai/v1',
    model: 'llama-3.3-70b-versatile',
    apiKey: envGroqKey,
    note: 'Utilise la clé Groq (VITE_GROQ_API_KEY) ou saisissez la vôtre.',
  },
  ollama: {
    id: 'ollama',
    label: 'Ollama Local (0$ Offline)',
    baseUrl: 'http://localhost:11434/v1',
    model: 'qwen2.5-coder:7b',
    apiKey: '',
    note: 'Aucune clé API requise. Ollama doit tourner en local.',
  },
  custom: {
    id: 'custom',
    label: 'Custom API / OpenCode',
    baseUrl: 'https://api.openai.com/v1',
    model: 'gpt-4o-mini',
    apiKey: '',
    note: 'Endpoint compatible OpenAI (/chat/completions).',
  },
  claude: {
    id: 'claude',
    label: 'Claude Code',
    baseUrl: 'https://api.anthropic.com/v1',
    model: 'claude-3-5-sonnet',
    apiKey: '',
    note: 'Intégration directe via endpoint Anthropic-compatible.',
  },
}

const initialSettings: AiSettings = {
  activeProvider: 'groq',
  providers: defaultProviders,
}

function normalizeBaseUrl(url: string): string {
  return url.trim().replace(/\/+$/, '')
}

export function getActiveProvider(settings: AiSettings): AiProviderConfig {
  return settings.providers[settings.activeProvider]
}

export const useAiStore = create<AiState>()(
  persist(
    (set, get) => ({
      settings: initialSettings,
      connectionStatus: 'idle',
      connectionMessage: '',
      messages: [
        {
          id: 'welcome',
          role: 'assistant',
          content:
            "Salut ! Je suis l'assistant ReelFlow AI. Décris ce que tu veux faire (ex: coupe le clip sélectionné de 5s, passe en format Reels, ajoute un titre) et j'appliquerai les actions sur le montage.",
          createdAt: Date.now(),
        },
      ],
      isSending: false,

      setActiveProvider: (id) =>
        set((s) => ({
          settings: { ...s.settings, activeProvider: id },
          connectionStatus: 'idle',
          connectionMessage: '',
        })),

      updateProvider: (id, patch) =>
        set((s) => ({
          settings: {
            ...s.settings,
            providers: {
              ...s.settings.providers,
              [id]: { ...s.settings.providers[id], ...patch },
            },
          },
          connectionStatus: 'idle',
          connectionMessage: '',
        })),

      testConnection: async () => {
        const provider = getActiveProvider(get().settings)
        const base = normalizeBaseUrl(provider.baseUrl)
        set({ connectionStatus: 'testing', connectionMessage: 'Test de connexion...' })
        try {
          const headers: Record<string, string> = { 'Content-Type': 'application/json' }
          if (provider.apiKey.trim()) headers.Authorization = `Bearer ${provider.apiKey.trim()}`

          const modelsRes = await fetch(`${base}/models`, { method: 'GET', headers })
          if (modelsRes.ok) {
            set({ connectionStatus: 'ok', connectionMessage: `Connecté ✅ (${provider.model})` })
            return true
          }

          const chatRes = await fetch(`${base}/chat/completions`, {
            method: 'POST',
            headers,
            body: JSON.stringify({
              model: provider.model,
              messages: [{ role: 'user', content: 'ping' }],
              max_tokens: 5,
            }),
          })
          if (chatRes.ok) {
            set({ connectionStatus: 'ok', connectionMessage: `Connecté ✅ (${provider.model})` })
            return true
          }
          const text = await chatRes.text().catch(() => '')
          set({
            connectionStatus: 'error',
            connectionMessage: `Erreur ❌ (${chatRes.status}) ${text.slice(0, 120)}`,
          })
          return false
        } catch (err) {
          const msg = err instanceof Error ? err.message : String(err)
          set({ connectionStatus: 'error', connectionMessage: `Erreur ❌ ${msg}` })
          return false
        }
      },

      addMessage: (msg) =>
        set((s) => ({
          messages: [
            ...s.messages,
            { id: msg.id ?? `m_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`, createdAt: Date.now(), ...msg },
          ],
        })),

      clearMessages: () =>
        set({
          messages: [
            {
              id: 'welcome',
              role: 'assistant',
              content: "Salut ! Je suis l'assistant ReelFlow AI. Comment puis-je t'aider sur ton montage ?",
              createdAt: Date.now(),
            },
          ],
        }),

      setSending: (isSending) => set({ isSending }),
    }),
    {
      name: 'reelflow-ai-settings',
      partialize: (s) => ({ settings: s.settings }),
      merge: (persisted, current) => {
        const p = persisted as Partial<AiState>
        if (!p.settings) return current
        // merge providers so new defaults survive
        const mergedProviders: Record<AiProviderId, AiProviderConfig> = { ...defaultProviders }
        for (const k of Object.keys(defaultProviders) as AiProviderId[]) {
          if (p.settings.providers?.[k]) {
            mergedProviders[k] = { ...defaultProviders[k], ...p.settings.providers[k] }
          }
        }
        // Prefer env Groq key when no persisted key exists
        if (!mergedProviders.groq.apiKey && envGroqKey) {
          mergedProviders.groq.apiKey = envGroqKey
        }
        return {
          ...current,
          settings: {
            activeProvider: p.settings.activeProvider ?? current.settings.activeProvider,
            providers: mergedProviders,
          },
        }
      },
    },
  ),
)

export type { AiState }
