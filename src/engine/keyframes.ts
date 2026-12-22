import type { EasingName, Keyframe, KeyframeTracks, Transform } from './types'

export function ease(name: EasingName, t: number): number {
  const x = Math.min(1, Math.max(0, t))
  switch (name) {
    case 'linear':
      return x
    case 'easeIn':
      return x * x
    case 'easeOut':
      return 1 - (1 - x) * (1 - x)
    case 'easeInOut':
      return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2
    default:
      return x
  }
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t
}

export function sampleKeyframes(
  keyframes: Keyframe<number>[] | undefined,
  time: number,
  fallback: number,
): number {
  if (!keyframes || keyframes.length === 0) return fallback
  const sorted = [...keyframes].sort((a, b) => a.time - b.time)
  if (time <= sorted[0].time) return sorted[0].value
  if (time >= sorted[sorted.length - 1].time) return sorted[sorted.length - 1].value
  for (let i = 0; i < sorted.length - 1; i++) {
    const a = sorted[i]
    const b = sorted[i + 1]
    if (time >= a.time && time <= b.time) {
      const span = b.time - a.time || 1
      const local = (time - a.time) / span
      return lerp(a.value, b.value, ease(b.easing ?? 'linear', local))
    }
  }
  return fallback
}

export function resolveTransformAtTime(
  base: Transform,
  tracks: KeyframeTracks | undefined,
  time: number,
): Transform {
  return {
    x: sampleKeyframes(tracks?.x, time, base.x),
    y: sampleKeyframes(tracks?.y, time, base.y),
    scale: sampleKeyframes(tracks?.scale, time, base.scale),
    rotation: sampleKeyframes(tracks?.rotation, time, base.rotation),
    opacity: sampleKeyframes(tracks?.opacity, time, base.opacity),
  }
}

export function upsertKeyframe(
  tracks: KeyframeTracks,
  prop: keyof KeyframeTracks,
  kf: Keyframe<number>,
): KeyframeTracks {
  const list = [...(tracks[prop] ?? [])]
  const idx = list.findIndex((k) => Math.abs(k.time - kf.time) < 0.001)
  if (idx >= 0) list[idx] = kf
  else list.push(kf)
  list.sort((a, b) => a.time - b.time)
  return { ...tracks, [prop]: list }
}
