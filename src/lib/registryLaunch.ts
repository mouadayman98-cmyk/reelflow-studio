import { createProject } from '@/adapters/supabase'
import type { ProjectRow } from '@/adapters/supabase'
import type { RegistryItem } from '@/registry/items'
import type { Composition, Layer, TransitionType } from '@/engine/types'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/lib/auth'
import { uid } from '@/lib/utils'
import { pickVideo } from '@/lib/mediaAssets'

const SHADER_NAMES = new Set<string>([
  'cross-dissolve','wipe-left','wipe-right','zoom-in','zoom-out','glitch','flash',
  'domain-warp','ridged-burn','whip-pan','sdf-iris','ripple-waves','gravitational-lens',
  'cinematic-zoom','chromatic-split','swirl-vortex','thermal-distortion','flash-through-white','cross-warp-morph','light-leak',
])

function makeDemoLayers(item: RegistryItem): Layer[] {
  const videoSrc = pickVideo(item.name.length)
  const base: Layer = {
    id: uid('vid'),
    type: 'video',
    name: item.title,
    track: 'video',
    src: videoSrc,
    start: 0,
    duration: typeof item.duration === 'number' ? Math.max(item.duration, 6) : 8,
    trimStart: 0,
    trimEnd: 0,
    transform: { x: 0, y: 0, scale: 1, rotation: 0, opacity: 1 },
    volume: 0.8,
    muted: false,
    playbackRate: 1,
    fit: 'cover',
    transitionIn: SHADER_NAMES.has(item.name)
      ? { id: uid('tr'), type: item.name as TransitionType, duration: 0.8 }
      : { id: uid('tr'), type: 'cross-dissolve', duration: 0.6 },
  }
  const title: Layer = {
    id: uid('txt'),
    type: 'text',
    name: `${item.title} caption`,
    track: 'text',
    text: item.title,
    start: 0.4,
    duration: 4,
    trimStart: 0,
    trimEnd: 0,
    transform: { x: 0, y: -180, scale: 1, rotation: 0, opacity: 1 },
    fontFamily: 'Inter, ui-sans-serif, system-ui, sans-serif',
    fontSize: 64,
    fontWeight: 800,
    color: '#ffffff',
    background: 'transparent',
    align: 'center',
    lineHeight: 1.1,
    letterSpacing: -1,
    padding: 12,
  }
  return [base, title]
}

/**
 * Build a Composition draft from a real HyperFrames registry item.
 * Uses the item's real dimensions/duration when present; mounts demo layers
 * (real public MP4 + title layer) so the timeline is ready.
 */
export function registryItemToDraft(item: RegistryItem, extraLayers?: Layer[]): Composition {
  const dims = item.dimensions
  const width = dims && typeof dims.width === 'number' ? dims.width : 1280
  const height = dims && typeof dims.height === 'number' ? dims.height : 720
  const duration = typeof item.duration === 'number' ? Math.max(item.duration, 6) : 8
  return {
    id: `reg_${item.name}`,
    name: item.title,
    width,
    height,
    fps: 30,
    duration,
    background: '#0f0f11',
    layers: extraLayers ?? makeDemoLayers(item),
  }
}

export async function createProjectFromDraft(
  userId: string,
  title: string,
  draft: Composition,
): Promise<{ project: ProjectRow | null; error: unknown }> {
  const aspect: '16:9' | '9:16' | '1:1' =
    draft.width === draft.height ? '1:1' : draft.height > draft.width ? '9:16' : '16:9'
  const { project, error } = await createProject(userId, title, aspect, draft)
  return { project, error }
}

export async function launchRegistryItem(
  item: RegistryItem,
  userId: string,
): Promise<{ project: ProjectRow | null; error: unknown }> {
  const draft = registryItemToDraft(item)
  return createProjectFromDraft(userId, item.title, draft)
}

export function useLaunchRegistryItem() {
  const navigate = useNavigate()
  const { user } = useAuth()

  return async function launch(item: RegistryItem, extraLayers?: Layer[]) {
    if (!user) {
      navigate('/login')
      return null
    }
    const draft = registryItemToDraft(item, extraLayers)
    const res = await createProjectFromDraft(user.id, item.title, draft)
    if (res.project) {
      navigate(`/app/editor/${res.project.id}`)
    }
    return res.project
  }
}

export function useLaunchDraft() {
  const navigate = useNavigate()
  const { user } = useAuth()

  return async function launchDraft(title: string, draft: Composition) {
    if (!user) {
      navigate('/login')
      return null
    }
    const res = await createProjectFromDraft(user.id, title, draft)
    if (res.project) {
      navigate(`/app/editor/${res.project.id}`)
    }
    return res.project
  }
}
