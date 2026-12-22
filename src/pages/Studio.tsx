import { useEffect, useRef, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { LeftRail } from '@/components/layout/LeftRail'
import { TopBar } from '@/components/layout/TopBar'
import { PlayerCanvas } from '@/components/player/PlayerCanvas'
import { TransportControls } from '@/components/player/TransportControls'
import { Timeline } from '@/components/timeline/Timeline'
import { RightPanel } from '@/components/layout/RightPanel'
import { AiSettingsModal } from '@/components/ai/AiSettingsModal'
import { useEditorStore } from '@/store/useEditorStore'
import { useProjectStore } from '@/store/useProjectStore'
import { useAuth } from '@/lib/auth'
import { supabase, supabaseConfigured } from '@/lib/supabase'
import type { Composition } from '@/engine/types'

export function StudioPage() {
  const { projectId } = useParams<{ projectId: string }>()
  const navigate = useNavigate()
  const { user } = useAuth()
  const showAiSettings = useEditorStore((s) => s.showAiSettings)
  const composition = useEditorStore((s) => s.composition)
  const loadComposition = useEditorStore((s) => s.loadComposition)
  const setCompositionName = useEditorStore((s) => s.setCompositionName)
  const setContext = useProjectStore((s) => s.setContext)
  const saveStatus = useProjectStore((s) => s.saveStatus)
  const setSaveStatus = useProjectStore((s) => s.setSaveStatus)
  const loadAssets = useProjectStore((s) => s.loadAssets)

  const saveTimer = useRef<number | null>(null)
  const lastSavedRef = useRef<string>('')
  const hydratingRef = useRef(true)
  const isLocal = !supabaseConfigured || projectId === 'local' || !projectId

  // Load project + composition
  useEffect(() => {
    if (isLocal) {
      setContext(null, null)
      hydratingRef.current = false
      setSaveStatus('idle')
      return
    }
    if (!projectId || !user) return
    setContext(projectId, user.id)
    hydratingRef.current = true

    ;(async () => {
      const { data: project, error: pErr } = await supabase.from('projects').select('*').eq('id', projectId).single()
      if (pErr || !project) {
        navigate('/dashboard')
        return
      }
      setCompositionName((project as { title?: string }).title || 'Projet')

      const { data: compRow } = await supabase
        .from('compositions')
        .select('*')
        .eq('project_id', projectId)
        .maybeSingle()

      if (compRow && (compRow as { draft_json?: unknown }).draft_json) {
        const draft = (compRow as { draft_json: Composition }).draft_json
        if (draft && typeof draft === 'object' && Array.isArray((draft as Composition).layers)) {
          loadComposition({ ...draft, name: (project as { title?: string }).title || draft.name || 'Projet' })
          lastSavedRef.current = JSON.stringify(draft)
        }
      } else {
        // create initial composition row
        const initial = useEditorStore.getState().composition
        await supabase.from('compositions').upsert({
          project_id: projectId,
          user_id: user.id,
          draft_json: { ...initial, name: (project as { title?: string }).title || initial.name },
          updated_at: new Date().toISOString(),
        }, { onConflict: 'project_id' })
        lastSavedRef.current = JSON.stringify(initial)
      }

      await loadAssets()
      hydratingRef.current = false
      setSaveStatus('saved')
    })()
  }, [projectId, user?.id, isLocal])

  // Debounced autosave
  useEffect(() => {
    if (isLocal || !projectId || !user) return
    if (hydratingRef.current) return
    const serialized = JSON.stringify(composition)
    if (serialized === lastSavedRef.current) return

    if (saveTimer.current) window.clearTimeout(saveTimer.current)
    setSaveStatus('saving')
    saveTimer.current = window.setTimeout(async () => {
      try {
        const now = new Date().toISOString()
        const payload = { ...composition }
        const { error: cErr } = await supabase
          .from('compositions')
          .upsert({ project_id: projectId, user_id: user.id, draft_json: payload, updated_at: now }, { onConflict: 'project_id' })
        if (cErr) throw cErr
        const { error: pErr } = await supabase
          .from('projects')
          .update({ title: composition.name, aspect_ratio: composition.width === composition.height ? '1:1' : composition.height > composition.width ? '9:16' : '16:9', updated_at: now })
          .eq('id', projectId)
        if (pErr) throw pErr
        lastSavedRef.current = serialized
        setSaveStatus('saved')
      } catch (e) {
        console.error('Autosave error', e)
        setSaveStatus('error')
      }
    }, 2000)

    return () => {
      if (saveTimer.current) window.clearTimeout(saveTimer.current)
    }
  }, [composition, projectId, user?.id, isLocal])

  const handleExport = useCallback(async () => {
    // Simple export: render composition JSON + offer webm recording fallback
    // Try MediaRecorder on the visible canvas for a quick MP4/WebM export.
    const canvas = document.querySelector('canvas') as HTMLCanvasElement | null
    if (!canvas) {
      alert('Canvas introuvable.')
      return
    }
    const fps = useEditorStore.getState().composition.fps || 30
    const duration = useEditorStore.getState().composition.duration || 5
    const stream = canvas.captureStream(fps)
    const mime = MediaRecorder.isTypeSupported('video/mp4;codecs=avc1')
      ? 'video/mp4;codecs=avc1'
      : MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
        ? 'video/webm;codecs=vp9'
        : 'video/webm'
    const chunks: BlobPart[] = []
    let recorder: MediaRecorder
    try {
      recorder = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 5_000_000 })
    } catch {
      // fallback: export JSON
      downloadCompositionJson()
      return
    }
    recorder.ondataavailable = (e) => { if (e.data.size > 0) chunks.push(e.data) }
    recorder.onstop = () => {
      const blob = new Blob(chunks, { type: mime })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${useEditorStore.getState().composition.name.replace(/\s+/g, '-').toLowerCase()}.${mime.includes('mp4') ? 'mp4' : 'webm'}`
      a.click()
      URL.revokeObjectURL(url)
      useEditorStore.getState().setPlaying(false)
    }
    // Play from start and record
    const store = useEditorStore.getState()
    store.setCurrentTime(0)
    store.setPlaying(true)
    recorder.start(100)
    window.setTimeout(() => {
      if (recorder.state !== 'inactive') recorder.stop()
    }, Math.max(1000, duration * 1000 + 400))
  }, [])

  return (
    <div className="flex h-full flex-col bg-surface-bg text-zinc-100">
      <TopBar onExport={() => void handleExport()} saveStatus={saveStatus} />
      <div className="flex min-h-0 flex-1">
        <LeftRail />
        <main className="flex min-w-0 min-h-0 flex-1 flex-col border-x border-surface-border bg-[#0b0912]">
          <div className="flex min-h-0 flex-1 flex-col">
            <PlayerCanvas />
            <TransportControls />
          </div>
          <div className="h-[290px] min-h-[240px] border-t border-surface-border bg-surface-panel">
            <Timeline />
          </div>
        </main>
        <RightPanel />
      </div>
      {showAiSettings && <AiSettingsModal />}
    </div>
  )
}

function downloadCompositionJson() {
  const data = useEditorStore.getState().composition
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${data.name.replace(/\s+/g, '-').toLowerCase()}.reelflow.json`
  a.click()
  URL.revokeObjectURL(url)
}
