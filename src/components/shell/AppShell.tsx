import { useState } from 'react'
import { NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom'
import { Search, Plus, Home, Palette, Compass, Send, ChevronDown, ChevronRight, FolderOpen, LogOut, Sparkles, Clapperboard, Wand2, Copy, Users } from 'lucide-react'
import { useAuth } from '@/lib/auth'
import { cn } from '@/lib/utils'
import { useEditorStore } from '@/store/useEditorStore'
import { createProject } from '@/adapters/supabase'
import { useProjectStore } from '@/store/useProjectStore'

const navItems = [
  { to: '/app/home', label: 'Home', icon: Home },
  { to: '/app/brand-kits', label: 'Brand kits', icon: Palette },
  { to: '/app/inspirations', label: 'Inspirations', icon: Compass },
  { to: '/app/publish', label: 'Publish', icon: Send },
]

const topTabs = [
  { to: '/app/hyper-effects', label: 'Hyper Effects', icon: Sparkles, tone: 'text-orange-400 bg-orange-500/10 border-orange-500/20' },
  { to: '/app/motions-lab', label: 'Motions Lab', icon: Clapperboard, tone: 'text-sky-400 bg-sky-500/10 border-sky-500/20' },
  { to: '/app/viral-clone', label: 'Viral Clone', icon: Copy, tone: 'text-rose-400 bg-rose-500/10 border-rose-500/20' },
  { to: '/app/community', label: 'Community', icon: Users, tone: 'text-zinc-300 bg-zinc-500/10 border-zinc-500/20' },
]

export function AppShell() {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [projectsOpen, setProjectsOpen] = useState(true)
  const [creating, setCreating] = useState(false)
  const [query, setQuery] = useState('')
  const composition = useEditorStore((s) => s.composition)
  const resetProject = useEditorStore((s) => s.resetProject)
  const setContext = useProjectStore((s) => s.setContext)

  const handleNewVideo = async () => {
    if (!user) { navigate('/login'); return }
    setCreating(true)
    try {
      resetProject()
      const draft = { ...useEditorStore.getState().composition, name: `Untitled video ${new Date().toLocaleDateString('en-US')}` }
      const { project, error } = await createProject(user.id, draft.name, '16:9', draft)
      if (error || !project) throw error || new Error('Create failed')
      setContext(project.id, user.id)
      navigate(`/app/studio/${project.id}`)
    } catch (e) {
      console.error(e)
      // fallback local
      navigate('/app/studio/local')
    } finally {
      setCreating(false)
    }
  }

  return (
    <div className="flex h-full bg-[#0f0f11] text-zinc-100">
      {/* Sidebar */}
      <aside className="flex w-[252px] min-w-[252px] flex-col border-r border-[#27272a] bg-[#121214]">
        <div className="px-4 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-violet-500/30 bg-violet-500/10 shadow-[0_0_0_1px_rgba(139,92,246,0.2),0_8px_24px_rgba(0,0,0,0.35)]">
              <svg viewBox="0 0 64 64" className="h-6 w-6" fill="none" aria-hidden="true">
                <defs><linearGradient id="rfLogo" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#a855f7"/><stop offset="100%" stopColor="#7c3aed"/></linearGradient></defs>
                <path d="M18 14 L18 50 L28 50 L28 37 L35 50 L47 50 L37 35 C42 32 45 27 45 22 C45 14 40 10 31 10 L18 14 Z M28 18 L31 17 C37 17 39 20 39 24 C39 28 36 31 31 31 L28 31 Z" fill="url(#rfLogo)"/>
                <path d="M48 18 C53 23 53 32 48 37" stroke="#a855f7" strokeWidth="2.2" strokeLinecap="round" />
              </svg>
            </div>
            <span className="text-[17px] font-semibold tracking-tight text-white">ReelFlow</span>
          </div>

          <div className="relative mt-4">
            <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search" className="w-full rounded-lg border border-[#27272a] bg-[#18181b] py-2 pl-9 pr-3 text-sm text-zinc-200 outline-none placeholder:text-zinc-500 focus:border-violet-500/40" />
          </div>

          <button onClick={() => void handleNewVideo()} disabled={creating} className="mt-3 flex w-full items-center gap-2 rounded-lg border border-[#3a3548] bg-[#1a1823] px-3 py-2.5 text-sm font-medium text-zinc-100 hover:bg-[#211e2d] disabled:opacity-60">
            <Plus size={16} className="text-violet-400" /> {creating ? 'Creating...' : 'New video'}
          </button>
        </div>

        <nav className="px-2">
          {navItems.map((item) => {
            const Icon = item.icon
            return (
              <NavLink key={item.to} to={item.to} className={({ isActive }) => cn('flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors', isActive ? 'bg-[#1f1d2a] text-white' : 'text-zinc-400 hover:bg-[#18181b] hover:text-zinc-200')}>
                <Icon size={16} />
                {item.label}
              </NavLink>
            )
          })}
        </nav>

        <div className="mt-4 border-t border-[#27272a] px-2 pt-3">
          <button onClick={() => setProjectsOpen((v) => !v)} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-zinc-400 hover:bg-[#18181b] hover:text-zinc-200">
            {projectsOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
            <span>Projects</span>
          </button>
          {projectsOpen && (
            <div className="mt-1 space-y-0.5 px-2 pb-2">
              <button onClick={() => navigate('/app/projects')} className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm text-zinc-500 hover:bg-[#18181b] hover:text-zinc-300">
                <FolderOpen size={14} /> All projects
              </button>
              <div className="px-3 py-2 text-[11px] text-zinc-600 truncate">{composition.name || 'Untitled project'}</div>
            </div>
          )}
        </div>

        <div className="mt-auto border-t border-[#27272a] p-3">
          <div className="flex items-center gap-3 rounded-xl border border-[#27272a] bg-[#18181b] px-3 py-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 text-xs font-bold text-white">
              {(user?.email?.[0] || 'R').toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-medium text-zinc-200">{user?.email?.split('@')[0] || 'ReelFlow User'}</div>
              <div className="text-[11px] text-zinc-500">Personal / Free</div>
            </div>
            {user && (
              <button onClick={() => void signOut()} className="rounded-md p-1.5 text-zinc-500 hover:bg-[#27272a] hover:text-zinc-200" title="Sign out">
                <LogOut size={14} />
              </button>
            )}
          </div>
        </div>
      </aside>

      {/* Main */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top tabs */}
        <header className="flex h-14 items-center justify-center border-b border-[#27272a] bg-[#0f0f11] px-4">
          <div className="flex items-center gap-2">
            {topTabs.map((tab) => {
              const Icon = tab.icon
              const active = location.pathname === tab.to
              return (
                <NavLink key={tab.to} to={tab.to} className={cn('inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors', active ? tab.tone : 'border-transparent text-zinc-400 hover:bg-[#18181b] hover:text-zinc-200')}>
                  <Icon size={14} />
                  {tab.label}
                  {tab.label === 'Viral Clone' && <span className="ml-0.5 h-1.5 w-1.5 rounded-full bg-rose-500" />}
                </NavLink>
              )
            })}
          </div>
        </header>

        <main className="min-h-0 flex-1 overflow-auto bg-[#0f0f11]">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
