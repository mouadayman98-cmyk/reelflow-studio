import { create } from 'zustand'
import { uid } from '@/lib/utils'
import type {
  AspectRatio,
  Composition,
  Layer,
  TextLayer,
  VideoLayer,
  AudioLayer,
  ImageLayer,
  ShapeLayer,
  TrackKind,
  TransitionType,
} from '@/engine/types'
import { ASPECT_PRESETS } from '@/engine/types'
import { computeCompositionDuration, duplicateLayer, getLayerEnd, splitLayerAtTime } from '@/engine/composition'

export type ToolTab = 'media' | 'text' | 'audio' | 'transitions' | 'effects' | 'ai'

interface HistorySnapshot {
  composition: Composition
  selectedLayerId: string | null
}

interface EditorState {
  composition: Composition
  selectedLayerId: string | null
  currentTime: number
  playing: boolean
  loop: boolean
  timelineZoom: number // px per second
  activeTool: ToolTab
  showAiSettings: boolean
  aspectRatio: AspectRatio
  history: HistorySnapshot[]
  future: HistorySnapshot[]

  // playback
  setCurrentTime: (t: number) => void
  setPlaying: (p: boolean) => void
  togglePlay: () => void
  toggleLoop: () => void
  setTimelineZoom: (z: number) => void

  // ui
  setActiveTool: (t: ToolTab) => void
  setShowAiSettings: (v: boolean) => void
  selectLayer: (id: string | null) => void

  // composition
  setCompositionName: (name: string) => void
  setAspectRatio: (ratio: AspectRatio) => void
  setBackground: (color: string) => void
  loadComposition: (composition: Composition) => void
  resetProject: () => void

  // layers
  addLayer: (layer: Layer) => void
  addTextLayer: (partial?: Partial<TextLayer>) => void
  addShapeLayer: (partial?: Partial<ShapeLayer>) => void
  addMediaLayer: (kind: 'video' | 'image' | 'audio', src: string, name: string, duration?: number) => void
  updateLayer: (id: string, patch: Partial<Layer>) => void
  updateLayerTransform: (id: string, patch: Partial<Layer['transform']>) => void
  removeLayer: (id: string) => void
  duplicateSelected: () => void
  splitSelectedAtPlayhead: () => void
  moveLayer: (id: string, start: number) => void
  trimLayer: (id: string, edge: 'start' | 'end', newTime: number) => void
  setLayerTransition: (id: string, position: 'in' | 'out', type: TransitionType | null) => void
  reorderLayer: (id: string, direction: 'up' | 'down') => void

  // history
  pushHistory: () => void
  undo: () => void
  redo: () => void

  // helpers
  getSelectedLayer: () => Layer | null
}

function defaultTransform() {
  return { x: 0, y: 0, scale: 1, rotation: 0, opacity: 1 }
}

