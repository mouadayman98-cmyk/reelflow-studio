import { useRef } from 'react'
import {
  Clapperboard,
  Type,
  Music2,
  ArrowLeftRight,
  Wand2,
  Bot,
  Upload,
  Link2,
  Plus,
  Image as ImageIcon,
  Film,
  Trash2,
  Loader2,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useEditorStore, type ToolTab } from '@/store/useEditorStore'
import { useProjectStore } from '@/store/useProjectStore'
import { useAuth } from '@/lib/auth'
import { supabase } from '@/lib/supabase'
import type { TransitionType } from '@/engine/types'
import { useState } from 'react'

const tools: { id: ToolTab; label: string; icon: typeof Clapperboard }[] = [
  { id: 'media', label: 'Médias', icon: Clapperboard },
  { id: 'text', label: 'Texte', icon: Type },
  { id: 'audio', label: 'Audio', icon: Music2 },
  { id: 'transitions', label: 'Transitions', icon: ArrowLeftRight },
  { id: 'effects', label: 'Effets', icon: Wand2 },
  { id: 'ai', label: 'Paramètres IA', icon: Bot },
]

const transitionOptions: { type: TransitionType; label: string }[] = [
  { type: 'cross-dissolve', label: 'Cross Dissolve' },
  { type: 'wipe-left', label: 'Wipe Left' },
  { type: 'wipe-right', label: 'Wipe Right' },
  { type: 'zoom-in', label: 'Zoom In' },
  { type: 'zoom-out', label: 'Zoom Out' },
  { type: 'glitch', label: 'Glitch' },
  { type: 'flash', label: 'Flash' },
]

export function LeftRail() {
  const activeTool = useEditorStore((s) => s.activeTool)
  const setActiveTool = useEditorStore((s) => s.setActiveTool)
  const setShowAiSettings = useEditorStore((s) => s.setShowAiSettings)

  return (
    <aside className="flex min-h-0 border-r border-surface-border bg-[#100d18]">
      <div className="flex w-[74px] flex-col items-center gap-1 border-r border-surface-border py-3">
        {tools.map((tool) => {
          const Icon = tool.icon
          const active = activeTool === tool.id
          return (
            <button
              key={tool.id}
              onClick={() => {
                setActiveTool(tool.id)
                if (tool.id === 'ai') setShowAiSettings(true)
              }}
              className={cn(
                'flex w-[62px] flex-col items-center gap-1 rounded-lg px-2 py-2.5 text-[10px] transition-colors',
                active ? 'bg-brand/12 text-brand' : 'text-zinc-400 hover:bg-surface-raised hover:text-zinc-200',
              )}
            >
              <Icon size={20} />
              <span className="leading-tight text-center">{tool.label}</span>
            </button>
          )
        })}
      </div>
      <div className="w-[260px] min-w-[260px] overflow-y-auto border-r border-surface-border bg-surface-panel/60 p-3">
        <ToolPanel tool={activeTool} />
      </div>
    </aside>
  )
}

function ToolPanel({ tool }: { tool: ToolTab }) {
  if (tool === 'media') return <MediaPanel />
  if (tool === 'text') return <TextPanel />
  if (tool === 'audio') return <AudioPanel />
  if (tool === 'transitions') return <TransitionsPanel />
  if (tool === 'effects') return <EffectsPanel />
  return <AiPanel />
}

function PanelTitle({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="mb-3">
      <h3 className="text-sm font-semibold text-white">{title}</h3>
      {hint && <p className="mt-1 text-[11px] leading-relaxed text-zinc-500">{hint}</p>}
    </div>
  )
}

