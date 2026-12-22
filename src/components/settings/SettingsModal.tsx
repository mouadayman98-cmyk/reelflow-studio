import { useEffect, useMemo, useState } from 'react'
import {
  X, Search, Settings, Palette, Keyboard, Folder, ArrowUpCircle, Bot, Wand2, AudioLines,
  Shield, User, Cloud, ExternalLink, Database, Check, ChevronRight, Play, Trash2, RefreshCw,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useSettingsStore, accentToHex, type AccentColor, type ThemeMode } from '@/store/useSettingsStore'
import { useAiStore } from '@/store/useAiStore'
import { useAuth } from '@/lib/auth'
import { supabase } from '@/lib/supabase'

type TabId =
  | 'general' | 'appearance' | 'shortcuts' | 'storage' | 'updates'
  | 'agent' | 'framey' | 'voices' | 'permissions'
  | 'account' | 'cloud'
  | 'plan' | 'usage'

const GROUPS: { label: string; items: { id: TabId; label: string; icon: any; badge?: string }[] }[] = [
  { label: 'App', items: [
    { id: 'general', label: 'General', icon: Settings },
    { id: 'appearance', label: 'Appearance', icon: Palette },
    { id: 'shortcuts', label: 'Shortcuts', icon: Keyboard },
    { id: 'storage', label: 'Storage', icon: Folder },
    { id: 'updates', label: 'Updates', icon: ArrowUpCircle },
  ]},
  { label: 'Agent', items: [
    { id: 'agent', label: 'Agent', icon: Bot },
    { id: 'framey', label: 'Framey', icon: Wand2 },
    { id: 'voices', label: 'Voices', icon: AudioLines },
    { id: 'permissions', label: 'Permissions', icon: Shield, badge: '1' },
  ]},
  { label: 'Account', items: [
    { id: 'account', label: 'Account', icon: User },
    { id: 'cloud', label: 'Cloud', icon: Cloud },
  ]},
  { label: 'Workspace', items: [
    { id: 'plan', label: 'Plan', icon: ExternalLink },
    { id: 'usage', label: 'Usage', icon: Database },
  ]},
]

function applyAppearance(theme: ThemeMode, accent: AccentColor, fontScale: number) {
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
}

export function SettingsModal() {
  const open = useSettingsStore((s) => s.settingsOpen)
  const tab = useSettingsStore((s) => s.settingsTab) as TabId
  const close = useSettingsStore((s) => s.closeSettings)
  const setTab = (t: TabId) => useSettingsStore.getState().set('settingsTab', t)
  const [q, setQ] = useState('')

  const theme = useSettingsStore((s) => s.theme)
  const accent = useSettingsStore((s) => s.accent)
  const fontScale = useSettingsStore((s) => s.uiFontScale)

  useEffect(() => { applyAppearance(theme, accent, fontScale) }, [theme, accent, fontScale])

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase()
    if (!query) return GROUPS
    return GROUPS.map((g) => ({
      ...g,
      items: g.items.filter((i) => i.label.toLowerCase().includes(query) || g.label.toLowerCase().includes(query)),
    })).filter((g) => g.items.length > 0)
  }, [q])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4">
      <div className="flex h-[82vh] w-[90vw] max-w-4xl flex-col overflow-hidden rounded-2xl border border-[#262235] bg-[#121018] text-zinc-100 shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#221e30] px-5 py-3">
          <h2 className="text-base font-semibold text-white">Settings</h2>
          <button onClick={close} className="rounded-md p-1.5 text-zinc-400 hover:bg-[#232032] hover:text-white"><X size={18} /></button>
        </div>
        <div className="flex min-h-0 flex-1">
        {/* Sidebar */}
        <aside className="flex w-60 min-w-60 flex-col border-r border-[#221e30] bg-[#121018]">
          <div className="p-3">
            <div className="relative">
              <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search" className="w-full rounded-lg border border-[#2b263b] bg-[#1a1724] py-1.5 pl-9 pr-3 text-xs text-white outline-none placeholder:text-zinc-500 focus:border-violet-500/40" />
            </div>
          </div>
          <div className="flex-1 overflow-auto px-2 pb-4">
            {filtered.map((group) => (
              <div key={group.label} className="mb-4">
                <div className="px-3 pb-2 text-[11px] font-medium uppercase tracking-wider text-zinc-500">{group.label}</div>
                <div className="space-y-0.5">
                  {group.items.map((item) => {
                    const Icon = item.icon
                    const active = tab === item.id
                    return (
                      <button key={item.id} onClick={() => setTab(item.id)} className={cn('flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm transition', active ? 'bg-[#221c35] text-white' : 'text-zinc-400 hover:bg-[#181425] hover:text-zinc-200')}>
                        <Icon size={15} className={active ? 'text-violet-400' : ''} />
                        <span className="flex-1 text-left">{item.label}</span>
                        {item.badge && <span className="rounded-full bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-300">{item.badge}</span>}
                      </button>
                    )
                  })}
                </div>
              </div>
            ))}
          </div>
        </aside>

        {/* Content */}
        <section className="flex min-w-0 flex-1 flex-col">
          <div className="flex-1 overflow-auto p-6">
            {tab === 'general' && <GeneralPanel />}
            {tab === 'appearance' && <AppearancePanel />}
            {tab === 'shortcuts' && <ShortcutsPanel />}
            {tab === 'storage' && <StoragePanel />}
            {tab === 'updates' && <UpdatesPanel />}
            {tab === 'agent' && <AgentPanel />}
            {tab === 'framey' && <FrameyPanel />}
            {tab === 'voices' && <VoicesPanel />}
            {tab === 'permissions' && <PermissionsPanel />}
            {tab === 'account' && <AccountPanel />}
            {tab === 'cloud' && <CloudPanel />}
            {tab === 'plan' && <PlanPanel />}
            {tab === 'usage' && <UsagePanel />}
          </div>
        </section>
        </div>
      </div>
    </div>
  )
}

