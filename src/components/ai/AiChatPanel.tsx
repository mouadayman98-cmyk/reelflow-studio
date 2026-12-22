import { useState, useRef, useEffect } from 'react'
import { Send, Settings2, Trash2, Bot, User, Loader2, Sparkles } from 'lucide-react'
import { useAiStore, type ChatMessage } from '@/store/useAiStore'
import { useEditorStore } from '@/store/useEditorStore'
import { sendAiMessage } from '@/lib/ai'
import { cn } from '@/lib/utils'

export function AiChatPanel() {
  const messages = useAiStore((s) => s.messages)
  const addMessage = useAiStore((s) => s.addMessage)
  const clearMessages = useAiStore((s) => s.clearMessages)
  const isSending = useAiStore((s) => s.isSending)
  const setSending = useAiStore((s) => s.setSending)
  const settings = useAiStore((s) => s.settings)
  const connectionStatus = useAiStore((s) => s.connectionStatus)
  const openSettings = useEditorStore((s) => s.setShowAiSettings)

  const [input, setInput] = useState('')
  const listRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages.length, isSending])

  const active = settings.providers[settings.activeProvider]

  const onSend = async () => {
    const text = input.trim()
    if (!text || isSending) return
    setInput('')
    addMessage({ role: 'user', content: text })
    setSending(true)
    try {
      const history: ChatMessage[] = [...messages, { id: 'tmp', role: 'user', content: text, createdAt: Date.now() }]
      const { assistantText } = await sendAiMessage(text, settings, history)
      addMessage({ role: 'assistant', content: assistantText })
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err)
      addMessage({ role: 'assistant', content: `⚠️ Impossible de contacter le provider IA.\n${msg}\n\nVérifiez vos paramètres IA (URL, modèle, clé API, Ollama lancé).` })
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex items-center justify-between border-b border-surface-border px-3 py-2">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-xs font-medium text-zinc-200">
            <Sparkles size={13} className="text-brand" />
            <span className="truncate">{active.label}</span>
          </div>
          <div className="mt-0.5 flex items-center gap-2 text-[10px] text-zinc-500">
            <span className={cn('inline-block h-1.5 w-1.5 rounded-full', connectionStatus === 'ok' ? 'bg-brand' : connectionStatus === 'error' ? 'bg-red-500' : 'bg-zinc-600')} />
            <span className="truncate">{active.model}</span>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button onClick={clearMessages} className="rounded-md p-1.5 text-zinc-500 hover:bg-surface-raised hover:text-zinc-200" title="Effacer la conversation">
            <Trash2 size={14} />
          </button>
          <button onClick={() => openSettings(true)} className="rounded-md p-1.5 text-zinc-500 hover:bg-surface-raised hover:text-zinc-200" title="Paramètres IA">
            <Settings2 size={14} />
          </button>
        </div>
      </div>

      <div ref={listRef} className="min-h-0 flex-1 space-y-3 overflow-y-auto p-3">
        {messages.map((m) => (
          <div key={m.id} className={cn('flex gap-2', m.role === 'user' ? 'justify-end' : 'justify-start')}>
            {m.role !== 'user' && (
              <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand/15 text-brand">
                <Bot size={13} />
              </div>
            )}
            <div
              className={cn(
                'max-w-[85%] whitespace-pre-wrap rounded-xl px-3 py-2 text-xs leading-relaxed',
                m.role === 'user'
                  ? 'bg-brand/15 text-zinc-100 border border-brand/20'
                  : 'bg-surface-raised text-zinc-300 border border-surface-border',
              )}
            >
              {m.content}
            </div>
            {m.role === 'user' && (
              <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-surface-muted text-zinc-300">
                <User size={13} />
              </div>
            )}
          </div>
        ))}
        {isSending && (
          <div className="flex gap-2">
            <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand/15 text-brand">
              <Bot size={13} />
            </div>
            <div className="inline-flex items-center gap-2 rounded-xl border border-surface-border bg-surface-raised px-3 py-2 text-xs text-zinc-400">
              <Loader2 size={13} className="animate-spin" /> Réflexion...
            </div>
          </div>
        )}
      </div>

      <div className="border-t border-surface-border p-3">
        <div className="mb-2 flex flex-wrap gap-1.5">
          {['Ajoute un titre', 'Passe en 9:16', 'Coupe au playhead', 'Transition glitch'].map((suggestion) => (
            <button
              key={suggestion}
              onClick={() => setInput(suggestion)}
              className="rounded-full border border-surface-border bg-surface-bg px-2 py-1 text-[10px] text-zinc-400 hover:border-brand/40 hover:text-zinc-200"
            >
              {suggestion}
            </button>
          ))}
        </div>
        <div className="flex items-end gap-2">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault()
                void onSend()
              }
            }}
            rows={2}
            placeholder="Ex: Ajoute un sous-titre, passe en format Reels, coupe le clip sélectionné..."
            className="min-h-[44px] flex-1 resize-none rounded-lg border border-surface-border bg-surface-bg px-3 py-2 text-xs text-zinc-200 outline-none placeholder:text-zinc-600 focus:border-brand/50"
          />
          <button
            onClick={() => void onSend()}
            disabled={!input.trim() || isSending}
            className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand text-black hover:bg-brand-glow disabled:opacity-40"
            title="Envoyer"
          >
            <Send size={15} />
          </button>
        </div>
        <p className="mt-2 text-[10px] text-zinc-600">
          L'IA peut modifier la timeline via des outils (coupe, ratio, texte, transitions...). 
        </p>
      </div>
    </div>
  )
}
