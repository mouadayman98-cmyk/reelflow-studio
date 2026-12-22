import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Plus, FolderOpen, Trash2, Pencil, LogOut, Clock, LayoutTemplate, Loader2 } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/lib/auth'
import type { DbProject } from '@/lib/supabase'
import { useEditorStore } from '@/store/useEditorStore'
import type { AspectRatio } from '@/engine/types'

function formatDate(iso: string) {
  try {
    return new Date(iso).toLocaleString('fr-FR', { dateStyle: 'medium', timeStyle: 'short' })
  } catch {
    return iso
  }
}

export function DashboardPage() {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()
  const resetProject = useEditorStore((s) => s.resetProject)
  const composition = useEditorStore((s) => s.composition)
  const [projects, setProjects] = useState<DbProject[]>([])
  const [loading, setLoading] = useState(true)
  const [creating, setCreating] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const load = async () => {
    if (!user) return
    setLoading(true)
    setError(null)
    const { data, error: err } = await supabase
      .from('projects')
      .select('*')
      .order('updated_at', { ascending: false })
    if (err) setError(err.message)
    setProjects((data as DbProject[]) || [])
    setLoading(false)
  }

  useEffect(() => { void load() }, [user?.id])

  const createProject = async () => {
    if (!user) return
    setCreating(true)
    setError(null)
    try {
      const title = `Projet ${new Date().toLocaleDateString('fr-FR')}`
      const aspect: AspectRatio = '16:9'
      const { data: project, error: pErr } = await supabase
        .from('projects')
        .insert({ user_id: user.id, title, aspect_ratio: aspect })
        .select('*')
        .single()
      if (pErr) throw pErr
      const proj = project as DbProject

      // seed composition draft
      const base = { ...composition, name: title, id: `comp_${proj.id}` }
      const { error: cErr } = await supabase.from('compositions').insert({
        project_id: proj.id,
        user_id: user.id,
        draft_json: base,
      })
      if (cErr) throw cErr

      resetProject()
      navigate(`/studio/${proj.id}`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur création projet')
    } finally {
      setCreating(false)
    }
  }

  const renameProject = async (p: DbProject) => {
    const next = window.prompt('Nouveau nom du projet :', p.title)
    if (!next || next.trim() === p.title) return
    const { error: err } = await supabase.from('projects').update({ title: next.trim(), updated_at: new Date().toISOString() }).eq('id', p.id)
    if (err) { setError(err.message); return }
    setProjects((prev) => prev.map((x) => (x.id === p.id ? { ...x, title: next.trim() } : x)))
  }

  const deleteProject = async (p: DbProject) => {
    if (!window.confirm(`Supprimer "${p.title}" ? Cette action est irréversible.`)) return
    const { error: err } = await supabase.from('projects').delete().eq('id', p.id)
    if (err) { setError(err.message); return }
    setProjects((prev) => prev.filter((x) => x.id !== p.id))
  }

  return (
    <div className="min-h-full overflow-auto bg-surface-bg text-zinc-100">
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(139,92,246,0.12),transparent_45%)]" />
      <div className="relative mx-auto max-w-7xl px-6 py-8">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-brand/30 bg-brand/10 shadow-glow">
              <svg viewBox="0 0 64 64" className="h-7 w-7" fill="none" aria-hidden="true">
                <defs><linearGradient id="rgDash" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#a855f7"/><stop offset="100%" stopColor="#7c3aed"/></linearGradient></defs>
                <path d="M18 14 L18 50 L28 50 L28 37 L35 50 L47 50 L37 35 C42 32 45 27 45 22 C45 14 40 10 31 10 L18 14 Z M28 18 L31 17 C37 17 39 20 39 24 C39 28 36 31 31 31 L28 31 Z" fill="url(#rgDash)"/>
              </svg>
            </div>
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight">Reel<span className="text-brand">Flow</span></h1>
              <p className="text-xs text-zinc-500">Vos projets vidéo, synchronisés dans le cloud.</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <div className="text-xs text-zinc-400">Connecté</div>
              <div className="text-sm text-zinc-200">{user?.email}</div>
            </div>
            <button onClick={() => void signOut()} className="inline-flex items-center gap-2 rounded-lg border border-surface-border bg-surface-panel px-3 py-2 text-xs text-zinc-300 hover:border-red-500/40 hover:text-red-300">
              <LogOut size={14} /> Déconnexion
            </button>
          </div>
        </header>

        <div className="mb-6 flex items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-white">Mes projets</h2>
            <p className="text-sm text-zinc-500">Créez, reprenez et gérez vos montages.</p>
          </div>
          <button onClick={() => void createProject()} disabled={creating} className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-brand-electric to-brand-glow px-4 py-2.5 text-sm font-semibold text-white hover:brightness-110 disabled:opacity-60">
            {creating ? <Loader2 size={16} className="animate-spin" /> : <Plus size={16} />}
            Nouveau Projet
          </button>
        </div>

        {error && <div className="mb-4 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">{error}</div>}

        {loading ? (
          <div className="flex items-center gap-3 rounded-2xl border border-surface-border bg-surface-panel/60 p-10 text-zinc-400">
            <Loader2 size={18} className="animate-spin text-brand" /> Chargement des projets...
          </div>
        ) : projects.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-surface-border bg-surface-panel/30 p-12 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand/10 text-brand"><FolderOpen size={26} /></div>
            <h3 className="text-lg font-semibold text-white">Aucun projet pour l'instant</h3>
            <p className="mt-2 text-sm text-zinc-500">Créez votre premier projet ReelFlow pour commencer le montage.</p>
            <button onClick={() => void createProject()} className="mt-6 inline-flex items-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-glow">
              <Plus size={16} /> Créer un projet
            </button>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {projects.map((p) => (
              <div key={p.id} className="group rounded-2xl border border-surface-border bg-surface-panel/70 overflow-hidden hover:border-brand/40 transition-colors">
                <Link to={`/studio/${p.id}`} className="block">
                  <div className="relative aspect-video bg-[#0c0a12]">
                    {p.thumbnail_url ? (
                      <img src={p.thumbnail_url} alt="" className="h-full w-full object-cover" />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-[radial-gradient(ellipse_at_center,rgba(139,92,246,0.18),transparent_65%)]">
                        <div className="rounded-xl border border-brand/20 bg-brand/10 px-4 py-2 text-sm font-semibold text-brand">{p.aspect_ratio || '16:9'}</div>
                      </div>
                    )}
                    <div className="absolute left-3 top-3 rounded-md bg-black/60 px-2 py-1 text-[10px] font-medium text-zinc-200 backdrop-blur">
                      <span className="inline-flex items-center gap-1"><LayoutTemplate size={10} /> {p.aspect_ratio || '16:9'}</span>
                    </div>
                  </div>
                </Link>
                <div className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <Link to={`/studio/${p.id}`} className="block truncate text-sm font-semibold text-white hover:text-brand">{p.title}</Link>
                      <div className="mt-1 flex items-center gap-1 text-[11px] text-zinc-500">
                        <Clock size={11} />
                        <span>Modifié {formatDate(p.updated_at || p.created_at)}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <button onClick={() => void renameProject(p)} className="rounded-md p-2 text-zinc-500 hover:bg-surface-raised hover:text-white" title="Renommer"><Pencil size={14} /></button>
                      <button onClick={() => void deleteProject(p)} className="rounded-md p-2 text-zinc-500 hover:bg-red-500/10 hover:text-red-400" title="Supprimer"><Trash2 size={14} /></button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
