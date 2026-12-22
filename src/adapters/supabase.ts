import { supabase } from '@/lib/supabase'
import type { Composition } from '@/engine/types'

export type ProjectRow = {
  id: string
  user_id: string
  title: string
  aspect_ratio: '16:9' | '9:16' | '1:1'
  thumbnail_url: string | null
  updated_at: string
  created_at: string
}

export async function listProjects() {
  return supabase.from('projects').select('*').order('updated_at', { ascending: false })
}

export async function createProject(userId: string, title: string, aspect: '16:9' | '9:16' | '1:1', draft: Composition) {
  const { data: project, error } = await supabase
    .from('projects')
    .insert({ user_id: userId, title, aspect_ratio: aspect })
    .select('*')
    .single()
  if (error || !project) return { project: null, error }
  const { error: cErr } = await supabase.from('compositions').insert({
    project_id: (project as ProjectRow).id,
    user_id: userId,
    draft_json: draft,
  })
  return { project: project as ProjectRow, error: cErr }
}

export async function renameProject(id: string, title: string) {
  return supabase.from('projects').update({ title, updated_at: new Date().toISOString() }).eq('id', id)
}

export async function deleteProject(id: string) {
  return supabase.from('projects').delete().eq('id', id)
}

export async function getProject(id: string) {
  return supabase.from('projects').select('*').eq('id', id).single()
}

export async function loadComposition(projectId: string) {
  return supabase.from('compositions').select('*').eq('project_id', projectId).maybeSingle()
}

export async function saveComposition(projectId: string, userId: string, draft: Composition) {
  const now = new Date().toISOString()
  const aspect = draft.width === draft.height ? '1:1' : draft.height > draft.width ? '9:16' : '16:9'
  const comp = await supabase.from('compositions').upsert({
    project_id: projectId,
    user_id: userId,
    draft_json: draft,
    updated_at: now,
  }, { onConflict: 'project_id' })
  const proj = await supabase.from('projects').update({ title: draft.name, aspect_ratio: aspect, updated_at: now }).eq('id', projectId)
  return { compError: comp.error, projError: proj.error }
}

export async function uploadAsset(userId: string, projectId: string, file: File) {
  const ext = file.name.split('.').pop() || 'bin'
  const path = `${userId}/${projectId}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`
  const up = await supabase.storage.from('reelflow-media').upload(path, file, { upsert: false, cacheControl: '3600' })
  if (up.error) return { error: up.error, url: null, path: null }
  const { data } = supabase.storage.from('reelflow-media').getPublicUrl(path)
  return { error: null, url: data.publicUrl, path }
}

export async function registerAsset(row: { user_id: string; project_id: string; name: string; type: 'video'|'audio'|'image'; url: string; storage_path: string; duration: number | null; size: number | null }) {
  return supabase.from('assets').insert(row).select('*').single()
}

export async function listAssets(projectId: string) {
  return supabase.from('assets').select('*').eq('project_id', projectId).order('created_at', { ascending: false })
}