function makeDemoComposition(): Composition {
  const video: VideoLayer = {
    id: uid('vid'),
    type: 'video',
    name: 'Clip dÃ©mo',
    track: 'video',
    src: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
    start: 0,
    duration: 8,
    trimStart: 0,
    trimEnd: 0,
    transform: defaultTransform(),
    volume: 0.8,
    muted: false,
    playbackRate: 1,
    fit: 'cover',
    transitionIn: { id: uid('tr'), type: 'cross-dissolve', duration: 0.8 },
  }
  const image: ImageLayer = {
    id: uid('img'),
    type: 'image',
    name: 'Image ambiance',
    track: 'video',
    src: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1600&q=80',
    start: 7.2,
    duration: 6,
    trimStart: 0,
    trimEnd: 0,
    transform: defaultTransform(),
    fit: 'cover',
    transitionIn: { id: uid('tr'), type: 'wipe-left', duration: 0.9 },
  }
  const text: TextLayer = {
    id: uid('txt'),
    type: 'text',
    name: 'Titre principal',
    track: 'text',
    text: 'SmartStudio AI',
    start: 0.6,
    duration: 5,
    trimStart: 0,
    trimEnd: 0,
    transform: { x: 0, y: -180, scale: 1, rotation: 0, opacity: 1 },
    fontFamily: 'Inter, ui-sans-serif, system-ui, sans-serif',
    fontSize: 72,
    fontWeight: 800,
    color: '#f8fafc',
    background: 'rgba(0,0,0,0.0)',
    align: 'center',
    lineHeight: 1.1,
    letterSpacing: -1,
    stroke: '#0e1117',
    strokeWidth: 0,
    padding: 16,
  }
  const subtitle: TextLayer = {
    id: uid('txt'),
    type: 'text',
    name: 'Sous-titre',
    track: 'text',
    text: 'Votre studio vidÃ©o web, boostÃ© par lâ€™IA.',
    start: 1.4,
    duration: 4.5,
    trimStart: 0,
    trimEnd: 0,
    transform: { x: 0, y: -90, scale: 1, rotation: 0, opacity: 1 },
    fontFamily: 'Inter, ui-sans-serif, system-ui, sans-serif',
    fontSize: 32,
    fontWeight: 500,
    color: '#ddd6fe',
    background: 'rgba(0,0,0,0.0)',
    align: 'center',
    lineHeight: 1.2,
    letterSpacing: 0,
    padding: 8,
  }
  const audio: AudioLayer = {
    id: uid('aud'),
    type: 'audio',
    name: 'Ambiance (muet par dÃ©faut)',
    track: 'audio',
    src: '',
    start: 0,
    duration: 13,
    trimStart: 0,
    trimEnd: 0,
    transform: defaultTransform(),
    volume: 0.6,
    muted: true,
    playbackRate: 1,
  }
  const shape: ShapeLayer = {
    id: uid('shp'),
    type: 'shape',
    name: 'Badge accent',
    track: 'sticker',
    shape: 'rect',
    start: 0.6,
    duration: 5,
    trimStart: 0,
    trimEnd: 0,
    transform: { x: -420, y: 240, scale: 1, rotation: 0, opacity: 0.9 },
    fill: '#8b5cf6',
    stroke: '#a855f7',
    strokeWidth: 0,
    radius: 18,
    width: 220,
    height: 56,
  }
  const badgeText: TextLayer = {
    id: uid('txt'),
    type: 'text',
    name: 'Badge texte',
    track: 'text',
    text: 'NOUVEAU',
    start: 0.6,
    duration: 5,
    trimStart: 0,
    trimEnd: 0,
    transform: { x: -420, y: 240, scale: 1, rotation: 0, opacity: 1 },
    fontFamily: 'Inter, ui-sans-serif, system-ui, sans-serif',
    fontSize: 24,
    fontWeight: 800,
    color: '#1e1033',
    background: 'transparent',
    align: 'center',
    lineHeight: 1,
    letterSpacing: 2,
    padding: 0,
  }

  return {
    id: uid('comp'),
    name: 'Ma composition',
    width: 1280,
    height: 720,
    fps: 30,
    duration: 14,
    background: '#0b0f14',
    layers: [video, image, shape, badgeText, text, subtitle, audio],
  }
}

function emptyComposition(name = 'Nouveau projet'): Composition {
  return {
    id: uid('comp'),
    name,
    width: 1280,
    height: 720,
    fps: 30,
    duration: 15,
    background: '#09090b',
    layers: [],
  }
}

