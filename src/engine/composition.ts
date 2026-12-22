import type { Composition, Layer, TrackKind } from './types'
import { resolveTransformAtTime } from './keyframes'

export function getLayerEnd(layer: Layer): number {
  return layer.start + layer.duration
}

export function isLayerActiveAt(layer: Layer, time: number): boolean {
  return time >= layer.start && time < getLayerEnd(layer)
}

export function getActiveLayers(composition: Composition, time: number): Layer[] {
  return composition.layers
    .filter((l) => !l.hidden && isLayerActiveAt(l, time))
    .sort((a, b) => trackOrder(a.track) - trackOrder(b.track))
}

export function trackOrder(track: TrackKind): number {
  switch (track) {
    case 'video':
      return 0
    case 'sticker':
      return 1
    case 'text':
      return 2
    case 'audio':
      return 3
    default:
      return 10
  }
}

export function getLayersByTrack(layers: Layer[], track: TrackKind): Layer[] {
  return layers.filter((l) => l.track === track).sort((a, b) => a.start - b.start)
}

export function computeCompositionDuration(layers: Layer[], fallback = 10): number {
  if (layers.length === 0) return fallback
  return Math.max(fallback, ...layers.map((l) => getLayerEnd(l)))
}

export function resolveLayerTransform(layer: Layer, time: number) {
  return resolveTransformAtTime(layer.transform, layer.keyframes, time)
}

export function getLayerLocalTime(layer: Layer, compositionTime: number): number {
  const local = compositionTime - layer.start + layer.trimStart
  return Math.max(0, local)
}

export function snapTime(time: number, step: number): number {
  if (step <= 0) return time
  return Math.round(time / step) * step
}

export function clampLayerToComposition(layer: Layer, compDuration: number): Layer {
  const start = Math.max(0, layer.start)
  const maxDuration = Math.max(0.1, compDuration - start)
  const duration = Math.min(layer.duration, maxDuration)
  return { ...layer, start, duration }
}

export function splitLayerAtTime(layer: Layer, time: number): [Layer, Layer] | null {
  if (time <= layer.start + 0.05 || time >= getLayerEnd(layer) - 0.05) return null
  const offset = time - layer.start
  const left: Layer = { ...layer, duration: offset }
  const right: Layer = {
    ...layer,
    id: `${layer.id}_split_${Math.random().toString(36).slice(2, 7)}`,
    start: time,
    duration: layer.duration - offset,
    trimStart: layer.trimStart + offset,
    transitionIn: undefined,
  }
  return [left, right]
}

export function duplicateLayer(layer: Layer): Layer {
  return {
    ...layer,
    id: `${layer.type}_${Math.random().toString(36).slice(2, 9)}`,
    name: `${layer.name} (copie)`,
    start: layer.start + 0.25,
  }
}
