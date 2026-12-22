import { Pause, Play, SkipBack, SkipForward, Repeat, Scissors, Copy, Trash2, ZoomIn, ZoomOut } from 'lucide-react'
import { useEditorStore } from '@/store/useEditorStore'
import { formatTimecode } from '@/lib/utils'
import { cn } from '@/lib/utils'

export function TransportControls() {
  const playing = useEditorStore((s) => s.playing)
  const togglePlay = useEditorStore((s) => s.togglePlay)
  const currentTime = useEditorStore((s) => s.currentTime)
  const duration = useEditorStore((s) => s.composition.duration)
  const fps = useEditorStore((s) => s.composition.fps)
  const setCurrentTime = useEditorStore((s) => s.setCurrentTime)
  const loop = useEditorStore((s) => s.loop)
  const toggleLoop = useEditorStore((s) => s.toggleLoop)
  const splitSelectedAtPlayhead = useEditorStore((s) => s.splitSelectedAtPlayhead)
  const duplicateSelected = useEditorStore((s) => s.duplicateSelected)
  const removeLayer = useEditorStore((s) => s.removeLayer)
  const selectedLayerId = useEditorStore((s) => s.selectedLayerId)
  const timelineZoom = useEditorStore((s) => s.timelineZoom)
  const setTimelineZoom = useEditorStore((s) => s.setTimelineZoom)

  return (
    <div className="flex items-center justify-between border-t border-surface-border bg-[#121722] px-4 py-2">
      <div className="flex items-center gap-2">
        <button
          onClick={() => setCurrentTime(0)}
          className="rounded-md p-2 text-zinc-400 hover:bg-surface-raised hover:text-white"
          title="DÃ©but"
        >
          <SkipBack size={16} />
        </button>
        <button
          onClick={togglePlay}
          className="flex h-9 w-9 items-center justify-center rounded-full bg-brand text-black hover:bg-brand-glow"
          title={playing ? 'Pause' : 'Lecture'}
        >
          {playing ? <Pause size={16} fill="currentColor" /> : <Play size={16} fill="currentColor" className="ml-0.5" />}
        </button>
        <button
          onClick={() => setCurrentTime(duration)}
          className="rounded-md p-2 text-zinc-400 hover:bg-surface-raised hover:text-white"
          title="Fin"
        >
          <SkipForward size={16} />
        </button>
        <button
          onClick={toggleLoop}
          className={cn('rounded-md p-2 hover:bg-surface-raised', loop ? 'text-brand' : 'text-zinc-400 hover:text-white')}
          title="Boucle"
        >
          <Repeat size={16} />
        </button>

        <div className="ml-2 flex items-center gap-2 rounded-md border border-surface-border bg-surface-bg px-3 py-1.5 font-mono text-xs">
          <span className="text-brand">{formatTimecode(currentTime, fps)}</span>
          <span className="text-zinc-600">/</span>
          <span className="text-zinc-400">{formatTimecode(duration, fps)}</span>
        </div>
      </div>

      <div className="flex flex-1 items-center px-6">
        <input
          type="range"
          min={0}
          max={Math.max(duration, 0.1)}
          step={1 / Math.max(fps, 1)}
          value={Math.min(currentTime, duration)}
          onChange={(e) => setCurrentTime(Number(e.target.value))}
          className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-surface-muted accent-[#8b5cf6]"
        />
      </div>

      <div className="flex items-center gap-1">
        <button
          onClick={() => splitSelectedAtPlayhead()}
          disabled={!selectedLayerId}
          className="rounded-md p-2 text-zinc-400 hover:bg-surface-raised hover:text-white disabled:opacity-40"
          title="Couper (Razor)"
        >
          <Scissors size={16} />
        </button>
        <button
          onClick={() => duplicateSelected()}
          disabled={!selectedLayerId}
          className="rounded-md p-2 text-zinc-400 hover:bg-surface-raised hover:text-white disabled:opacity-40"
          title="Dupliquer"
        >
          <Copy size={16} />
        </button>
        <button
          onClick={() => selectedLayerId && removeLayer(selectedLayerId)}
          disabled={!selectedLayerId}
          className="rounded-md p-2 text-zinc-400 hover:bg-red-500/10 hover:text-red-400 disabled:opacity-40"
          title="Supprimer"
        >
          <Trash2 size={16} />
        </button>
        <div className="mx-2 h-5 w-px bg-surface-border" />
        <button onClick={() => setTimelineZoom(timelineZoom - 10)} className="rounded-md p-2 text-zinc-400 hover:bg-surface-raised hover:text-white" title="Zoom timeline -">
          <ZoomOut size={15} />
        </button>
        <span className="w-10 text-center text-[10px] text-zinc-500">{timelineZoom}px/s</span>
        <button onClick={() => setTimelineZoom(timelineZoom + 10)} className="rounded-md p-2 text-zinc-400 hover:bg-surface-raised hover:text-white" title="Zoom timeline +">
          <ZoomIn size={15} />
        </button>
      </div>
    </div>
  )
}