export const useEditorStore = create<EditorState>((set, get) => ({
  composition: makeDemoComposition(),
  selectedLayerId: null,
  currentTime: 0,
  playing: false,
  loop: false,
  timelineZoom: 80,
  activeTool: 'media',
  showAiSettings: false,
  aspectRatio: '16:9',
  history: [],
  future: [],

  setCurrentTime: (t) =>
    set((s) => ({ currentTime: Math.max(0, Math.min(t, s.composition.duration)) })),
  setPlaying: (playing) => set({ playing }),
  togglePlay: () => set((s) => ({ playing: !s.playing })),
  toggleLoop: () => set((s) => ({ loop: !s.loop })),
  setTimelineZoom: (z) => set({ timelineZoom: Math.min(240, Math.max(20, z)) }),

  setActiveTool: (activeTool) => set({ activeTool }),
  setShowAiSettings: (showAiSettings) => set({ showAiSettings }),
  selectLayer: (selectedLayerId) => set({ selectedLayerId }),

  pushHistory: () => {
    const { composition, selectedLayerId, history } = get()
    const snapshot: HistorySnapshot = {
      composition: JSON.parse(JSON.stringify(composition)),
      selectedLayerId,
    }
    set({ history: [...history.slice(-40), snapshot], future: [] })
  },
  undo: () => {
    const { history, future, composition, selectedLayerId } = get()
    if (history.length === 0) return
    const prev = history[history.length - 1]
    const current: HistorySnapshot = { composition: JSON.parse(JSON.stringify(composition)), selectedLayerId }
    set({
      composition: prev.composition,
      selectedLayerId: prev.selectedLayerId,
      history: history.slice(0, -1),
      future: [current, ...future],
    })
  },
  redo: () => {
    const { history, future, composition, selectedLayerId } = get()
    if (future.length === 0) return
    const next = future[0]
    const current: HistorySnapshot = { composition: JSON.parse(JSON.stringify(composition)), selectedLayerId }
    set({
      composition: next.composition,
      selectedLayerId: next.selectedLayerId,
      history: [...history, current],
      future: future.slice(1),
    })
  },

  setCompositionName: (name) =>
    set((s) => ({ composition: { ...s.composition, name } })),
  setBackground: (color) =>
    set((s) => ({ composition: { ...s.composition, background: color } })),
  loadComposition: (composition) => {
    const ratio: AspectRatio = composition.width === composition.height ? '1:1' : composition.height > composition.width ? '9:16' : '16:9'
    set({
      composition,
      aspectRatio: ratio,
      selectedLayerId: null,
      currentTime: 0,
      playing: false,
      history: [],
      future: [],
    })
  },
  resetProject: () => {
    set({
      composition: emptyComposition('Nouveau projet'),
      aspectRatio: '16:9',
      selectedLayerId: null,
      currentTime: 0,
      playing: false,
      history: [],
      future: [],
    })
  },

  setAspectRatio: (ratio) => {
    const size = ASPECT_PRESETS[ratio]
    get().pushHistory()
    set((s) => ({
      aspectRatio: ratio,
      composition: { ...s.composition, width: size.width, height: size.height },
    }))
  },

  addLayer: (layer) => {
    get().pushHistory()
    set((s) => {
      const layers = [...s.composition.layers, layer]
      return {
        composition: {
          ...s.composition,
          layers,
          duration: Math.max(s.composition.duration, computeCompositionDuration(layers, s.composition.duration)),
        },
        selectedLayerId: layer.id,
      }
    })
  },

  addTextLayer: (partial) => {
    const t = get().currentTime
    const layer: TextLayer = {
      id: uid('txt'),
      type: 'text',
      name: 'Texte',
      track: 'text',
      text: 'Nouveau texte',
      start: t,
      duration: 4,
      trimStart: 0,
      trimEnd: 0,
      transform: { x: 0, y: 0, scale: 1, rotation: 0, opacity: 1 },
      fontFamily: 'Inter, ui-sans-serif, system-ui, sans-serif',
      fontSize: 56,
      fontWeight: 700,
      color: '#ffffff',
      background: 'transparent',
      align: 'center',
      lineHeight: 1.15,
      letterSpacing: 0,
      padding: 8,
      ...partial,
    }
    get().addLayer(layer)
  },

  addShapeLayer: (partial) => {
    const t = get().currentTime
    const layer: ShapeLayer = {
      id: uid('shp'),
      type: 'shape',
      name: 'Forme',
      track: 'sticker',
      shape: 'rect',
      start: t,
      duration: 4,
      trimStart: 0,
      trimEnd: 0,
      transform: { x: 0, y: 0, scale: 1, rotation: 0, opacity: 1 },
      fill: '#8b5cf6',
      stroke: 'transparent',
      strokeWidth: 0,
      radius: 16,
      width: 320,
      height: 180,
      ...partial,
    }
    get().addLayer(layer)
  },

  addMediaLayer: (kind, src, name, duration) => {
    const t = get().currentTime
    if (kind === 'audio') {
      const layer: AudioLayer = {
        id: uid('aud'),
        type: 'audio',
        name,
        track: 'audio',
        src,
        start: t,
        duration: duration ?? 10,
        trimStart: 0,
        trimEnd: 0,
        transform: defaultTransform(),
        volume: 1,
        muted: false,
        playbackRate: 1,
      }
      get().addLayer(layer)
      return
    }
    if (kind === 'image') {
      const layer: ImageLayer = {
        id: uid('img'),
        type: 'image',
        name,
        track: 'video',
        src,
        start: t,
        duration: duration ?? 5,
        trimStart: 0,
        trimEnd: 0,
        transform: defaultTransform(),
        fit: 'cover',
      }
      get().addLayer(layer)
      return
    }
    const layer: VideoLayer = {
      id: uid('vid'),
      type: 'video',
      name,
      track: 'video',
      src,
      start: t,
      duration: duration ?? 8,
      trimStart: 0,
      trimEnd: 0,
      transform: defaultTransform(),
      volume: 1,
      muted: false,
      playbackRate: 1,
      fit: 'cover',
    }
    get().addLayer(layer)
  },

  updateLayer: (id, patch) => {
    get().pushHistory()
    set((s) => {
      const layers = s.composition.layers.map((l) => (l.id === id ? ({ ...l, ...patch } as Layer) : l))
      return {
        composition: {
          ...s.composition,
          layers,
          duration: Math.max(s.composition.duration, computeCompositionDuration(layers, s.composition.duration)),
        },
      }
    })
  },

  updateLayerTransform: (id, patch) => {
    // no history spam for drag; caller can pushHistory on pointer down
    set((s) => ({
      composition: {
        ...s.composition,
        layers: s.composition.layers.map((l) =>
          l.id === id ? ({ ...l, transform: { ...l.transform, ...patch } } as Layer) : l,
        ),
      },
    }))
  },

  removeLayer: (id) => {
    get().pushHistory()
    set((s) => {
      const layers = s.composition.layers.filter((l) => l.id !== id)
      return {
        composition: { ...s.composition, layers },
        selectedLayerId: s.selectedLayerId === id ? null : s.selectedLayerId,
      }
    })
  },

  duplicateSelected: () => {
    const { selectedLayerId, composition } = get()
    if (!selectedLayerId) return
    const layer = composition.layers.find((l) => l.id === selectedLayerId)
    if (!layer) return
    get().addLayer(duplicateLayer(layer))
  },

  splitSelectedAtPlayhead: () => {
    const { selectedLayerId, composition, currentTime } = get()
    if (!selectedLayerId) return
    const layer = composition.layers.find((l) => l.id === selectedLayerId)
    if (!layer) return
    const parts = splitLayerAtTime(layer, currentTime)
    if (!parts) return
    get().pushHistory()
    set((s) => ({
      composition: {
        ...s.composition,
        layers: s.composition.layers.flatMap((l) => (l.id === layer.id ? parts : [l])),
      },
      selectedLayerId: parts[1].id,
    }))
  },

  moveLayer: (id, start) => {
    set((s) => {
      const layers = s.composition.layers.map((l) => (l.id === id ? ({ ...l, start: Math.max(0, start) } as Layer) : l))
      return {
        composition: {
          ...s.composition,
          layers,
          duration: Math.max(s.composition.duration, computeCompositionDuration(layers, s.composition.duration)),
        },
      }
    })
  },

  trimLayer: (id, edge, newTime) => {
    set((s) => {
      const layers = s.composition.layers.map((l) => {
        if (l.id !== id) return l
        if (edge === 'start') {
          const end = getLayerEnd(l)
          const nextStart = Math.min(newTime, end - 0.2)
          const delta = nextStart - l.start
          return { ...l, start: nextStart, duration: l.duration - delta, trimStart: l.trimStart + Math.max(0, delta) } as Layer
        }
        const nextEnd = Math.max(newTime, l.start + 0.2)
        return { ...l, duration: nextEnd - l.start } as Layer
      })
      return { composition: { ...s.composition, layers } }
    })
  },

  setLayerTransition: (id, position, type) => {
    get().pushHistory()
    set((s) => ({
      composition: {
        ...s.composition,
        layers: s.composition.layers.map((l) => {
          if (l.id !== id) return l
          const transition = type ? { id: uid('tr'), type, duration: 0.8 } : undefined
          if (position === 'in') return { ...l, transitionIn: transition } as Layer
          return { ...l, transitionOut: transition } as Layer
        }),
      },
    }))
  },

  reorderLayer: (id, direction) => {
    get().pushHistory()
    set((s) => {
      const layers = [...s.composition.layers]
      const idx = layers.findIndex((l) => l.id === id)
      if (idx < 0) return s
      const swapWith = direction === 'up' ? idx + 1 : idx - 1
      if (swapWith < 0 || swapWith >= layers.length) return s
      const tmp = layers[idx]
      layers[idx] = layers[swapWith]
      layers[swapWith] = tmp
      return { composition: { ...s.composition, layers } }
    })
  },

  getSelectedLayer: () => {
    const { selectedLayerId, composition } = get()
    if (!selectedLayerId) return null
    return composition.layers.find((l) => l.id === selectedLayerId) ?? null
  },
}))

