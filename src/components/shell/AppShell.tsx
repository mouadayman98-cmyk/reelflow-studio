import { useEffect, useRef, useState } from 'react'
import { NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom'
import { Search, Plus, Home, Palette, Compass, Send, ChevronDown, ChevronRight, FolderOpen, LogOut, Sparkles, Clapperboard, Copy, Users, Settings, User as UserIcon } from 'lucide-react'
import { useAuth } from '@/lib/auth'
import { cn } from '@/lib/utils'
import { useEditorStore } from '@/store/useEditorStore'
import { createProject } from '@/adapters/supabase'
import { useProjectStore } from '@/store/useProjectStore'
import { SettingsModal } from '@/components/settings/SettingsModal'
import { useSettingsStore, accentToHex } from '@/store/useSettingsStore'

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

function useApplyAppearance() {
  const theme = useSettingsStore((s) => s.theme)
  const accent = useSettingsStore((s) => s.accent)
  const fontScale = useSettingsStore((s) => s.uiFontScale)
  useEffect(() => {
    const root = document.documentElement
    const accentHex = accentToHex(accent)
    root.style.setProperty('--rf-accent', accentHex)
    root.style.setProperty('--brand', accentHex)
    root.style.fontSize = `${(16 * fontScale) / 100}px`
    const bg = theme === 'pitch-black' ? '#050507' : theme === 'midnight-violet' ? '#0e0c15' : '#0f0f11'
    const panel = theme === 'pitch-black' ? '#0a0a0c' : theme === 'midnight-violet' ? '#14111f' : '#18181b'
    root.style.setProperty('--rf-bg', bg)
    root.style.setProperty('--rf-panel', panel)
    document.body.style.backgroundColor = bg
  }, [theme, accent, fontScale])
}

export function AppShell() {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [projectsOpen, setProjectsOpen] = useState(true)
  const [creating, setCreating] = useState(false)
  const [query, setQuery] = useState('')
  const [profileOpen, setProfileOpen] = useState(false)
  const profileRef = useRef<HTMLDivElement>(null)
  const composition = useEditorStore((s) => s.composition)
  const resetProject = useEditorStore((s) => s.resetProject)
  const setContext = useProjectStore((s) => s.setContext)
  const openSettings = useSettingsStore((s) => s.openSettings)
  useApplyAppearance()

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (!profileRef.current?.contains(e.target as Node)) setProfileOpen(false)
    }
    document.addEventListener('mousedown', onDown)
    return () => document.removeEventListener('mousedown', onDown)
  }, [])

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
      navigate('/app/studio/local')
    } finally {
      setCreating(false)
    }
  }

  const displayName = user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'Ayman Mouad'
  const email = user?.email || 'mouadayman98@gmail.com'
  const initial = (displayName[0] || 'A').toUpperCase()

  return (
    <div className="flex h-full bg-[var(--rf-bg,#0f0f11)] text-zinc-100">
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

        <div className="relative mt-auto border-t border-[#27272a] p-3" ref={profileRef}>
          {profileOpen && (
            <div className="absolute bottom-16 left-3 w-72 bg-[#18161f] border border-[#2d293d] rounded-2xl shadow-2xl p-3 z-50 text-white animate-in fade-in zoom-in-95">
              <div className="flex items-center gap-3 p-2">
                <div className="w-10 h-10 bg-[#10b981] text-black font-bold flex items-center justify-center rounded-full text-base">
                  {(displayName[0] || 'A').toUpperCase()}
                </div>
                <div className="min-w-0">
                  <div className="font-semibold text-sm text-zinc-100 truncate">{displayName}</div>
                  <div className="text-xs text-zinc-400 font-normal">Free plan</div>
                  <div className="text-xs text-zinc-400 truncate max-w-[170px]">{email}</div>
                </div>
              </div>

              <div className="border-b border-[#2d293d] my-2" />

              <div className="text-xs font-semibold text-zinc-400 px-2 py-1">Workspaces</div>
              <button className="w-full flex items-center justify-between p-2 rounded-xl hover:bg-[#232032] transition">
                <div className="flex items-center">
                  <div className="w-7 h-7 bg-[#10b981] text-black font-bold rounded-lg flex items-center justify-center text-xs">
                    {(displayName[0] || 'A').toUpperCase()}
                  </div>
                  <span className="text-sm text-zinc-200 ml-2.5 font-medium">Personal</span>
                </div>
                <span className="w-2 h-2 rounded-full bg-[#10b981]" />
              </button>

              <div className="border-b border-[#2d293d] my-2" />

              <button
                onClick={() => { setProfileOpen(false); openSettings('general') }}
                className="w-full flex items-center gap-3 p-2 rounded-xl hover:bg-[#232032] transition text-sm text-zinc-200"
              >
                <Settings className="w-4 h-4" />
                <span>Settings</span>
              </button>

              <div className="border-b border-[#2d293d] my-2" />

              <button
                onClick={() => { setProfileOpen(false); void signOut() }}
                className="w-full flex items-center gap-3 p-2 rounded-xl hover:bg-rose-500/10 hover:text-rose-400 transition text-sm text-zinc-300"
              >
                <LogOut className="w-4 h-4" />
                <span>Log out</span>
              </button>
            </div>
          )}

          <button
            onClick={() => setProfileOpen((v) => !v)}
            className="w-full flex items-center gap-3 rounded-xl px-2 py-2 hover:bg-[#18181b] transition"
          >
            <div className="w-9 h-9 bg-[#10b981] text-black font-semibold text-sm flex items-center justify-center rounded-full">
              {(displayName[0] || 'A').toUpperCase()}
            </div>
            <div className="min-w-0 flex-1 text-left">
              <div className="truncate text-sm font-medium text-white">{displayName}</div>
              <div className="text-xs text-zinc-400">Personal</div>
            </div>
            <ChevronDown className={cn('text-zinc-400 w-4 h-4 transition-transform', profileOpen && 'rotate-180')} />
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top tabs */}
        <header className="flex h-14 items-center justify-center border-b border-[#27272a] bg-[var(--rf-bg,#0f0f11)] px-4">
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

        <main className="min-h-0 flex-1 overflow-auto bg-[var(--rf-bg,#0f0f11)]">
          <Outlet />
        </main>
      </div>

      <SettingsModal />
    </div>
  )
}
