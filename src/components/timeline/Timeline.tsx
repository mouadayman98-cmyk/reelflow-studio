import { useMemo, useRef, useState } from 'react'
import { useEditorStore } from '@/store/useEditorStore'
import type { Layer, TrackKind } from '@/engine/types'
import { getLayersByTrack } from '@/engine/composition'
import { cn, formatSeconds } from '@/lib/utils'
import { Film, Music2, Type, Sticker, Lock } from 'lucide-react'

const TRACKS: { kind: TrackKind; label: string; icon: typeof Film }[] = [
  { kind: 'text', label: 'Texte', icon: Type },
  { kind: 'sticker', label: 'Stickers', icon: Sticker },
  { kind: 'video', label: 'VidÃ©o', icon: Film },
  { kind: 'audio', label: 'Audio', icon: Music2 },
]

type DragState =
  | { mode: 'move'; layerId: string; originX: number; originStart: number }
  | { mode: 'trim-start'; layerId: string; originX: number; originStart: number; originDuration: number; originTrimStart: number }
  | { mode: 'trim-end'; layerId: string; originX: number; originEnd: number }
  | { mode: 'seek' }
  | null

export function Timeline() {
  const composition = useEditorStore((s) => s.composition)
  const currentTime = useEditorStore((s) => s.currentTime)
  const setCurrentTime = useEditorStore((s) => s.setCurrentTime)
  const timelineZoom = useEditorStore((s) => s.timelineZoom)
  const selectedLayerId = useEditorStore((s) => s.selectedLayerId)
  const selectLayer = useEditorStore((s) => s.selectLayer)
  const moveLayer = useEditorStore((s) => s.moveLayer)
  const trimLayer = useEditorStore((s) => s.trimLayer)
  const pushHistory = useEditorStore((s) => s.pushHistory)
  const setPlaying = useEditorStore((s) => s.setPlaying)

  const scrollerRef = useRef<HTMLDivElement>(null)
  const [drag, setDrag] = useState<DragState>(null)

  const width = Math.max(800, composition.duration * timelineZoom + 200)
  const ticks = useMemo(() => {
    const out: number[] = []
    const step = timelineZoom < 50 ? 5 : timelineZoom < 120 ? 2 : 1
    for (let t = 0; t <= Math.ceil(composition.duration) + step; t += step) out.push(t)
    return out
  }, [composition.duration, timelineZoom])

  const timeFromClientX = (clientX: number) => {
    const el = scrollerRef.current
    if (!el) return 0
    const rect = el.getBoundingClientRect()
    const x = clientX - rect.left + el.scrollLeft - 160 // 160 = label column
    return Math.max(0, Math.min(composition.duration, x / timelineZoom))
  }

  const onTimelinePointerDown = (e: React.PointerEvent) => {
    // only seek when clicking ruler/background area
    const target = e.target as HTMLElement
    if (target.closest('[data-clip]')) return
    setPlaying(false)
    setCurrentTime(timeFromClientX(e.clientX))
    setDrag({ mode: 'seek' })
    ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
  }

  const onPointerMove = (e: React.PointerEvent) => {
    if (!drag) return
    if (drag.mode === 'seek') {
      setCurrentTime(timeFromClientX(e.clientX))
      return
    }
    const dx = e.clientX - drag.originX
    const dt = dx / timelineZoom
    if (drag.mode === 'move') {
      moveLayer(drag.layerId, Math.max(0, drag.originStart + dt))
    } else if (drag.mode === 'trim-start') {
      const nextStart = Math.max(0, drag.originStart + dt)
      const end = drag.originStart + drag.originDuration
      const clamped = Math.min(nextStart, end - 0.2)
      trimLayer(drag.layerId, 'start', clamped)
    } else if (drag.mode === 'trim-end') {
      const end = drag.originEnd + dt
      trimLayer(drag.layerId, 'end', Math.max(0.2, end))
    }
  }

  const onPointerUp = (e: React.PointerEvent) => {
    if (drag) setDrag(null)
    try { (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId) } catch {}
  }

  const beginMove = (e: React.PointerEvent, layer: Layer) => {
    e.stopPropagation()
    pushHistory()
    selectLayer(layer.id)
    setDrag({ mode: 'move', layerId: layer.id, originX: e.clientX, originStart: layer.start })
    ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
  }

  const beginTrimStart = (e: React.PointerEvent, layer: Layer) => {
    e.stopPropagation()
    pushHistory()
    selectLayer(layer.id)
    setDrag({ mode: 'trim-start', layerId: layer.id, originX: e.clientX, originStart: layer.start, originDuration: layer.duration, originTrimStart: layer.trimStart })
    ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
  }
  const beginTrimEnd = (e: React.PointerEvent, layer: Layer) => {
    e.stopPropagation()
    pushHistory()
    selectLayer(layer.id)
    setDrag({ mode: 'trim-end', layerId: layer.id, originX: e.clientX, originEnd: layer.start + layer.duration })
    ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
  }

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex items-center justify-between border-b border-surface-border px-3 py-2">
        <div className="flex items-center gap-3">
          <span className="text-xs font-semibold text-zinc-200">Timeline</span>
          <span className="text-[10px] text-zinc-500">Glisser pour dÃ©placer â€¢ poignÃ©es pour rogner â€¢ clic pour placer le playhead</span>
        </div>
        <div className="text-[10px] text-zinc-500">DurÃ©e: {formatSeconds(composition.duration)}</div>
      </div>

      <div
        ref={scrollerRef}
        className="relative min-h-0 flex-1 overflow-auto"
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerLeave={onPointerUp}
      >
        <div style={{ width: width + 160 }} className="min-w-full">
          {/* Ruler */}
          <div className="sticky top-0 z-20 flex border-b border-surface-border bg-[#131923]">
            <div className="sticky left-0 z-30 w-[160px] shrink-0 border-r border-surface-border bg-[#131923] px-3 py-2 text-[10px] font-medium uppercase tracking-wider text-zinc-500">
              Pistes
            </div>
            <div
              className="relative h-8 cursor-pointer"
              style={{ width }}
              onPointerDown={onTimelinePointerDown}
            >
              {ticks.map((t) => (
                <div key={t} className="absolute top-0 h-full" style={{ left: t * timelineZoom }}>
                  <div className="h-2 w-px bg-zinc-600" />
                  <div className="mt-0.5 -translate-x-1/2 text-[9px] text-zinc-500">{formatSeconds(t)}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Tracks */}
          <div className="relative">
            {TRACKS.map((track) => {
              const layers = getLayersByTrack(composition.layers, track.kind)
              const Icon = track.icon
              return (
                <div key={track.kind} className="flex min-h-[56px] border-b border-surface-border/70">
                  <div className="sticky left-0 z-10 flex w-[160px] shrink-0 items-center gap-2 border-r border-surface-border bg-[#141a24] px-3">
                    <Icon size={14} className="text-zinc-500" />
                    <span className="text-xs text-zinc-300">{track.label}</span>
                    <span className="ml-auto text-[10px] text-zinc-600">{layers.length}</span>
                  </div>
                  <div
                    className="relative h-14"
                    style={{ width }}
                    onPointerDown={onTimelinePointerDown}
                  >
                    {/* grid lines */}
                    {ticks.map((t) => (
                      <div key={t} className="absolute top-0 h-full w-px bg-white/[0.03]" style={{ left: t * timelineZoom }} />
                    ))}
                    {layers.map((layer) => (
                      <Clip
                        key={layer.id}
                        layer={layer}
                        pxPerSec={timelineZoom}
                        selected={selectedLayerId === layer.id}
                        onMoveStart={beginMove}
                        onTrimStart={beginTrimStart}
                        onTrimEnd={beginTrimEnd}
                      />
                    ))}
                  </div>
                </div>
              )
            })}

            {/* Playhead */}
            <div className="pointer-events-none absolute top-0 bottom-0 z-20" style={{ left: 160 + currentTime * timelineZoom }}>
              <div className="-ml-[5px] h-0 w-0 border-l-[5px] border-r-[5px] border-t-[8px] border-l-transparent border-r-transparent border-t-brand" />
              <div className="ml-0 h-full w-px bg-brand shadow-[0_0_0_1px_rgba(139,92,246,0.25)]" />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function Clip({
  layer,
  pxPerSec,
  selected,
  onMoveStart,
  onTrimStart,
  onTrimEnd,
}: {
  layer: Layer
  pxPerSec: number
  selected: boolean
  onMoveStart: (e: React.PointerEvent, layer: Layer) => void
  onTrimStart: (e: React.PointerEvent, layer: Layer) => void
  onTrimEnd: (e: React.PointerEvent, layer: Layer) => void
}) {
  const left = layer.start * pxPerSec
  const width = Math.max(24, layer.duration * pxPerSec)
  const color =
    layer.type === 'video' || layer.type === 'image'
      ? 'bg-violet-700/60 border-violet-500/50'
      : layer.type === 'audio'
        ? 'bg-purple-700/45 border-purple-500/40'
        : layer.type === 'text'
          ? 'bg-sky-700/60 border-sky-500/40'
          : 'bg-fuchsia-700/50 border-fuchsia-500/40'

  return (
    <div
      data-clip="true"
      className={cn(
        'absolute top-1.5 bottom-1.5 flex select-none items-center overflow-hidden rounded-md border text-[11px] text-white shadow-sm',
        color,
        selected && 'ring-2 ring-brand ring-offset-0',
      )}
      style={{ left, width }}
      onPointerDown={(e) => onMoveStart(e, layer)}
      title={layer.name}
    >
      <div
        className="absolute left-0 top-0 z-10 h-full w-2 cursor-ew-resize bg-black/10 hover:bg-white/20"
        onPointerDown={(e) => onTrimStart(e, layer)}
      />
      <div className="pointer-events-none min-w-0 flex-1 truncate px-3">
        <span className="mr-1 opacity-70">{layer.type === 'image' ? 'img' : layer.type}</span>
        {layer.name}
      </div>
      {layer.transitionIn && (
        <div className="pointer-events-none absolute left-2 top-0 bottom-0 w-3 rounded-l bg-white/20" title={`Transition: ${layer.transitionIn.type}`} />
      )}
      <div
        className="absolute right-0 top-0 z-10 h-full w-2 cursor-ew-resize bg-black/10 hover:bg-white/20"
        onPointerDown={(e) => onTrimEnd(e, layer)}
      />
    </div>
  )
}