function MediaPanel() {
  const addMediaLayer = useEditorStore((s) => s.addMediaLayer)
  const videoRef = useRef<HTMLInputElement>(null)
  const imageRef = useRef<HTMLInputElement>(null)
  const { user } = useAuth()
  const { projectId, assets, addAsset, removeAsset, loadAssets, assetsLoading } = useProjectStore()
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState<string | null>(null)

  const handleFile = async (file: File, kind: 'video' | 'image') => {
    setUploadError(null)
    // If cloud context exists, upload to Supabase storage
    if (user && projectId) {
      setUploading(true)
      try {
        const ext = file.name.split('.').pop() || (kind === 'video' ? 'mp4' : 'png')
        const path = `${user.id}/${projectId}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`
        const { error: upErr } = await supabase.storage.from('reelflow-media').upload(path, file, { upsert: false, cacheControl: '3600' })
        if (upErr) throw upErr
        const { data: pub } = supabase.storage.from('reelflow-media').getPublicUrl(path)
        const url = pub.publicUrl
        const duration = kind === 'video' ? await getVideoDuration(url).catch(() => 8) : 5
        const { data: row, error: insErr } = await supabase.from('assets').insert({
          user_id: user.id,
          project_id: projectId,
          name: file.name,
          type: kind,
          url,
          storage_path: path,
          duration,
          size: file.size,
        }).select('*').single()
        if (insErr) throw insErr
        addAsset(row as any)
        addMediaLayer(kind, url, file.name, duration)
      } catch (err) {
        setUploadError(err instanceof Error ? err.message : 'Upload échoué')
        // fallback to local object URL
        const url = URL.createObjectURL(file)
        const duration = kind === 'video' ? await getVideoDuration(url).catch(() => 8) : 5
        addMediaLayer(kind, url, file.name, duration)
      } finally {
        setUploading(false)
      }
      return
    }

    // local fallback
    const url = URL.createObjectURL(file)
    const duration = kind === 'video' ? await getVideoDuration(url).catch(() => 8) : 5
    addMediaLayer(kind, url, file.name, duration)
  }

  const addByUrl = () => {
    const url = window.prompt('URL du média (image ou vidéo) :')
    if (!url) return
    const isVideo = /\.(mp4|webm|mov|m4v)(\?|$)/i.test(url)
    addMediaLayer(isVideo ? 'video' : 'image', url, isVideo ? 'Vidéo URL' : 'Image URL', isVideo ? 8 : 5)
  }

  return (
    <div>
      <PanelTitle title="Médias" hint="Importez des vidéos/images. En mode projet cloud, les fichiers sont uploadés sur Supabase Storage." />
      <div className="space-y-2">
        <input ref={videoRef} type="file" accept="video/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) void handleFile(f, 'video'); e.target.value = '' }} />
        <input ref={imageRef} type="file" accept="image/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) void handleFile(f, 'image'); e.target.value = '' }} />
        <button onClick={() => videoRef.current?.click()} disabled={uploading} className="flex w-full items-center gap-2 rounded-lg border border-surface-border bg-surface-raised px-3 py-2 text-xs text-zinc-200 hover:border-brand/40 disabled:opacity-50">
          {uploading ? <Loader2 size={15} className="animate-spin text-brand" /> : <Film size={15} className="text-brand" />} Importer une vidéo
        </button>
        <button onClick={() => imageRef.current?.click()} disabled={uploading} className="flex w-full items-center gap-2 rounded-lg border border-surface-border bg-surface-raised px-3 py-2 text-xs text-zinc-200 hover:border-brand/40 disabled:opacity-50">
          <ImageIcon size={15} className="text-brand" /> Importer une image
        </button>
        <button onClick={addByUrl} className="flex w-full items-center gap-2 rounded-lg border border-surface-border bg-surface-raised px-3 py-2 text-xs text-zinc-200 hover:border-brand/40">
          <Link2 size={15} className="text-brand" /> Ajouter par URL
        </button>
      </div>
      {uploadError && <p className="mt-2 text-[10px] text-red-400">{uploadError}</p>}

      <div className="mt-4">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-[11px] font-semibold uppercase tracking-wide text-zinc-500">Bibliothèque</span>
          {projectId && <button onClick={() => void loadAssets()} className="text-[10px] text-zinc-500 hover:text-brand">Rafraîchir</button>}
        </div>
        {!projectId && <p className="text-[11px] text-zinc-500">Ouvrez un projet cloud pour voir la bibliothèque.</p>}
        {projectId && assetsLoading && <p className="text-[11px] text-zinc-500">Chargement...</p>}
        {projectId && !assetsLoading && assets.length === 0 && <p className="text-[11px] text-zinc-500">Aucun asset uploadé.</p>}
        <div className="space-y-2">
          {assets.map((a) => (
            <div key={a.id} className="group flex items-center gap-2 rounded-lg border border-surface-border bg-surface-bg/50 p-2">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded bg-black/30">
                {a.type === 'image' ? <img src={a.url} alt="" className="h-full w-full object-cover" /> : a.type === 'video' ? <Film size={14} className="text-brand" /> : <Music2 size={14} className="text-brand" />}
              </div>
              <button className="min-w-0 flex-1 text-left" onClick={() => addMediaLayer(a.type === 'audio' ? 'audio' : a.type, a.url, a.name, a.duration ?? undefined)} title="Ajouter à la timeline">
                <div className="truncate text-[11px] text-zinc-200">{a.name}</div>
                <div className="text-[10px] text-zinc-500">{a.type}{a.duration ? ` · ${a.duration.toFixed(1)}s` : ''}</div>
              </button>
              <button onClick={() => void removeAsset(a.id)} className="rounded p-1 text-zinc-600 opacity-0 hover:text-red-400 group-hover:opacity-100" title="Supprimer l'asset">
                <Trash2 size={12} />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function TextPanel() {
  const addTextLayer = useEditorStore((s) => s.addTextLayer)
  return (
    <div>
      <PanelTitle title="Texte" hint="Titres, sous-titres viraux et presets typographiques." />
      <div className="space-y-2">
        <button onClick={() => addTextLayer({ text: 'TITRE VIRAL', fontSize: 76, fontWeight: 800, transform: { x: 0, y: -120, scale: 1, rotation: 0, opacity: 1 } })} className="flex w-full items-center gap-2 rounded-lg border border-surface-border bg-surface-raised px-3 py-3 text-left hover:border-brand/40">
          <span className="text-lg font-extrabold text-white">Titre viral</span>
        </button>
        <button onClick={() => addTextLayer({ text: 'Votre sous-titre ici', fontSize: 36, fontWeight: 500, color: '#ddd6fe', transform: { x: 0, y: -40, scale: 1, rotation: 0, opacity: 1 } })} className="flex w-full items-center gap-2 rounded-lg border border-surface-border bg-surface-raised px-3 py-3 text-left hover:border-brand/40">
          <span className="text-sm font-medium text-zinc-200">Sous-titre</span>
        </button>
        <button onClick={() => addTextLayer({ text: 'LÉGENDE CAPTION', fontSize: 30, fontWeight: 800, color: '#ffffff', background: 'rgba(0,0,0,0.65)', padding: 14, transform: { x: 0, y: 260, scale: 1, rotation: 0, opacity: 1 } })} className="flex w-full items-center gap-2 rounded-lg border border-surface-border bg-surface-raised px-3 py-3 text-left hover:border-brand/40">
          <span className="rounded bg-black/60 px-2 py-1 text-xs font-bold text-white">Sous-titres viraux</span>
        </button>
        <button onClick={() => addTextLayer()} className="flex w-full items-center gap-2 rounded-lg border border-dashed border-surface-border px-3 py-2 text-xs text-zinc-300 hover:border-brand/40">
          <Plus size={14} className="text-brand" /> Texte personnalisé
        </button>
      </div>
    </div>
  )
}

function AudioPanel() {
  const addMediaLayer = useEditorStore((s) => s.addMediaLayer)
  const { user } = useAuth()
  const { projectId, addAsset } = useProjectStore()
  const ref = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)

  const handleFile = async (file: File) => {
    setUploading(true)
    try {
      if (user && projectId) {
        const ext = file.name.split('.').pop() || 'mp3'
        const path = `${user.id}/${projectId}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`
        const { error: upErr } = await supabase.storage.from('reelflow-media').upload(path, file, { upsert: false })
        if (upErr) throw upErr
        const { data: pub } = supabase.storage.from('reelflow-media').getPublicUrl(path)
        const url = pub.publicUrl
        const duration = await getAudioDuration(url).catch(() => 10)
        const { data: row } = await supabase.from('assets').insert({ user_id: user.id, project_id: projectId, name: file.name, type: 'audio', url, storage_path: path, duration, size: file.size }).select('*').single()
        if (row) addAsset(row as any)
        addMediaLayer('audio', url, file.name, duration)
      } else {
        const url = URL.createObjectURL(file)
        const duration = await getAudioDuration(url).catch(() => 10)
        addMediaLayer('audio', url, file.name, duration)
      }
    } finally {
      setUploading(false)
    }
  }
  return (
    <div>
      <PanelTitle title="Audio" hint="Ajoutez une piste audio. Réglez volume/fade dans l'inspecteur." />
      <input ref={ref} type="file" accept="audio/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) void handleFile(f); e.target.value = '' }} />
      <button onClick={() => ref.current?.click()} disabled={uploading} className="flex w-full items-center gap-2 rounded-lg border border-surface-border bg-surface-raised px-3 py-2 text-xs text-zinc-200 hover:border-brand/40 disabled:opacity-50">
        {uploading ? <Loader2 size={15} className="animate-spin text-brand" /> : <Upload size={15} className="text-brand" />} Importer un audio
      </button>
      <p className="mt-3 text-[11px] text-zinc-500">Volume, mute et fit disponibles dans l'inspecteur du calque.</p>
    </div>
  )
}

function TransitionsPanel() {
  const selectedLayerId = useEditorStore((s) => s.selectedLayerId)
  const setLayerTransition = useEditorStore((s) => s.setLayerTransition)
  return (
    <div>
      <PanelTitle title="Transitions WebGL" hint="Transitions GPU entre clips (shader). Appliquées à l'entrée du calque sélectionné." />
      {!selectedLayerId && <p className="mb-3 rounded-md bg-amber-500/10 px-2 py-2 text-[11px] text-amber-300">Sélectionnez un calque sur la timeline.</p>}
      <div className="space-y-2">
        {transitionOptions.map((t) => (
          <button
            key={t.type}
            disabled={!selectedLayerId}
            onClick={() => selectedLayerId && setLayerTransition(selectedLayerId, 'in', t.type)}
            className="flex w-full items-center justify-between rounded-lg border border-surface-border bg-surface-raised px-3 py-2 text-xs text-zinc-200 hover:border-brand/40 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <span>{t.label}</span>
            <ArrowLeftRight size={13} className="text-brand" />
          </button>
        ))}
        <button
          disabled={!selectedLayerId}
          onClick={() => selectedLayerId && setLayerTransition(selectedLayerId, 'in', null)}
          className="w-full rounded-lg border border-dashed border-surface-border px-3 py-2 text-xs text-zinc-400 hover:border-red-400/40 hover:text-red-300 disabled:opacity-40"
        >
          Retirer la transition
        </button>
      </div>
    </div>
  )
}

function EffectsPanel() {
  const selected = useEditorStore((s) => s.composition.layers.find((l) => l.id === s.selectedLayerId) ?? null)
  const updateLayerTransform = useEditorStore((s) => s.updateLayerTransform)
  const pushHistory = useEditorStore((s) => s.pushHistory)
  const setBackground = useEditorStore((s) => s.setBackground)

  const apply = (fn: () => void) => { pushHistory(); fn() }

  return (
    <div>
      <PanelTitle title="Effets" hint="Ajustements rapides sur le calque sélectionné ou l'ambiance." />
      <div className="space-y-2">
        <button disabled={!selected} onClick={() => selected && apply(() => updateLayerTransform(selected.id, { opacity: 0.6 }))} className="w-full rounded-lg border border-surface-border bg-surface-raised px-3 py-2 text-left text-xs text-zinc-200 hover:border-brand/40 disabled:opacity-40">Opacité 60%</button>
        <button disabled={!selected} onClick={() => selected && apply(() => updateLayerTransform(selected.id, { opacity: 1, scale: 1, rotation: 0, x: 0, y: 0 }))} className="w-full rounded-lg border border-surface-border bg-surface-raised px-3 py-2 text-left text-xs text-zinc-200 hover:border-brand/40 disabled:opacity-40">Réinitialiser transform</button>
        <button disabled={!selected} onClick={() => selected && apply(() => updateLayerTransform(selected.id, { scale: 1.1 }))} className="w-full rounded-lg border border-surface-border bg-surface-raised px-3 py-2 text-left text-xs text-zinc-200 hover:border-brand/40 disabled:opacity-40">Zoom léger (110%)</button>
        <div className="pt-2 text-[11px] font-semibold uppercase tracking-wide text-zinc-500">Ambiance</div>
        {[{ name: 'Cinématique', color: '#09090b' }, { name: 'Violet néon', color: '#120d1f' }, { name: 'Chaud', color: '#1a120b' }, { name: 'Froid', color: '#07131a' }].map((p) => (
          <button key={p.name} onClick={() => apply(() => setBackground(p.color))} className="flex w-full items-center gap-2 rounded-lg border border-surface-border bg-surface-raised px-3 py-2 text-xs text-zinc-200 hover:border-brand/40">
            <span className="h-3 w-3 rounded-full border border-white/10" style={{ background: p.color }} />
            {p.name}
          </button>
        ))}
      </div>
    </div>
  )
}

function AiPanel() {
  const setShowAiSettings = useEditorStore((s) => s.setShowAiSettings)
  return (
    <div>
      <PanelTitle title="Paramètres IA" hint="Configurez le provider IA utilisé par l'assistant ReelFlow." />
      <button onClick={() => setShowAiSettings(true)} className="flex w-full items-center gap-2 rounded-lg bg-brand px-3 py-2 text-xs font-semibold text-white hover:bg-brand-glow">
        <Bot size={15} /> Ouvrir les paramètres IA
      </button>
      <p className="mt-3 text-[11px] leading-relaxed text-zinc-500">Ollama local, Groq Cloud, ou endpoint OpenAI-compatible. Clés stockées localement (localStorage).</p>
    </div>
  )
}

function getVideoDuration(url: string): Promise<number> {
  return new Promise((resolve, reject) => {
    const v = document.createElement('video')
    v.preload = 'metadata'
    v.onloadedmetadata = () => resolve(Number.isFinite(v.duration) ? v.duration : 8)
    v.onerror = () => reject(new Error('metadata error'))
    v.src = url
  })
}

function getAudioDuration(url: string): Promise<number> {
  return new Promise((resolve, reject) => {
    const a = document.createElement('audio')
    a.preload = 'metadata'
    a.onloadedmetadata = () => resolve(Number.isFinite(a.duration) ? a.duration : 10)
    a.onerror = () => reject(new Error('metadata error'))
    a.src = url
  })
}