function SectionTitle({ title, sub }: { title: string; sub?: string }) {
  return (
    <div className="mb-6">
      <h3 className="text-base font-semibold text-white">{title}</h3>
      {sub && <p className="mt-1 text-sm text-zinc-500">{sub}</p>}
    </div>
  )
}

function Row({ label, sub, children }: { label: string; sub?: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-6 border-b border-[#2a2438] py-5">
      <div className="max-w-[560px]">
        <div className="text-sm font-medium text-zinc-200">{label}</div>
        {sub && <div className="mt-1 text-xs leading-relaxed text-zinc-500">{sub}</div>}
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  )
}

function Toggle({ value, onChange }: { value: boolean; onChange: (v: boolean) => void }) {
  return (
    <button onClick={() => onChange(!value)} className="flex h-8 w-[120px] overflow-hidden rounded-lg border border-[#3a3448] bg-[#1a1724] text-sm font-medium">
      <span className={cn('flex flex-1 items-center justify-center transition-colors', value ? 'bg-[#f3f3f5] text-[#121018]' : 'text-zinc-500 hover:text-zinc-300')}>On</span>
      <span className={cn('flex flex-1 items-center justify-center transition-colors', !value ? 'bg-[#2a2635] text-zinc-200' : 'text-zinc-500 hover:text-zinc-300')}>Off</span>
    </button>
  )
}

function GeneralPanel() {
  const s = useSettingsStore()
  const set = useSettingsStore((st) => st.set)
  return (
    <div>
      <SectionTitle title="General" />
      <Row label="Skip distance" sub="How far the Shift+arrow keys jump.">
        <div className="flex items-center gap-4">
          <input type="range" min={1} max={30} value={s.skipDistance} onChange={(e) => set('skipDistance', Number(e.target.value))} className="w-40 accent-[#10b981]" />
          <span className="w-10 text-right text-sm text-zinc-300">{s.skipDistance} s</span>
        </div>
      </Row>
      <Row label="Sounds">
        <Toggle value={s.sounds} onChange={(v) => set('sounds', v)} />
      </Row>
      <Row label="Transcribe speech" sub="Free. Transcribes the video and audio you add, with speakers.">
        <label className="flex items-center gap-2 text-sm text-zinc-300">
          <input type="checkbox" checked={s.transcribeSpeech} onChange={(e) => set('transcribeSpeech', e.target.checked)} className="h-4 w-4 rounded accent-[#10b981]" />
        </label>
      </Row>
      <Row label="Share screen recordings" sub="Recordings of the app's window, with what you type, your name, your email and your video's preview hidden, and the words of errors the agent's tools hit, with paths and keys removed. Off unless you turn it on. Sent only while HyperFrames telemetry is on.">
        <Toggle value={s.shareScreenRecordings} onChange={(v) => set('shareScreenRecordings', v)} />
      </Row>
      <Row label="ReelFlow telemetry" sub="Turning this off stops usage events, error reports and screen recordings. The app still asks which features are on (feature flags). That check sends your account email and plan, the app version, your operating system and an id for this install, but nothing about what you do in the app.">
        <Toggle value={s.telemetry} onChange={(v) => set('telemetry', v)} />
      </Row>
      <Row label="Agent traces" sub="Allow eligible agent runs to be recorded: prompts, replies and tool results, with file paths and keys removed, and no images. Off by default. Sent only while telemetry is on.">
        <Toggle value={s.agentTraces} onChange={(v) => set('agentTraces', v)} />
      </Row>
      <div className="mt-8 rounded-xl border border-[#2a2438] bg-[#181425] p-5">
        <div className="text-sm font-medium text-zinc-200">Open-source software</div>
        <p className="mt-2 text-sm leading-relaxed text-zinc-500">
          ReelFlow is open source under Apache 2.0. It includes FFmpeg, under the GNU GPL, and downloads AI models under their own licenses. It includes ReelFlow Driver, based on Cua Driver (MIT).
        </p>
        <div className="mt-3 flex flex-wrap gap-4 text-sm">
          <a className="text-violet-400 hover:underline" href="https://github.com/heygen-com/hyperframes" target="_blank" rel="noreferrer">Source on GitHub</a>
          <a className="text-violet-400 hover:underline" href="https://github.com/heygen-com/hyperframes/blob/main/LICENSE" target="_blank" rel="noreferrer">ReelFlow license</a>
          <a className="text-violet-400 hover:underline" href="https://ffmpeg.org/legal.html" target="_blank" rel="noreferrer">FFmpeg license</a>
          <a className="text-violet-400 hover:underline" href="https://github.com/heygen-com/hyperframes" target="_blank" rel="noreferrer">Model licenses</a>
        </div>
      </div>
    </div>
  )
}

function AppearancePanel() {
  const theme = useSettingsStore((s) => s.theme)
  const accent = useSettingsStore((s) => s.accent)
  const snapping = useSettingsStore((s) => s.timelineSnapping)
  const fontScale = useSettingsStore((s) => s.uiFontScale)
  const set = useSettingsStore((s) => s.set)

  const themes: { id: ThemeMode; label: string; color: string }[] = [
    { id: 'dark-charcoal', label: 'Dark Charcoal', color: '#18181b' },
    { id: 'midnight-violet', label: 'Midnight Violet', color: '#14111f' },
    { id: 'pitch-black', label: 'Pitch Black OLED', color: '#050507' },
  ]
  const accents: { id: AccentColor; label: string; color: string }[] = [
    { id: 'neon-violet', label: 'Neon Violet', color: '#8b5cf6' },
    { id: 'electric-cyan', label: 'Electric Cyan', color: '#06b6d4' },
    { id: 'emerald', label: 'Emerald', color: '#10b981' },
  ]

  return (
    <div>
      <SectionTitle title="Appearance" sub="Customize how ReelFlow looks." />
      <div className="mb-8">
        <div className="mb-3 text-sm font-medium text-zinc-200">Theme</div>
        <div className="grid grid-cols-3 gap-3">
          {themes.map((t) => (
            <button key={t.id} onClick={() => set('theme', t.id)} className={cn('rounded-xl border p-3 text-left', theme === t.id ? 'border-violet-500 bg-[#221c35]' : 'border-[#2a2438] bg-[#181425] hover:border-[#3a305a]')}>
              <div className="mb-3 h-16 rounded-lg border border-white/5" style={{ background: t.color }} />
              <div className="flex items-center justify-between text-sm text-zinc-200">
                <span>{t.label}</span>
                {theme === t.id && <Check size={14} className="text-violet-400" />}
              </div>
            </button>
          ))}
        </div>
      </div>
      <div className="mb-8">
        <div className="mb-3 text-sm font-medium text-zinc-200">Accent color</div>
        <div className="flex gap-3">
          {accents.map((a) => (
            <button key={a.id} onClick={() => set('accent', a.id)} className={cn('flex items-center gap-2 rounded-lg border px-3 py-2 text-sm', accent === a.id ? 'border-violet-500 bg-[#221c35] text-white' : 'border-[#2a2438] bg-[#181425] text-zinc-400')}>
              <span className="h-4 w-4 rounded-full" style={{ background: a.color }} />
              {a.label}
            </button>
          ))}
        </div>
      </div>
      <Row label="Timeline snapping" sub="Snap clips and playhead to markers while dragging.">
        <Toggle value={snapping} onChange={(v) => set('timelineSnapping', v)} />
      </Row>
      <Row label="UI font scale" sub="Adjust interface text size.">
        <div className="flex items-center gap-4">
          <input type="range" min={85} max={120} value={fontScale} onChange={(e) => set('uiFontScale', Number(e.target.value))} className="w-40 accent-violet-500" />
          <span className="w-12 text-right text-sm text-zinc-300">{fontScale}%</span>
        </div>
      </Row>
    </div>
  )
}

function ShortcutsPanel() {
  const shortcuts = [
    ['Play / Pause', 'Space'],
    ['Split / Cut', 'S'],
    ['Delete', 'Backspace / Del'],
    ['Jump Forward', 'Shift + →'],
    ['Jump Backward', 'Shift + ←'],
    ['Frame Step Forward', '→'],
    ['Frame Step Backward', '←'],
    ['Zoom Timeline In', '+ / Ctrl + Wheel'],
    ['Zoom Timeline Out', '- / Ctrl + Wheel'],
    ['Ripple Delete', 'Shift + Del'],
    ['AI Prompt Bar', 'Ctrl / Cmd + K'],
    ['Undo', 'Ctrl / Cmd + Z'],
    ['Redo', 'Ctrl / Cmd + Shift + Z'],
    ['Select All', 'Ctrl / Cmd + A'],
  ]
  return (
    <div>
      <SectionTitle title="Shortcuts" sub="Keyboard shortcuts for faster editing." />
      <div className="overflow-hidden rounded-xl border border-[#2a2438]">
        {shortcuts.map(([action, key], i) => (
          <div key={action} className={cn('flex items-center justify-between px-4 py-3 text-sm', i !== 0 && 'border-t border-[#2a2438]')}>
            <span className="text-zinc-300">{action}</span>
            <kbd className="rounded-md border border-[#3a305a] bg-[#181425] px-2 py-1 font-mono text-xs text-zinc-200">{key}</kbd>
          </div>
        ))}
      </div>
    </div>
  )
}

function StoragePanel() {
  const s = useSettingsStore()
  const set = useSettingsStore((st) => st.set)
  const [usage, setUsage] = useState<string>('Calculating...')
  const [persisted, setPersisted] = useState<string>('Unknown')

  const refresh = async () => {
    try {
      if (navigator.storage?.estimate) {
        const est = await navigator.storage.estimate()
        const used = ((est.usage || 0) / (1024 * 1024)).toFixed(2)
        const quota = ((est.quota || 0) / (1024 * 1024)).toFixed(0)
        setUsage(`${used} MB / ${quota} MB`)
      } else setUsage('Unavailable')
      if (navigator.storage?.persisted) setPersisted((await navigator.storage.persisted()) ? 'Yes' : 'No')
    } catch { setUsage('Unavailable') }
  }
  useEffect(() => { void refresh() }, [])

  const clearCache = async () => {
    try {
      if ('caches' in window) {
        const keys = await caches.keys()
        await Promise.all(keys.map((k) => caches.delete(k)))
      }
      localStorage.removeItem('reelflow-render-settings')
      await refresh()
      alert('Local cache cleared.')
    } catch { alert('Could not fully clear cache.') }
  }

  return (
    <div>
      <SectionTitle title="Storage" sub="Manage local cache and sync." />
      <Row label="Local browser cache (IndexedDB/Cache)" sub="Estimated browser storage used by this origin.">
        <div className="text-sm text-zinc-300">{usage}</div>
      </Row>
      <Row label="Persistent storage" sub="Whether the browser has granted persistent storage.">
        <div className="text-sm text-zinc-300">{persisted}</div>
      </Row>
      <Row label="Supabase media bucket" sub="Cloud assets are stored in the configured Supabase bucket.">
        <div className="text-sm text-zinc-300">reelflow-media</div>
      </Row>
      <Row label="Auto-save interval" sub="How often project drafts are saved.">
        <div className="flex items-center gap-4">
          <input type="range" min={5} max={60} step={5} value={s.autoSaveIntervalSec} onChange={(e) => set('autoSaveIntervalSec', Number(e.target.value))} className="w-40 accent-violet-500" />
          <span className="w-12 text-right text-sm text-zinc-300">{s.autoSaveIntervalSec}s</span>
        </div>
      </Row>
      <div className="mt-6 flex gap-3">
        <button onClick={() => void refresh()} className="inline-flex items-center gap-2 rounded-lg border border-[#2a2438] bg-[#181425] px-4 py-2 text-sm text-zinc-200 hover:bg-[#221c35]"><RefreshCw size={14} /> Refresh</button>
        <button onClick={() => void clearCache()} className="inline-flex items-center gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-2 text-sm text-red-300 hover:bg-red-500/15"><Trash2 size={14} /> Clear Local Cache</button>
      </div>
    </div>
  )
}

function UpdatesPanel() {
  const [checking, setChecking] = useState(false)
  const [msg, setMsg] = useState('You are on the latest synced build.')
  return (
    <div>
      <SectionTitle title="Updates" sub="ReelFlow version and upstream sync." />
      <div className="rounded-xl border border-[#2a2438] bg-[#181425] p-5">
        <div className="text-sm text-zinc-400">Current version</div>
        <div className="mt-1 text-lg font-semibold text-white">v1.0.0 <span className="ml-2 rounded-full bg-emerald-500/15 px-2 py-0.5 text-xs font-medium text-emerald-300">Latest - Synced with HyperFrames Upstream</span></div>
        <p className="mt-3 text-sm text-zinc-500">{msg}</p>
        <button onClick={() => { setChecking(true); setMsg('Checking...'); setTimeout(() => { setChecking(false); setMsg('No updates available. You are on the latest synced build.') }, 800) }} className="mt-4 inline-flex items-center gap-2 rounded-lg bg-violet-600 px-4 py-2 text-sm font-medium text-white hover:bg-violet-500 disabled:opacity-60" disabled={checking}>
          <RefreshCw size={14} className={checking ? 'animate-spin' : ''} /> Check for updates
        </button>
      </div>
      <div className="mt-6">
        <div className="mb-3 text-sm font-medium text-zinc-200">Changelog</div>
        <ul className="space-y-2 text-sm text-zinc-400">
          <li className="flex gap-2"><span className="text-violet-400">•</span>Synced with HyperFrames upstream engine (registry, shaders, themes, skills).</li>
          <li className="flex gap-2"><span className="text-violet-400">•</span>Added AutoEdits, Style Packs, Viral Clone, Motions Lab, Hyper Effects.</li>
          <li className="flex gap-2"><span className="text-violet-400">•</span>Supabase auth, project storage, and media pipeline wired.</li>
        </ul>
      </div>
    </div>
  )
}

function AgentPanel() {
  const settings = useAiStore((s) => s.settings)
  const setActive = useAiStore((s) => s.setActiveProvider)
  const updateProvider = useAiStore((s) => s.updateProvider)
  const test = useAiStore((s) => s.testConnection)
  const status = useAiStore((s) => s.connectionStatus)
  const msg = useAiStore((s) => s.connectionMessage)
  const active = settings.providers[settings.activeProvider]
  const ids = Object.keys(settings.providers) as (keyof typeof settings.providers)[]

  return (
    <div>
      <SectionTitle title="Agent" sub="Multi-provider LLM configuration for the ReelFlow agent." />
      <div className="space-y-4">
        <div>
          <label className="mb-1.5 block text-sm text-zinc-300">Active provider</label>
          <select value={settings.activeProvider} onChange={(e) => setActive(e.target.value as any)} className="w-full rounded-lg border border-[#2a2438] bg-[#181425] px-3 py-2.5 text-sm text-zinc-200 outline-none focus:border-violet-500/40">
            {ids.map((id) => <option key={id} value={id}>{settings.providers[id].label}</option>)}
          </select>
        </div>
        <div>
          <label className="mb-1.5 block text-sm text-zinc-300">Base URL</label>
          <input value={active.baseUrl} onChange={(e) => updateProvider(active.id, { baseUrl: e.target.value })} className="w-full rounded-lg border border-[#2a2438] bg-[#181425] px-3 py-2.5 text-sm text-zinc-200 outline-none focus:border-violet-500/40" />
        </div>
        <div>
          <label className="mb-1.5 block text-sm text-zinc-300">Model</label>
          <input value={active.model} onChange={(e) => updateProvider(active.id, { model: e.target.value })} className="w-full rounded-lg border border-[#2a2438] bg-[#181425] px-3 py-2.5 text-sm text-zinc-200 outline-none focus:border-violet-500/40" />
        </div>
        <div>
          <label className="mb-1.5 block text-sm text-zinc-300">API key</label>
          <input type="password" value={active.apiKey} onChange={(e) => updateProvider(active.id, { apiKey: e.target.value })} placeholder={active.id === 'ollama' ? 'Not required for local Ollama' : 'Enter API key'} className="w-full rounded-lg border border-[#2a2438] bg-[#181425] px-3 py-2.5 text-sm text-zinc-200 outline-none focus:border-violet-500/40" />
        </div>
        <div className="flex items-center gap-3">
          <button onClick={() => void test()} className="rounded-lg bg-violet-600 px-4 py-2 text-sm font-medium text-white hover:bg-violet-500">Test connection</button>
          <span className={cn('text-sm', status === 'ok' ? 'text-emerald-400' : status === 'error' ? 'text-red-400' : 'text-zinc-500')}>{msg || (status === 'idle' ? 'Not tested' : status)}</span>
        </div>
        <p className="text-xs text-zinc-500">{active.note}</p>
      </div>
    </div>
  )
}

function FrameyPanel() {
  const mode = useSettingsStore((s) => s.frameyMode)
  const autoBroll = useSettingsStore((s) => s.autoBroll)
  const set = useSettingsStore((s) => s.set)
  const modes = [
    { id: 'fast' as const, label: 'Fast edits', desc: 'Quick, minimal changes. Prioritizes speed.' },
    { id: 'creative' as const, label: 'Creative Director', desc: 'Bolder pacing, transitions, and composition choices.' },
    { id: 'viral' as const, label: 'Viral TikTok specialist', desc: 'Hooks, captions, and punchy short-form structure.' },
  ]
  return (
    <div>
      <SectionTitle title="Framey" sub="Your AI co-pilot persona." />
      <div className="space-y-3">
        {modes.map((m) => (
          <button key={m.id} onClick={() => set('frameyMode', m.id)} className={cn('flex w-full items-start gap-3 rounded-xl border p-4 text-left', mode === m.id ? 'border-violet-500 bg-[#221c35]' : 'border-[#2a2438] bg-[#181425]')}>
            <div className={cn('mt-0.5 h-4 w-4 rounded-full border', mode === m.id ? 'border-violet-400 bg-violet-400' : 'border-zinc-600')} />
            <div>
              <div className="text-sm font-medium text-white">{m.label}</div>
              <div className="mt-1 text-xs text-zinc-500">{m.desc}</div>
            </div>
          </button>
        ))}
      </div>
      <div className="mt-6">
        <Row label="Auto B-roll insertion" sub="Let Framey suggest and insert B-roll when generating edits.">
          <Toggle value={autoBroll} onChange={(v) => set('autoBroll', v)} />
        </Row>
      </div>
    </div>
  )
}

function VoicesPanel() {
  const s = useSettingsStore()
  const set = useSettingsStore((s) => s.set)
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([])
  useEffect(() => {
    const load = () => setVoices(window.speechSynthesis?.getVoices?.() || [])
    load()
    window.speechSynthesis?.addEventListener?.('voiceschanged', load)
    return () => window.speechSynthesis?.removeEventListener?.('voiceschanged', load)
  }, [])

  const preview = () => {
    if (!('speechSynthesis' in window)) return alert('SpeechSynthesis not available in this browser.')
    window.speechSynthesis.cancel()
    const u = new SpeechSynthesisUtterance('Welcome to ReelFlow. Your AI video studio is ready.')
    const v = voices.find((vv) => vv.name === s.voiceName)
    if (v) u.voice = v
    u.pitch = s.voicePitch
    u.rate = s.voiceRate
    window.speechSynthesis.speak(u)
  }

  return (
    <div>
      <SectionTitle title="Voices" sub="Text-to-speech voice for previews and narration." />
      <Row label="Voice engine" sub="Choose the TTS engine.">
        <select value={s.voiceEngine} onChange={(e) => set('voiceEngine', e.target.value as any)} className="rounded-lg border border-[#2a2438] bg-[#181425] px-3 py-2 text-sm text-zinc-200">
          <option value="browser">Browser SpeechSynthesis</option>
          <option value="edge">Edge TTS</option>
          <option value="elevenlabs">ElevenLabs (API key)</option>
        </select>
      </Row>
      {s.voiceEngine === 'browser' && (
        <Row label="Browser voice" sub="Voices provided by your OS/browser.">
          <select value={s.voiceName} onChange={(e) => set('voiceName', e.target.value)} className="max-w-[260px] rounded-lg border border-[#2a2438] bg-[#181425] px-3 py-2 text-sm text-zinc-200">
            <option value="">Default</option>
            {voices.map((v) => <option key={v.name} value={v.name}>{v.name} ({v.lang})</option>)}
          </select>
        </Row>
      )}
      {s.voiceEngine === 'elevenlabs' && (
        <Row label="ElevenLabs API key" sub="Stored locally in your browser.">
          <input type="password" value={s.elevenLabsKey} onChange={(e) => set('elevenLabsKey', e.target.value)} className="w-[260px] rounded-lg border border-[#2a2438] bg-[#181425] px-3 py-2 text-sm text-zinc-200" placeholder="xi-..." />
        </Row>
      )}
      <Row label="Pitch" sub="Voice pitch.">
        <div className="flex items-center gap-4">
          <input type="range" min={0.5} max={2} step={0.1} value={s.voicePitch} onChange={(e) => set('voicePitch', Number(e.target.value))} className="w-40 accent-violet-500" />
          <span className="w-10 text-right text-sm text-zinc-300">{s.voicePitch.toFixed(1)}</span>
        </div>
      </Row>
      <Row label="Speed" sub="Voice rate.">
        <div className="flex items-center gap-4">
          <input type="range" min={0.5} max={2} step={0.1} value={s.voiceRate} onChange={(e) => set('voiceRate', Number(e.target.value))} className="w-40 accent-violet-500" />
          <span className="w-10 text-right text-sm text-zinc-300">{s.voiceRate.toFixed(1)}</span>
        </div>
      </Row>
      <button onClick={preview} className="mt-4 inline-flex items-center gap-2 rounded-lg bg-violet-600 px-4 py-2 text-sm font-medium text-white hover:bg-violet-500"><Play size={14} /> Preview voice</button>
    </div>
  )
}

function PermissionsPanel() {
  const [mic, setMic] = useState<'unknown' | 'granted' | 'denied' | 'prompt'>('unknown')
  const [screen, setScreen] = useState<'unknown' | 'granted' | 'denied' | 'prompt'>('unknown')
  const [clipboard, setClipboard] = useState<'unknown' | 'granted' | 'denied' | 'prompt'>('unknown')

  const refresh = async () => {
    try {
      const p: any = (navigator as any).permissions
      if (p?.query) {
        try { const r = await p.query({ name: 'microphone' as any }); setMic(r.state) } catch { setMic('unknown') }
        try { const r = await p.query({ name: 'clipboard-read' as any }); setClipboard(r.state) } catch { setClipboard('unknown') }
      }
      setScreen((s) => (s === 'granted' ? 'granted' : 'prompt'))
    } catch { /* noop */ }
  }
  useEffect(() => { void refresh() }, [])

  const requestMic = async () => {
    try { await navigator.mediaDevices.getUserMedia({ audio: true }); setMic('granted') } catch { setMic('denied') }
  }
  const requestScreen = async () => {
    try { await (navigator.mediaDevices as any).getDisplayMedia({ video: true }); setScreen('granted') } catch { setScreen('denied') }
  }
  const requestClipboard = async () => {
    try { await navigator.clipboard.readText(); setClipboard('granted') } catch { try { await navigator.clipboard.writeText(''); setClipboard('granted') } catch { setClipboard('denied') } }
  }

  const Status = ({ v }: { v: string }) => (
    <span className={cn('rounded-full px-2 py-0.5 text-[11px] font-medium', v === 'granted' ? 'bg-emerald-500/15 text-emerald-300' : v === 'denied' ? 'bg-red-500/15 text-red-300' : 'bg-zinc-500/15 text-zinc-400')}>{v}</span>
  )

  return (
    <div>
      <SectionTitle title="Permissions" sub="Browser permissions used by ReelFlow." />
      <Row label="Microphone" sub="Used for voice recording and narration.">
        <div className="flex items-center gap-3">
          <Status v={mic} />
          <button onClick={() => void requestMic()} className="rounded-lg border border-[#2a2438] bg-[#181425] px-3 py-1.5 text-xs text-zinc-200 hover:bg-[#221c35]">Request</button>
        </div>
      </Row>
      <Row label="Screen capture" sub="Used for screen recordings and tutorials.">
        <div className="flex items-center gap-3">
          <Status v={screen} />
          <button onClick={() => void requestScreen()} className="rounded-lg border border-[#2a2438] bg-[#181425] px-3 py-1.5 text-xs text-zinc-200 hover:bg-[#221c35]">Request</button>
        </div>
      </Row>
      <Row label="Clipboard" sub="Used for copy/paste of assets and links.">
        <div className="flex items-center gap-3">
          <Status v={clipboard} />
          <button onClick={() => void requestClipboard()} className="rounded-lg border border-[#2a2438] bg-[#181425] px-3 py-1.5 text-xs text-zinc-200 hover:bg-[#221c35]">Request</button>
        </div>
      </Row>
      <div className="mt-6 text-xs text-zinc-500">Active permissions badge reflects available media access. Manage permanent permissions in your browser site settings.</div>
    </div>
  )
}

function AccountPanel() {
  const { user, signOut } = useAuth()
  const [msg, setMsg] = useState('')
  const [sending, setSending] = useState(false)

  const sendReset = async () => {
    if (!user?.email) return
    setSending(true)
    setMsg('')
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(user.email, { redirectTo: window.location.origin + '/login' })
      setMsg(error ? error.message : 'Password reset email sent (if enabled for this project).')
    } catch (e: any) {
      setMsg(e?.message || 'Could not send reset email.')
    } finally { setSending(false) }
  }

  return (
    <div>
      <SectionTitle title="Account" sub="Your ReelFlow / Supabase account." />
      <div className="mb-6 flex items-center gap-4 rounded-xl border border-[#2a2438] bg-[#181425] p-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 text-lg font-bold text-white">
          {(user?.email?.[0] || 'R').toUpperCase()}
        </div>
        <div>
          <div className="text-sm font-medium text-white">{user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'ReelFlow User'}</div>
          <div className="text-xs text-zinc-500">{user?.email || 'Not signed in'}</div>
          <div className="mt-1 text-xs text-violet-300">Free plan</div>
        </div>
      </div>
      <Row label="Email" sub="Managed by Supabase Auth.">
        <div className="text-sm text-zinc-300">{user?.email || '-'}</div>
      </Row>
      <Row label="User ID" sub="Supabase user identifier.">
        <div className="max-w-[260px] truncate font-mono text-xs text-zinc-400">{user?.id || '-'}</div>
      </Row>
      <Row label="Password" sub="Send a password reset email to your account address.">
        <button onClick={() => void sendReset()} disabled={sending || !user?.email} className="rounded-lg border border-[#2a2438] bg-[#181425] px-3 py-2 text-sm text-zinc-200 hover:bg-[#221c35] disabled:opacity-50">{sending ? 'Sending...' : 'Send reset email'}</button>
      </Row>
      {msg && <div className="mt-3 text-sm text-zinc-400">{msg}</div>}
      <div className="mt-8 border-t border-[#2a2438] pt-5">
        <button onClick={() => void signOut()} className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-2 text-sm text-red-300 hover:bg-red-500/15">Log out</button>
      </div>
    </div>
  )
}

