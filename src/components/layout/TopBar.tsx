import { Download, ChevronDown, Monitor, Smartphone, Square, Sparkles, RotateCcw, Cloud, CloudOff, Loader2, Check } from 'lucide-react'
import { useEditorStore } from '@/store/useEditorStore'
import { useAiStore } from '@/store/useAiStore'
import { brand } from '@/config/brand'
import { cn } from '@/lib/utils'
import type { AspectRatio } from '@/engine/types'

const ratios: { id: AspectRatio; label: string; icon: typeof Monitor }[] = [
  { id: '16:9', label: '16:9', icon: Monitor },
  { id: '9:16', label: '9:16', icon: Smartphone },
  { id: '1:1', label: '1:1', icon: Square },
]

export function TopBar({ onExport, saveStatus }: { onExport?: () => void; saveStatus?: 'saved' | 'saving' | 'error' | 'idle' }) {
  const composition = useEditorStore((s) => s.composition)
  const aspectRatio = useEditorStore((s) => s.aspectRatio)
  const setAspectRatio = useEditorStore((s) => s.setAspectRatio)
  const setCompositionName = useEditorStore((s) => s.setCompositionName)
  const resetProject = useEditorStore((s) => s.resetProject)
  const connectionStatus = useAiStore((s) => s.connectionStatus)
  const activeProvider = useAiStore((s) => s.settings.activeProvider)
  const openAi = useEditorStore((s) => s.setShowAiSettings)

  return (
    <header className="flex h-14 items-center justify-between border-b border-surface-border bg-[#100d18] px-3">
      <div className="flex items-center gap-3">
        <a href="/" className="flex items-center gap-2" title="ReelFlow dashboard">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-brand/30 bg-brand/10 shadow-glow">
            <svg viewBox="0 0 64 64" className="h-6 w-6" fill="none" aria-hidden="true">
              <defs>
                <linearGradient id="rg2" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#a855f7" />
                  <stop offset="100%" stopColor="#7c3aed" />
                </linearGradient>
              </defs>
              <path d="M18 14 L18 50 L28 50 L28 37 L35 50 L47 50 L37 35 C42 32 45 27 45 22 C45 14 40 10 31 10 L18 14 Z M28 18 L31 17 C37 17 39 20 39 24 C39 28 36 31 31 31 L28 31 Z" fill="url(#rg2)"/>
              <path d="M48 18 C53 23 53 32 48 37" stroke="#a855f7" strokeWidth="2.2" strokeLinecap="round" />
              <path d="M53 13 C60 22 60 34 53 42" stroke="#7c3aed" strokeWidth="1.8" strokeLinecap="round" opacity="0.8" />
            </svg>
          </div>
          <div className="leading-tight">
            <div className="text-sm font-bold tracking-tight text-white">
              Reel<span className="text-brand">Flow</span>
            </div>
            <div className="text-[10px] text-zinc-500">{brand.tagline}</div>
          </div>
        </a>

        <div className="mx-1 h-6 w-px bg-surface-border" />

        <div className="flex items-center gap-2 rounded-lg border border-transparent px-2 py-1 hover:border-surface-border hover:bg-surface-raised/50">
          <input
            value={composition.name}
            onChange={(e) => setCompositionName(e.target.value)}
            className="w-48 bg-transparent text-sm font-medium text-zinc-200 outline-none placeholder:text-zinc-500"
            placeholder="Nom du projet"
          />
          <ChevronDown size={14} className="text-zinc-500" />
        </div>

        <div className="ml-2 flex items-center gap-1.5 text-[11px] text-zinc-500">
          {saveStatus === 'saving' && <><Loader2 size={12} className="animate-spin text-brand" /> Sauvegarde...</>}
          {saveStatus === 'saved' && <><Check size={12} className="text-violet-400" /> Sauvegardé ✅</>}
          {saveStatus === 'error' && <><CloudOff size={12} className="text-red-400" /> Erreur sauvegarde</>}
          {saveStatus === 'idle' && <><Cloud size={12} /> Cloud</>}
        </div>
      </div>

      <div className="flex items-center gap-2">
        <div className="flex items-center gap-1 rounded-lg border border-surface-border bg-surface-panel p-1">
          {ratios.map((r) => {
            const Icon = r.icon
            const active = aspectRatio === r.id
            return (
              <button
                key={r.id}
                onClick={() => setAspectRatio(r.id)}
                className={cn(
                  'flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors',
                  active ? 'bg-brand/15 text-brand shadow-inner' : 'text-zinc-400 hover:bg-surface-raised hover:text-zinc-200',
                )}
                title={`Format ${r.label}`}
              >
                <Icon size={14} />
                {r.label}
              </button>
            )
          })}
        </div>

        <button
          onClick={() => openAi(true)}
          className="flex items-center gap-2 rounded-lg border border-surface-border bg-surface-panel px-3 py-1.5 text-xs text-zinc-300 hover:border-brand/40 hover:text-white"
          title="Paramètres IA"
        >
          <Sparkles size={14} className="text-brand" />
          <span className="hidden sm:inline">IA: {activeProvider}</span>
          <span
            className={cn(
              'ml-1 inline-block h-2 w-2 rounded-full',
              connectionStatus === 'ok'
                ? 'bg-brand shadow-[0_0_0_3px_rgba(139,92,246,0.18)]'
                : connectionStatus === 'error'
                  ? 'bg-red-500'
                  : connectionStatus === 'testing'
                    ? 'bg-amber-400 animate-pulse'
                    : 'bg-zinc-600',
            )}
          />
        </button>

        <button
          onClick={() => { if (confirm('Réinitialiser le projet ? Les modifications non sauvegardées seront perdues.')) resetProject() }}
          className="flex items-center gap-2 rounded-lg border border-surface-border bg-surface-panel px-3 py-2 text-xs text-zinc-300 hover:border-red-500/40 hover:text-red-300"
          title="Réinitialiser"
        >
          <RotateCcw size={14} />
          Réinitialiser
        </button>

        <button
          onClick={onExport}
          className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-brand-electric to-brand-glow px-4 py-2 text-xs font-semibold text-white hover:brightness-110 transition"
        >
          <Download size={14} />
          Exporter MP4
        </button>
      </div>
    </header>
  )
}
