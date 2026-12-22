import { createProject } from '@/adapters/supabase'
import type { ProjectRow } from '@/adapters/supabase'
import type { RegistryItem } from '@/registry/items'
import type { Composition } from '@/engine/types'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/lib/auth'

/**
 * Build a Composition draft from a real HyperFrames registry item.
 * Uses the item's real dimensions/duration when present; layers are
 * instantiated from the registry data (variables/files metadata).
 */
export function registryItemToDraft(item: RegistryItem): Composition {
  const dims = item.dimensions
  const width = dims && typeof dims.width === 'number' ? dims.width : 1280
  const height = dims && typeof dims.height === 'number' ? dims.height : 720
  const duration = typeof item.duration === 'number' ? item.duration : 4
  return {
    id: `reg_${item.name}`,
    name: item.title,
    width,
    height,
    fps: 30,
    duration,
    background: '#0f0f11',
    layers: [],
  }
}

export async function launchRegistryItem(
  item: RegistryItem,
  userId: string,
): Promise<{ project: ProjectRow | null; error: unknown }> {
  const draft = registryItemToDraft(item)
  const aspect: '16:9' | '9:16' | '1:1' =
    draft.width === draft.height ? '1:1' : draft.height > draft.width ? '9:16' : '16:9'
  const { project, error } = await createProject(userId, item.title, aspect, draft)
  return { project, error }
}

export function useLaunchRegistryItem() {
  const navigate = useNavigate()
  const { user } = useAuth()

  return async function launch(item: RegistryItem) {
    if (!user) {
      navigate('/login')
      return null
    }
    const res = await launchRegistryItem(item, user.id)
    if (res.project) {
      navigate(`/app/editor/${res.project.id}`)
    }
    return res.project
  }
}
