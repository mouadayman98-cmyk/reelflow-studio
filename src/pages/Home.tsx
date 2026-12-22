import { useRef, useState } from 'react'
import { Upload, Mic, Send, Film, Sparkles, Plus } from 'lucide-react'
import { useEditorStore } from '@/store/useEditorStore'
import { useAiStore, type ChatMessage } from '@/store/useAiStore'
import { sendAiMessage } from '@/lib/ai'
import { cn } from '@/lib/utils'
import { kindOf, getMediaDuration } from '@/lib/media'

const quickActions = [
  { label: 'Auto-edit my footage', highlight: true },
  { label: 'Create launch video' },
  { label: 'Reverse a video' },
  { label: 'Edit by script' },
]

const carousels = [
  {
    id: 'autoredit',
    title: 'AutoEdit',
    items: ['AutoEdit · clip trending', 'AutoEdit · sound viral', 'AutoEdit · template pack'],
  },
  {
    id: 'trending',
    title: 'Trending',
    items: ['Trending · 1.2M views', 'Trending · new trend', 'Trending · viral sound'],
  },
]

export function HomePage() {
  const addMediaLayer = useEditorStore((s) => s.addMediaLayer)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [prompt, setPrompt] = useState('')
  const [storyboard, setStoryboard] = useState(false)
  const [noBrandKit, setNoBrandKit] = useState(false)
  const [agentOpen, setAgentOpen] = useState(false)
  const settings = useAiStore((s) => s.settings)
  const messages = useAiStore((s) => s.messages)
  const addMessage = useAiStore((s) => s.addMessage)
  const setSending = useAiStore((s) => s.setSending)
  const isSending = useAiStore((s) => s.isSending)
  const setActiveProvider = useAiStore((s) => s.setActiveProvider)
  const activeProvider = settings.providers[settings.activeProvider]

  const handleFiles = async (files: File[]) => {
    for (const file of files) {
      const kind = kindOf(file)
      if (!kind) continue
      const url = URL.createObjectURL(file)
      const duration = kind === 'image' ? 5 : await getMediaDuration(url).catch(() => (kind === 'audio' ? 10 : 8))
      addMediaLayer(kind, url, file.name, duration)
    }
  }

  const onSubmit = async () => {
    const text = prompt.trim()
    if (!text || isSending) return
    addMessage({ role: 'user', content: text })
    setSending(true)
    try {
      const history: ChatMessage[] = [...messages, { id: 'tmp', role: 'user', content: text, createdAt: Date.now() }]
      const { assistantText } = await sendAiMessage(text, settings, history)
      addMessage({ role: 'assistant', content: assistantText })
    } catch (e) {
      addMessage({ role: 'assistant', content: `Erreur : ${e instanceof Error ? e.message : String(e)}` })
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-white">Go make something.</h1>
      <p className="mt-1 text-sm text-zinc-500">Créez une vidéo à partir de vos médias ou d'une description IA.</p>

      {/* Hero card: 2 columns */}
      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        {/* Left: dropzone */}
        <div className="rounded-2xl border border-[#27272a] bg-[#18181b] p-4">
          <div className="text-sm font-semibold text-zinc-200">Add your footage</div>
          <div
            className="mt-4 flex h-40 cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-[#3a3a4a] bg-[#12121a] text-zinc-400 transition hover:border-brand/50"
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload size={20} className="text-brand" />
            <span className="text-sm font-medium text-zinc-200">Drag &amp; drop files or click to browse</span>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            multiple
            className="hidden"
            onChange={(e) => {
              const files = Array.from(e.target.files ?? [])
              if (files.length > 0) void handleFiles(files)
              e.target.value = ''
            }}
          />
        </div>

        {/* Right: prompt box */}
        <div className="rounded-2xl border border-[#27272a] bg-[#18181b] p-4">
          <div className="text-sm font-semibold text-zinc-200">Describe your video or paste a TikTok, Instagram or X link</div>
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            rows={3}
            placeholder="Ex: une vidéo de mode pour TikTok"
            className="mt-3 w-full resize-none rounded-lg border border-[#27272a] bg-[#0f0f11] px-3 py-2 text-sm text-zinc-200 outline-none placeholder:text-zinc-600 focus:border-brand/50"
          />
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <button
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#27272a] bg-[#0f0f11] px-2.5 py-1.5 text-xs text-zinc-300 hover:border-brand/40"
            >
              <Plus size={13} /> + Add
            </button>
            <button
              onClick={() => setStoryboard((v) => !v)}
              className={cn('rounded-full border px-3 py-1 text-xs', storyboard ? 'border-brand bg-brand/10 text-brand' : 'border-[#27272a] text-zinc-400')}
            >
              Storyboard
            </button>
            <button
              onClick={() => setNoBrandKit((v) => !v)}
              className={cn('rounded-full border px-3 py-1 text-xs', noBrandKit ? 'border-brand bg-brand/10 text-brand' : 'border-[#27272a] text-zinc-400')}
            >
              No brand kit
            </button>
            <div className="relative">
              <button
                onClick={() => setAgentOpen((v) => !v)}
                className="flex items-center gap-1.5 rounded-md border border-[#27272a] bg-[#0f0f11] px-2.5 py-1.5 text-xs text-zinc-300 hover:border-brand/40"
              >
                <Sparkles size={12} className="text-brand" />
                Agent: {activeProvider.label}
              </button>
              {agentOpen && (
                <div className="absolute left-0 z-20 mt-1 w-64 rounded-lg border border-[#27272a] bg-[#18181b] py-1 shadow-xl">
                  {Object.values(settings.providers).map((p) => (
                    <button
                      key={p.id}
                      onClick={() => {
                        setActiveProvider(p.id)
                        setAgentOpen(false)
                      }}
                      className={cn(
                        'block w-full px-3 py-2 text-left text-xs',
                        settings.activeProvider === p.id ? 'bg-brand/10 text-white' : 'text-zinc-400 hover:bg-surface-raised',
                      )}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <Mic size={14} className="text-zinc-500" />
            <button
              onClick={() => void onSubmit()}
              disabled={!prompt.trim() || isSending}
              className="ml-auto inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-brand-electric to-brand-glow px-3 py-1.5 text-xs font-semibold text-white hover:brightness-110 disabled:opacity-40"
            >
              <Send size={13} /> Submit
            </button>
          </div>
        </div>
      </div>

      {/* Quick actions */}
      <div className="mt-6 grid gap-3 sm:grid-cols-4">
        {quickActions.map((action) => (
          <button
            key={action.label}
            onClick={() => setPrompt(action.label)}
            className={cn(
              'flex items-center justify-center rounded-xl border px-4 py-3 text-sm font-medium transition-colors',
              action.highlight
                ? 'border-transparent bg-gradient-to-r from-brand-electric to-brand-glow text-white'
                : 'border-[#27272a] bg-[#18181b] text-zinc-300 hover:border-brand/40',
            )}
          >
            {action.label}
          </button>
        ))}
      </div>

      {/* Curated feed carousels */}
      <div className="mt-8 grid gap-4 lg:grid-cols-2">
        {carousels.map((carousel) => (
          <div key={carousel.id} className="rounded-2xl border border-[#27272a] bg-[#18181b] p-4">
            <div className="text-sm font-semibold text-zinc-200">{carousel.title}</div>
            <div className="mt-3 flex gap-2 overflow-x-auto">
              {carousel.items.map((item) => (
                <div key={item} className="flex w-40 shrink-0 items-center gap-2 rounded-lg border border-[#27272a] bg-[#0f0f11] px-3 py-2 text-xs text-zinc-400">
                  <Film size={14} className="shrink-0 text-brand" />
                  <span className="truncate">{item}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
