export type LayerType = 'video' | 'audio' | 'text' | 'image' | 'shape'

export type TrackKind = 'video' | 'audio' | 'text' | 'sticker'

export type AspectRatio = '16:9' | '9:16' | '1:1'

export interface Vec2 {
  x: number
  y: number
}

export interface Size {
  width: number
  height: number
}

export interface Transform {
  x: number
  y: number
  scale: number
  rotation: number // degrees
  opacity: number // 0..1
}

export type EasingName = 'linear' | 'easeIn' | 'easeOut' | 'easeInOut'

export interface Keyframe<T = number> {
  id: string
  time: number // seconds, relative to composition
  value: T
  easing: EasingName
}

export interface KeyframeTracks {
  x?: Keyframe<number>[]
  y?: Keyframe<number>[]
  scale?: Keyframe<number>[]
  rotation?: Keyframe<number>[]
  opacity?: Keyframe<number>[]
}

export interface Transition {
  id: string
  type: TransitionType
  duration: number // seconds
}

export type TransitionType =
  | 'cross-dissolve'
  | 'wipe-left'
  | 'wipe-right'
  | 'zoom-in'
  | 'zoom-out'
  | 'glitch'
  | 'flash'
  // Real HyperFrames shader transition names (packages/shader-transitions registry)
  | 'domain-warp'
  | 'ridged-burn'
  | 'whip-pan'
  | 'sdf-iris'
  | 'ripple-waves'
  | 'gravitational-lens'
  | 'cinematic-zoom'
  | 'chromatic-split'
  | 'swirl-vortex'
  | 'thermal-distortion'
  | 'flash-through-white'
  | 'cross-warp-morph'
  | 'light-leak'

export interface BaseLayer {
  id: string
  type: LayerType
  name: string
  track: TrackKind
  start: number // seconds on timeline
  duration: number // seconds
  trimStart: number // source trim in
  trimEnd: number // source trim out
  transform: Transform
  keyframes?: KeyframeTracks
  transitionIn?: Transition
  transitionOut?: Transition
  locked?: boolean
  hidden?: boolean
}

export interface VideoLayer extends BaseLayer {
  type: 'video'
  src: string
  volume: number // 0..1
  muted: boolean
  playbackRate: number
  fit: 'cover' | 'contain' | 'fill'
}

export interface AudioLayer extends BaseLayer {
  type: 'audio'
  src: string
  volume: number
  muted: boolean
  playbackRate: number
  /** audio has no visual transform but keeps base for consistency */
}

export interface TextLayer extends BaseLayer {
  type: 'text'
  text: string
  fontFamily: string
  fontSize: number
  fontWeight: number
  color: string
  background: string
  align: 'left' | 'center' | 'right'
  lineHeight: number
  letterSpacing: number
  stroke?: string
  strokeWidth?: number
  padding: number
}

export interface ImageLayer extends BaseLayer {
  type: 'image'
  src: string
  fit: 'cover' | 'contain' | 'fill'
}

export interface ShapeLayer extends BaseLayer {
  type: 'shape'
  shape: 'rect' | 'ellipse'
  fill: string
  stroke: string
  strokeWidth: number
  radius: number
  width: number
  height: number
}

export type Layer = VideoLayer | AudioLayer | TextLayer | ImageLayer | ShapeLayer

export interface Composition {
  id: string
  name: string
  width: number
  height: number
  fps: number
  duration: number // seconds
  background: string
  layers: Layer[]
}

export interface ProjectMeta {
  id: string
  name: string
  createdAt: string
  updatedAt: string
}

export interface TimelineMarker {
  id: string
  time: number
  label: string
  color: string
}

export interface PlayerState {
  currentTime: number
  playing: boolean
  loop: boolean
  volume: number
  muted: boolean
  zoom: number // timeline zoom (px per second)
}

export const ASPECT_PRESETS: Record<AspectRatio, Size> = {
  '16:9': { width: 1280, height: 720 },
  '9:16': { width: 720, height: 1280 },
  '1:1': { width: 1080, height: 1080 },
}

export const DEFAULT_COMPOSITION: Composition = {
  id: 'comp_main',
  name: 'Ma composition',
  width: 1280,
  height: 720,
  fps: 30,
  duration: 20,
  background: '#0b0f14',
  layers: [],
}
