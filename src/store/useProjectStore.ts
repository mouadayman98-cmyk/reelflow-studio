import { create } from 'zustand'
import { supabase } from '@/lib/supabase'
import type { DbAsset } from '@/lib/supabase'

interface ProjectState {
  projectId: string | null
  userId: string | null
  assets: DbAsset[]
  assetsLoading: boolean
  saveStatus: 'idle' | 'saving' | 'saved' | 'error'
  setContext: (projectId: string | null, userId: string | null) => void
  setSaveStatus: (s: ProjectState['saveStatus']) => void
  loadAssets: () => Promise<void>
  addAsset: (asset: DbAsset) => void
  removeAsset: (id: string) => Promise<void>
}

export const useProjectStore = create<ProjectState>((set, get) => ({
  projectId: null,
  userId: null,
  assets: [],
  assetsLoading: false,
  saveStatus: 'idle',

  setContext: (projectId, userId) => set({ projectId, userId, assets: [], saveStatus: 'idle' }),
  setSaveStatus: (saveStatus) => set({ saveStatus }),

  loadAssets: async () => {
    const { projectId } = get()
    if (!projectId) return
    set({ assetsLoading: true })
    const { data } = await supabase
      .from('assets')
      .select('*')
      .eq('project_id', projectId)
      .order('created_at', { ascending: false })
    set({ assets: (data as DbAsset[]) || [], assetsLoading: false })
  },

  addAsset: (asset) => set((s) => ({ assets: [asset, ...s.assets] })),

  removeAsset: async (id) => {
    await supabase.from('assets').delete().eq('id', id)
    set((s) => ({ assets: s.assets.filter((a) => a.id !== id) }))
  },
}))
