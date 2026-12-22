import type { ReactNode } from 'react'
import { X, CheckCircle2, XCircle, Loader2, Wifi } from 'lucide-react'
import { useEditorStore } from '@/store/useEditorStore'
import { useAiStore, type AiProviderId } from '@/store/useAiStore'
import { cn } from '@/lib/utils'

const providerIds: AiProviderId[] = ['groq', 'ollama', 'custom', 'claude']

export function AiSettingsModal() {
  const close = useEditorStore((s) => s.setShowAiSettings)
  const settings = useAiStore((s) => s.settings)
  const setActiveProvider = useAiStore((s) => s.setActiveProvider)
  const updateProvider = useAiStore((s) => s.updateProvider)
  const testConnection = useAiStore((s) => s.testConnection)
  const status = useAiStore((s) => s.connectionStatus)
  const message = useAiStore((s) => s.connectionMessage)

  const active = settings.providers[settings.activeProvider]

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="w-full max-w-2xl rounded-2xl border border-surface-border bg-[#141922] shadow-2xl">
        <div className="flex items-center justify-between border-b border-surface-border px-5 py-4">
          <div>
            <h2 className="text-base font-semibold text-white">Paramètres IA / AI Providers</h2>
            <p className="mt-1 text-xs text-zinc-500">Configurez le provider utilisé par l'Assistant IA. Les identifiants sont stockés localement (localStorage).</p>
          </div>
          <button onClick={() => close(false)} className="rounded-md p-2 text-zinc-400 hover:bg-surface-raised hover:text-white">
            <X size={18} />
          </button>
        </div>

        <div className="grid gap-0 md:grid-cols-[220px_1fr]">
          <div className="border-b border-surface-border p-3 md:border-b-0 md:border-r">
            <div className="space-y-2">
              {providerIds.map((id) => {
                const p = settings.providers[id]
                const selected = settings.activeProvider === id
                return (
                  <button
                    key={id}
                    onClick={() => setActiveProvider(id)}
                    className={cn(
                      'w-full rounded-lg border px-3 py-3 text-left transition-colors',
                      selected ? 'border-brand/50 bg-brand/10 text-white' : 'border-surface-border bg-surface-bg/40 text-zinc-300 hover:border-zinc-600',
                    )}
                  >
                    <div className="text-xs font-semibold">{p.label}</div>
                    <div className="mt-1 text-[10px] text-zinc-500">
                      {id === 'ollama' ? 'Local, gratuit' : id === 'groq' ? 'Cloud, rapide' : id === 'claude' ? 'Directe' : 'Personnalisée'}
                    </div>
                  </button>
                )
              })}
            </div>
          </div>

          <div className="space-y-4 p-5">
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-300">Provider actif</label>
              <div className="rounded-md border border-brand/20 bg-brand/5 px-3 py-2 text-sm text-brand">{active.label}</div>
            </div>

            <Field label="Base URL">
              <input
                className={inputCls}
                value={active.baseUrl}
                onChange={(e) => updateProvider(active.id, { baseUrl: e.target.value })}
                placeholder="https://api.example.com/v1"
              />
            </Field>

            <Field label="Model">
              <input
                className={inputCls}
                value={active.model}
                onChange={(e) => updateProvider(active.id, { model: e.target.value })}
                placeholder="model-name"
              />
            </Field>

            <Field label={active.id === 'ollama' ? 'API Key (optionnel)' : 'API Key'}>
              <input
                className={inputCls}
                type="password"
                value={active.apiKey}
                onChange={(e) => updateProvider(active.id, { apiKey: e.target.value })}
                placeholder={active.id === 'ollama' ? 'Non requis pour Ollama local' : 'sk-...'}
              />
            </Field>

            <p className="text-[11px] leading-relaxed text-zinc-500">{active.note}</p>

            <div className="flex items-center gap-3 pt-2">
              <button
                onClick={() => void testConnection()}
                disabled={status === 'testing'}
                className="inline-flex items-center gap-2 rounded-lg bg-brand px-4 py-2 text-xs font-semibold text-black hover:bg-brand-glow disabled:opacity-60"
              >
                {status === 'testing' ? <Loader2 size={14} className="animate-spin" /> : <Wifi size={14} />}
                Tester la connexion
              </button>

              <StatusBadge status={status} message={message} />
            </div>

            <div className="rounded-lg border border-surface-border bg-surface-bg/40 p-3 text-[11px] text-zinc-500">
              <div className="mb-1 font-medium text-zinc-300">Endpoint attendu</div>
              <code className="text-zinc-400">{active.baseUrl.replace(/\/+$/, '')}/chat/completions</code>
              <div className="mt-2">Le test envoie d'abord un ping <code>/models</code>, puis un fallback chat si nécessaire.</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <label className="mb-1 block text-xs font-medium text-zinc-300">{label}</label>
      {children}
    </div>
  )
}

function StatusBadge({ status, message }: { status: 'idle' | 'testing' | 'ok' | 'error'; message: string }) {
  if (status === 'idle') return <span className="text-xs text-zinc-500">Non testé</span>
  if (status === 'testing') return <span className="inline-flex items-center gap-1.5 text-xs text-amber-300"><Loader2 size={13} className="animate-spin" /> Test en cours...</span>
  if (status === 'ok') return <span className="inline-flex items-center gap-1.5 text-xs text-violet-400"><CheckCircle2 size={14} /> {message || 'Connecté ✅'}</span>
  return <span className="inline-flex items-center gap-1.5 text-xs text-red-400"><XCircle size={14} /> {message || 'Erreur de connexion'}</span>
}

const inputCls = 'w-full rounded-md border border-surface-border bg-surface-bg px-3 py-2 text-sm text-zinc-200 outline-none focus:border-brand/60'