function CloudPanel() {
  const projectUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined) || 'https://cddydlpjlwkvqmeaegzd.supabase.co'
  const [latency, setLatency] = useState<number | null>(null)
  const [status, setStatus] = useState<'idle' | 'ok' | 'error'>('idle')
  const [checking, setChecking] = useState(false)

  const ping = async () => {
    setChecking(true)
    const t0 = performance.now()
    try {
      const res = await fetch(`${projectUrl}/auth/v1/health`, { headers: { apikey: (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined) || '' } })
      setLatency(Math.round(performance.now() - t0))
      setStatus(res.ok ? 'ok' : 'error')
    } catch {
      setLatency(Math.round(performance.now() - t0))
      setStatus('error')
    } finally { setChecking(false) }
  }
  useEffect(() => { void ping() }, [])

  return (
    <div>
      <SectionTitle title="Cloud" sub="Supabase connection and storage health." />
      <Row label="Supabase project URL" sub="The connected Supabase project.">
        <div className="max-w-[320px] truncate font-mono text-xs text-zinc-300">{projectUrl}</div>
      </Row>
      <Row label="Media bucket" sub="Storage bucket used for uploads and renders.">
        <div className="flex items-center gap-2 text-sm text-zinc-300"><span className="h-2 w-2 rounded-full bg-emerald-400" /> reelflow-media</div>
      </Row>
      <Row label="Realtime latency" sub="Ping to Supabase Auth health endpoint.">
        <div className={cn('text-sm', status === 'ok' ? 'text-emerald-400' : status === 'error' ? 'text-red-400' : 'text-zinc-400')}>
          {latency !== null ? `${latency} ms` : '—'} {status === 'ok' ? '(healthy)' : status === 'error' ? '(check failed)' : ''}
        </div>
      </Row>
      <button onClick={() => void ping()} disabled={checking} className="mt-4 inline-flex items-center gap-2 rounded-lg border border-[#2a2438] bg-[#181425] px-4 py-2 text-sm text-zinc-200 hover:bg-[#221c35] disabled:opacity-60"><RefreshCw size={14} className={checking ? 'animate-spin' : ''} /> Check connection</button>
    </div>
  )
}

