import { useEffect, useState } from 'react'
import { useAuth } from '@/lib/auth'
import { listProjects } from '@/adapters/supabase'
import type { DbProject } from '@/lib/supabase'

export function ProjectsPage() {
  const { user } = useAuth()
  const [projects, setProjects] = useState<DbProject[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!user) return
    let mounted = true
    const load = async () => {
      setLoading(true)
      setError(null)
      try {
        const q = await listProjects()
        const res = await q
        if (res.error) throw res.error
        if (mounted) setProjects((res.data as DbProject[]) || [])
      } catch (e) {
        if (mounted) setError(e instanceof Error ? e.message : 'Erreur')
      } finally {
        if (mounted) setLoading(false)
      }
    }
    void load()
    return () => {
      mounted = false
    }
  }, [user?.id])

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-white">Projects</h1>
      <p className="mt-1 text-sm text-zinc-500">Vos projets vidéo enregistrés dans le cloud.</p>

      {error && <div className="mt-4 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">{error}</div>}

      {loading ? (
        <div className="mt-6 text-sm text-zinc-400">Chargement des projets...</div>
      ) : projects.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-[#27272a] bg-[#18181b] p-10 text-center text-sm text-zinc-500">
          Aucun projet pour l'instant.
        </div>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((p) => (
            <div key={p.id} className="rounded-2xl border border-[#27272a] bg-[#18181b] p-4">
              <div className="text-sm font-semibold text-white">{p.title}</div>
              <div className="mt-1 text-xs text-zinc-500">{p.aspect_ratio || '16:9'}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
