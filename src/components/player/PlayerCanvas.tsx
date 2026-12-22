import { useEffect, useMemo, useRef, useState } from 'react'
import { useEditorStore } from '@/store/useEditorStore'
import { getActiveLayers, getLayerLocalTime, resolveLayerTransform } from '@/engine/composition'
import type { Layer, TextLayer, ShapeLayer } from '@/engine/types'
import { TransitionRenderer, transitionTypeToShader } from '@/engine/transitions'
import { cn } from '@/lib/utils'

type DragMode =
  | { kind: 'move'; layerId: string; startX: number; startY: number; originX: number; originY: number }
  | { kind: 'scale'; layerId: string; startX: number; startY: number; originScale: number; centerX: number; centerY: number }
  | null

export function PlayerCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const offscreenRef = useRef<HTMLCanvasElement | null>(null)
  const beforeRef = useRef<HTMLCanvasElement | null>(null)
  const layerRef = useRef<HTMLCanvasElement | null>(null)
  const transitionRef = useRef<TransitionRenderer | null>(null)
  const rafRef = useRef<number | null>(null)
  const lastTsRef = useRef<number | null>(null)
  const mediaCacheRef = useRef<Map<string, HTMLVideoElement | HTMLImageElement>>(new Map())
  const [fitZoom, setFitZoom] = useState(1)
  const [drag, setDrag] = useState<DragMode>(null)

  const composition = useEditorStore((s) => s.composition)
  const currentTime = useEditorStore((s) => s.currentTime)
  const playing = useEditorStore((s) => s.playing)
  const loop = useEditorStore((s) => s.loop)
  const setCurrentTime = useEditorStore((s) => s.setCurrentTime)
  const setPlaying = useEditorStore((s) => s.setPlaying)
  const selectedLayerId = useEditorStore((s) => s.selectedLayerId)
  const selectLayer = useEditorStore((s) => s.selectLayer)
  const updateLayerTransform = useEditorStore((s) => s.updateLayerTransform)
  const pushHistory = useEditorStore((s) => s.pushHistory)

  const aspect = composition.width / composition.height

  // Fit canvas to container
  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const ro = new ResizeObserver(() => {
      const rect = el.getBoundingClientRect()
      const pad = 32
      const availW = rect.width - pad
      const availH = rect.height - pad
      if (availW <= 0 || availH <= 0) return
      const z = Math.min(availW / composition.width, availH / composition.height)
      setFitZoom(Math.max(0.1, z))
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [composition.width, composition.height])

  // Keep media cache in sync
  useEffect(() => {
    const cache = mediaCacheRef.current
    const wanted = new Set<string>()
    for (const layer of composition.layers) {
      if ((layer.type === 'video' || layer.type === 'image' || layer.type === 'audio') && layer.src) {
        wanted.add(layer.id)
        const existing = cache.get(layer.id)
        if (existing) {
          // update src if changed
          const src = (existing as HTMLMediaElement).dataset.src
          if (src !== layer.src) {
            existing.remove()
            cache.delete(layer.id)
          } else {
            continue
          }
        }
        if (layer.type === 'video' || layer.type === 'audio') {
          const el = document.createElement(layer.type === 'video' ? 'video' : 'audio') as HTMLVideoElement
          el.src = layer.src
          el.preload = 'auto'
          el.crossOrigin = 'anonymous'
          el.playsInline = true
          el.muted = layer.type === 'video' ? true : false // audio handled separately via element volume/muted
          el.dataset.src = layer.src
          cache.set(layer.id, el)
        } else {
          const img = new Image()
          img.crossOrigin = 'anonymous'
          img.src = layer.src
          img.dataset.src = layer.src
          cache.set(layer.id, img)
        }
      }
    }
    for (const [id, el] of cache.entries()) {
      if (!wanted.has(id)) {
        if (el instanceof HTMLMediaElement) {
          el.pause()
          el.removeAttribute('src')
          el.load()
        }
        cache.delete(id)
      }
    }
  }, [composition.layers])

  // Playback loop
  useEffect(() => {
    if (!playing) {
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
      rafRef.current = null
      lastTsRef.current = null
      return
    }
    const tick = (ts: number) => {
      if (lastTsRef.current == null) lastTsRef.current = ts
      const dt = Math.min(0.05, (ts - lastTsRef.current) / 1000)
      lastTsRef.current = ts
      const state = useEditorStore.getState()
      let next = state.currentTime + dt
      if (next >= state.composition.duration) {
        if (state.loop) next = 0
        else {
          next = state.composition.duration
          setPlaying(false)
          setCurrentTime(next)
          return
        }
      }
      setCurrentTime(next)
      rafRef.current = requestAnimationFrame(tick)
    }
    rafRef.current = requestAnimationFrame(tick)
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
      rafRef.current = null
    }
  }, [playing, loop, setCurrentTime, setPlaying])

  // Guard against playhead gaps / out-of-bounds
  useEffect(() => {
    if (currentTime > composition.duration) {
      setCurrentTime(composition.duration)
    }
  }, [currentTime, composition.duration, setCurrentTime])

  // Render frame
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const w = composition.width
    const h = composition.height
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w
      canvas.height = h
    }
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    if (!offscreenRef.current) offscreenRef.current = document.createElement('canvas')
    if (!beforeRef.current) beforeRef.current = document.createElement('canvas')
    if (!layerRef.current) layerRef.current = document.createElement('canvas')
    for (const c of [offscreenRef.current, beforeRef.current, layerRef.current]) {
      if (c.width !== w || c.height !== h) { c.width = w; c.height = h }
    }

    const base = offscreenRef.current.getContext('2d')!
    base.clearRect(0, 0, w, h)
    base.fillStyle = composition.background || '#000'
    base.fillRect(0, 0, w, h)

    const layers = getActiveLayers(composition, currentTime)
    // sync audio elements
    syncAudio(composition.layers, currentTime, playing, mediaCacheRef.current)

    for (const layer of layers) {
      if (layer.type === 'audio') continue
      const local = getLayerLocalTime(layer, currentTime)
      const transitionIn = layer.transitionIn
      const inWindow = transitionIn && local >= 0 && local <= transitionIn.duration

      if (inWindow && transitionIn) {
        // render "before" snapshot = current base
        const beforeCtx = beforeRef.current!.getContext('2d')!
        beforeCtx.clearRect(0, 0, w, h)
        beforeCtx.drawImage(offscreenRef.current!, 0, 0)

        // render layer alone
        const layerCtx = layerRef.current!.getContext('2d')!
        layerCtx.clearRect(0, 0, w, h)
        layerCtx.fillStyle = 'rgba(0,0,0,0)'
        drawVisualLayer(layerCtx, layer, local, w, h, mediaCacheRef.current, currentTime)

        // blend with WebGL if available
        if (!transitionRef.current) transitionRef.current = new TransitionRenderer()
        const tr = transitionRef.current
        const progress = Math.min(1, Math.max(0, local / Math.max(0.001, transitionIn.duration)))
        if (tr.available) {
          const out = tr.render(
            transitionTypeToShader(transitionIn.type),
            beforeRef.current!,
            layerRef.current!,
            w,
            h,
            { progress, width: w, height: h, accent: [0.133, 0.773, 0.369], accentDark: [0.08, 0.45, 0.2], accentBright: [0.52, 0.9, 0.4] },
          )
          if (out) {
            base.clearRect(0, 0, w, h)
            base.drawImage(out, 0, 0)
            continue
          }
        }
        // fallback: crossfade
        base.save()
        base.globalAlpha = 1 - progress
        base.drawImage(beforeRef.current!, 0, 0)
        base.globalAlpha = progress
        base.drawImage(layerRef.current!, 0, 0)
        base.restore()
      } else {
        drawVisualLayer(base, layer, local, w, h, mediaCacheRef.current, currentTime)
      }
    }

    // draw to visible canvas
    ctx.clearRect(0, 0, w, h)
    ctx.drawImage(offscreenRef.current!, 0, 0)

    // draw selection bounding box
    if (selectedLayerId) {
      const selected = layers.find((l) => l.id === selectedLayerId)
      if (selected && selected.type !== 'audio') {
        drawSelection(ctx, selected, currentTime, w, h)
      }
    }
  }, [composition, currentTime, playing, selectedLayerId])

  // Pointer interaction for move/scale
  const toCompCoords = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current!
    const rect = canvas.getBoundingClientRect()
    const x = ((clientX - rect.left) / rect.width) * composition.width
    const y = ((clientY - rect.top) / rect.height) * composition.height
    return { x, y }
  }

  const onPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const pos = toCompCoords(e.clientX, e.clientY)
    const layers = getActiveLayers(composition, currentTime).filter((l) => l.type !== 'audio')
    // check handles on selected first
    if (selectedLayerId) {
      const sel = layers.find((l) => l.id === selectedLayerId)
      if (sel) {
        const box = getLayerBox(sel, composition.width, composition.height, currentTime)
        const handle = hitHandle(pos.x, pos.y, box)
        if (handle) {
          pushHistory()
          setDrag({ kind: 'scale', layerId: sel.id, startX: pos.x, startY: pos.y, originScale: sel.transform.scale, centerX: box.cx, centerY: box.cy })
          ;(e.target as HTMLElement).setPointerCapture(e.pointerId)
          return
        }
        if (pointInBox(pos.x, pos.y, box)) {
          pushHistory()
          setDrag({ kind: 'move', layerId: sel.id, startX: pos.x, startY: pos.y, originX: sel.transform.x, originY: sel.transform.y })
          ;(e.target as HTMLElement).setPointerCapture(e.pointerId)
          return
        }
      }
    }
    // pick topmost
    for (let i = layers.length - 1; i >= 0; i--) {
      const box = getLayerBox(layers[i], composition.width, composition.height, currentTime)
      if (pointInBox(pos.x, pos.y, box)) {
        selectLayer(layers[i].id)
        pushHistory()
        setDrag({ kind: 'move', layerId: layers[i].id, startX: pos.x, startY: pos.y, originX: layers[i].transform.x, originY: layers[i].transform.y })
        ;(e.target as HTMLElement).setPointerCapture(e.pointerId)
        return
      }
    }
    selectLayer(null)
  }

  const onPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drag) return
    const pos = toCompCoords(e.clientX, e.clientY)
    if (drag.kind === 'move') {
      const dx = pos.x - drag.startX
      const dy = pos.y - drag.startY
      updateLayerTransform(drag.layerId, { x: drag.originX + dx, y: drag.originY + dy })
    } else {
      const startDist = Math.hypot(drag.startX - drag.centerX, drag.startY - drag.centerY) || 1
      const dist = Math.hypot(pos.x - drag.centerX, pos.y - drag.centerY)
      const ratio = dist / startDist
      updateLayerTransform(drag.layerId, { scale: Math.max(0.05, drag.originScale * ratio) })
    }
  }

  const onPointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (drag) {
      setDrag(null)
      try { (e.target as HTMLElement).releasePointerCapture(e.pointerId) } catch { /* noop */ }
    }
  }

  return (
    <div ref={containerRef} className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden bg-[#090c12] p-4">
      <div className="absolute left-4 top-3 z-10 flex items-center gap-2">
        <div className="rounded-md border border-surface-border bg-surface-panel/90 px-2 py-1 text-[10px] text-zinc-400">
          {composition.width} Ã— {composition.height}
        </div>
        <div className="rounded-md border border-surface-border bg-surface-panel/90 px-2 py-1 text-[10px] text-zinc-400">
          Zoom {Math.round(fitZoom * 100)}%
        </div>
      </div>
      <div
        className="relative shadow-2xl"
        style={{ width: composition.width * fitZoom, height: composition.height * fitZoom }}
      >
        <canvas
          ref={canvasRef}
          className={cn('h-full w-full rounded-sm ring-1 ring-white/10', drag ? 'cursor-grabbing' : 'cursor-default')}
          style={{ width: composition.width * fitZoom, height: composition.height * fitZoom }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerLeave={onPointerUp}
        />
      </div>
    </div>
  )
}

function syncAudio(layers: Layer[], time: number, playing: boolean, cache: Map<string, HTMLVideoElement | HTMLImageElement>) {
  for (const layer of layers) {
    if (layer.type !== 'video' && layer.type !== 'audio') continue
    const el = cache.get(layer.id)
    if (!(el instanceof HTMLMediaElement)) continue
    const active = time >= layer.start && time < layer.start + layer.duration
    const local = getLayerLocalTime(layer, time)
    const isMuted = layer.type === 'audio' ? layer.muted : layer.muted
    const volume = layer.type === 'audio' ? layer.volume : layer.volume
    const shouldPlay = playing && active

    // Keep visuals in sync for videos even when muted; audio plays when unmuted.
    el.muted = isMuted || !shouldPlay
    el.volume = Math.max(0, Math.min(1, volume ?? 1))

    if (!active) {
      if (!el.paused) el.pause()
      continue
    }

    if (Math.abs(el.currentTime - local) > 0.25) {
      try {
        el.currentTime = Math.max(0, local)
      } catch {
        /* seek may fail before metadata */
      }
    }
    if (shouldPlay) {
      if (el.paused) void el.play().catch(() => {})
    } else {
      if (!el.paused) el.pause()
    }
  }
}

function drawVisualLayer(
  ctx: CanvasRenderingContext2D,
  layer: Layer,
  localTime: number,
  compW: number,
  compH: number,
  cache: Map<string, HTMLVideoElement | HTMLImageElement>,
  compositionTime: number,
) {
  const t = resolveLayerTransform(layer, compositionTime)
  ctx.save()
  ctx.globalAlpha *= Math.max(0, Math.min(1, t.opacity))
  ctx.translate(compW / 2 + t.x, compH / 2 + t.y)
  ctx.rotate((t.rotation * Math.PI) / 180)
  ctx.scale(t.scale, t.scale)

  if (layer.type === 'video' || layer.type === 'image') {
    const el = cache.get(layer.id)
    if (el) {
      const srcW = el instanceof HTMLVideoElement ? (el.videoWidth || compW) : ((el as HTMLImageElement).naturalWidth || compW)
      const srcH = el instanceof HTMLVideoElement ? (el.videoHeight || compH) : ((el as HTMLImageElement).naturalHeight || compH)
      const box = fitRect(srcW, srcH, compW, compH, layer.fit)
      try {
        ctx.drawImage(el, box.x - compW / 2, box.y - compH / 2, box.w, box.h)
      } catch {
        // media not ready
      }
    } else {
      drawPlaceholder(ctx, compW, compH, layer.name)
    }
  } else if (layer.type === 'text') {
    drawTextLayer(ctx, layer)
  } else if (layer.type === 'shape') {
    drawShapeLayer(ctx, layer)
  }

  ctx.restore()
}

function fitRect(srcW: number, srcH: number, dstW: number, dstH: number, fit: 'cover' | 'contain' | 'fill') {
  if (fit === 'fill') return { x: 0, y: 0, w: dstW, h: dstH }
  const sr = srcW / srcH
  const dr = dstW / dstH
  let w = dstW
  let h = dstH
  if ((fit === 'cover' && sr > dr) || (fit === 'contain' && sr < dr)) {
    h = dstH
    w = h * sr
  } else {
    w = dstW
    h = w / sr
  }
  return { x: (dstW - w) / 2, y: (dstH - h) / 2, w, h }
}

function drawTextLayer(ctx: CanvasRenderingContext2D, layer: TextLayer) {
  ctx.font = `${layer.fontWeight} ${layer.fontSize}px ${layer.fontFamily}`
  ctx.textAlign = layer.align
  ctx.textBaseline = 'middle'
  const lines = layer.text.split('\n')
  const lineH = layer.fontSize * layer.lineHeight
  const maxW = Math.max(...lines.map((l) => ctx.measureText(l).width), 10)
  const totalH = lines.length * lineH
  const pad = layer.padding ?? 0
  if (layer.background && layer.background !== 'transparent') {
    ctx.fillStyle = layer.background
    const bw = maxW + pad * 2
    const bh = totalH + pad * 2
    roundRect(ctx, -bw / 2, -bh / 2, bw, bh, 10)
    ctx.fill()
  }
  ctx.fillStyle = layer.color
  if (layer.stroke && layer.strokeWidth) {
    ctx.strokeStyle = layer.stroke
    ctx.lineWidth = layer.strokeWidth
    for (let i = 0; i < lines.length; i++) {
      const y = -totalH / 2 + lineH * i + lineH / 2
      ctx.strokeText(lines[i], 0, y)
    }
  }
  for (let i = 0; i < lines.length; i++) {
    const y = -totalH / 2 + lineH * i + lineH / 2
    ctx.fillText(lines[i], 0, y)
  }
}

function drawShapeLayer(ctx: CanvasRenderingContext2D, layer: ShapeLayer) {
  const w = layer.width
  const h = layer.height
  ctx.beginPath()
  if (layer.shape === 'ellipse') {
    ctx.ellipse(0, 0, w / 2, h / 2, 0, 0, Math.PI * 2)
  } else {
    roundRect(ctx, -w / 2, -h / 2, w, h, layer.radius)
  }
  if (layer.fill && layer.fill !== 'transparent') {
    ctx.fillStyle = layer.fill
    ctx.fill()
  }
  if (layer.stroke && layer.stroke !== 'transparent' && layer.strokeWidth > 0) {
    ctx.strokeStyle = layer.stroke
    ctx.lineWidth = layer.strokeWidth
    ctx.stroke()
  }
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const rr = Math.min(r, w / 2, h / 2)
  ctx.beginPath()
  ctx.moveTo(x + rr, y)
  ctx.arcTo(x + w, y, x + w, y + h, rr)
  ctx.arcTo(x + w, y + h, x, y + h, rr)
  ctx.arcTo(x, y + h, x, y, rr)
  ctx.arcTo(x, y, x + w, y, rr)
  ctx.closePath()
}

function drawPlaceholder(ctx: CanvasRenderingContext2D, w: number, h: number, name: string) {
  ctx.fillStyle = '#1a2230'
  ctx.fillRect(-w / 2, -h / 2, w, h)
  ctx.fillStyle = '#7b8796'
  ctx.font = '600 28px Inter, sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(name, 0, 0)
}

interface Box { cx: number; cy: number; w: number; h: number; rotation: number }

function getLayerBox(layer: Layer, compW: number, compH: number, time: number): Box {
  const t = resolveLayerTransform(layer, time)
  let w = 400
  let h = 120
  if (layer.type === 'video' || layer.type === 'image') { w = compW * 0.6; h = compH * 0.6 }
  if (layer.type === 'text') {
    const lines = layer.text.split('\n')
    w = Math.max(120, Math.max(...lines.map((l) => l.length)) * layer.fontSize * 0.58 + (layer.padding ?? 0) * 2)
    h = Math.max(60, lines.length * layer.fontSize * layer.lineHeight + (layer.padding ?? 0) * 2)
  }
  if (layer.type === 'shape') { w = layer.width; h = layer.height }
  return { cx: compW / 2 + t.x, cy: compH / 2 + t.y, w: w * t.scale, h: h * t.scale, rotation: t.rotation }
}

function pointInBox(x: number, y: number, box: Box) {
  // ignore rotation for hit test (good enough)
  return x >= box.cx - box.w / 2 && x <= box.cx + box.w / 2 && y >= box.cy - box.h / 2 && y <= box.cy + box.h / 2
}

function hitHandle(x: number, y: number, box: Box): 'nw' | 'ne' | 'sw' | 'se' | null {
  const hs = 10
  const corners: Array<['nw' | 'ne' | 'sw' | 'se', number, number]> = [
    ['nw', box.cx - box.w / 2, box.cy - box.h / 2],
    ['ne', box.cx + box.w / 2, box.cy - box.h / 2],
    ['sw', box.cx - box.w / 2, box.cy + box.h / 2],
    ['se', box.cx + box.w / 2, box.cy + box.h / 2],
  ]
  for (const [name, cx, cy] of corners) {
    if (Math.abs(x - cx) <= hs && Math.abs(y - cy) <= hs) return name
  }
  return null
}

function drawSelection(ctx: CanvasRenderingContext2D, layer: Layer, time: number, compW: number, compH: number) {
  const box = getLayerBox(layer, compW, compH, time)
  ctx.save()
  ctx.translate(box.cx, box.cy)
  ctx.rotate((box.rotation * Math.PI) / 180)
  ctx.strokeStyle = '#a855f7'
  ctx.lineWidth = 2
  ctx.setLineDash([6, 4])
  ctx.strokeRect(-box.w / 2, -box.h / 2, box.w, box.h)
  ctx.setLineDash([])
  ctx.fillStyle = '#8b5cf6'
  const corners = [
    [-box.w / 2, -box.h / 2],
    [box.w / 2, -box.h / 2],
    [-box.w / 2, box.h / 2],
    [box.w / 2, box.h / 2],
  ]
  for (const [x, y] of corners) {
    ctx.fillRect(x - 6, y - 6, 12, 12)
    ctx.strokeStyle = '#0e1117'
    ctx.lineWidth = 1
    ctx.strokeRect(x - 6, y - 6, 12, 12)
  }
  ctx.restore()
}