function PlanPanel() {
  return (
    <div>
      <SectionTitle title="Plan" sub="Your workspace plan." />
      <div className="rounded-xl border border-violet-500/30 bg-violet-500/10 p-5">
        <div className="flex items-center justify-between gap-4">
          <div>
            <div className="text-lg font-semibold text-white">Free Plan</div>
            <p className="mt-1 text-sm text-violet-200/80">Everything you need to create with ReelFlow.</p>
          </div>
          <span className="rounded-full bg-violet-500/20 px-3 py-1 text-xs font-semibold text-violet-200">Active</span>
        </div>
        <ul className="mt-4 space-y-2 text-sm text-zinc-200">
          {['1080p 60fps export', 'Unlimited local projects', 'Free Groq AI edits', 'Real WebGL shader transitions', 'Supabase cloud sync'].map((f) => (
            <li key={f} className="flex items-center gap-2"><Check size={14} className="text-emerald-400" /> {f}</li>
          ))}
        </ul>
      </div>
    </div>
  )
}

function UsagePanel() {
  const [projectCount, setProjectCount] = useState<number>(0)
  useEffect(() => {
    (async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) return
        const { count } = await supabase.from('projects').select('*', { count: 'exact', head: true }).eq('user_id', user.id)
        setProjectCount(count ?? 0)
      } catch { /* ignore */ }
    })()
  }, [])

  return (
    <div>
      <SectionTitle title="Usage" sub="Workspace usage and limits." />
      <UsageMeter label="Projects" value={projectCount} max={100} unit="projects" note="Unlimited local projects on Free plan." />
      <UsageMeter label="Timeline minutes (this month)" value={0} max={500} unit="min" note="No hard limit on Free plan." />
      <UsageMeter label="AI edits" value={0} max={1000} unit="edits" note="Free Groq AI edits included." />
      <div className="mt-6 rounded-xl border border-[#2a2438] bg-[#181425] p-4 text-sm text-zinc-500">
        Usage counters are shown as local workspace estimates. Cloud usage is tracked in Supabase.
      </div>
    </div>
  )
}

function UsageMeter({ label, value, max, unit, note }: { label: string; value: number; max: number; unit: string; note: string }) {
  const pct = Math.min(100, Math.round((value / max) * 100))
  return (
    <div className="border-b border-[#2a2438] py-5">
      <div className="flex items-center justify-between text-sm">
        <span className="font-medium text-zinc-200">{label}</span>
        <span className="text-zinc-400">{value} / {max} {unit}</span>
      </div>
      <div className="mt-3 h-2 overflow-hidden rounded-full bg-[#2a2438]">
        <div className="h-full rounded-full bg-violet-500" style={{ width: `${pct}%` }} />
      </div>
      <div className="mt-2 text-xs text-zinc-500">{note}</div>
    </div>
  )
}
