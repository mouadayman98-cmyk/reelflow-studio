import { useState } from 'react'
import { ChevronDown, Globe, Instagram, Music2, Sparkles } from 'lucide-react'
import { HoverVideo } from '@/components/ui/HoverVideo'
import { useLaunchDraft } from '@/lib/registryLaunch'
import { PEXELS_VIDEOS, pickVideo } from '@/lib/mediaAssets'
import { uid } from '@/lib/utils'
import type { Composition, Layer } from '@/engine/types'

const FILTERS = ['Video type', 'Industry', 'From', 'Format', '+ More filters']

type RefCard = {
  id: string
  title: string
  creator: string
  avatar: string
  views: string
  tag: string
  src: string
}

const VIRAL_REFS: RefCard[] = [
  { id: 'halo', title: 'THE HALO EFFECT', creator: '@visualsbyj', avatar: 'VJ', views: '1.2M', tag: 'Neon halo', src: PEXELS_VIDEOS.neon },
  { id: 'podcast', title: 'Face-cam Commentary', creator: '@podcut', avatar: 'PC', views: '850K', tag: 'Podcast split', src: PEXELS_VIDEOS.podcast },
  { id: 'luxury', title: 'Luxury Showcase', creator: '@luxedrop', avatar: 'LD', views: '2.1M', tag: 'Showcase', src: PEXELS_VIDEOS.carCity },
  { id: 'fitness', title: '30-Day Transformation', creator: '@fitlab', avatar: 'FL', views: '640K', tag: 'Fitness', src: PEXELS_VIDEOS.fitness },
  { id: 'saas', title: 'SaaS Demo Breakdown', creator: '@shipfast', avatar: 'SF', views: '430K', tag: 'Product', src: PEXELS_VIDEOS.laptopWork },
  { id: 'finance', title: 'Money Moves', creator: '@financetok', avatar: 'FT', views: '980K', tag: 'Finance', src: PEXELS_VIDEOS.financeDesk },
  { id: 'vlog', title: 'Day in the Life', creator: '@cinematicjoe', avatar: 'CJ', views: '1.8M', tag: 'Vlog', src: PEXELS_VIDEOS.cinematic },
  { id: 'street', title: 'Street Style Edit', creator: '@urbaneye', avatar: 'UE', views: '720K', tag: 'Style', src: PEXELS_VIDEOS.streetStyle },
  { id: 'doc', title: 'Mini Documentary', creator: '@voxstyle', avatar: 'VS', views: '1.5M', tag: 'Docu', src: PEXELS_VIDEOS.documentary },
  { id: 'travel', title: '48 Hours in Tokyo', creator: '@roam', avatar: 'RM', views: '2.4M', tag: 'Travel', src: PEXELS_VIDEOS.travel },
  { id: 'creator', title: 'Hook in 3 Seconds', creator: '@growthlab', avatar: 'GL', views: '3.1M', tag: 'Hook', src: PEXELS_VIDEOS.creatorTalking },
  { id: 'product', title: 'Product Reveal', creator: '@launchkit', avatar: 'LK', views: '560K', tag: 'Launch', src: PEXELS_VIDEOS.product },
]

function makeCloneDraft(source: RefCard, link?: string): Composition {
  const layers: Layer[] = [
    {
      id: uid('vid'),
      type: 'video',
      name: `${source.title} reference`,
      track: 'video',
      src: source.src,
      start: 0,
      duration: 10,
      trimStart: 0,
      trimEnd: 0,
      transform: { x: 0, y: 0, scale: 1, rotation: 0, opacity: 1 },
      volume: 1,
      muted: false,
      playbackRate: 1,
      fit: 'cover',
      transitionIn: { id: uid('tr'), type: 'cross-dissolve', duration: 0.5 },
    },
    {
      id: uid('txt'),
      type: 'text',
      name: 'Cloned hook',
      track: 'text',
      text: source.title,
      start: 0.3,
      duration: 4,
      trimStart: 0,
      trimEnd: 0,
      transform: { x: 0, y: 220, scale: 1, rotation: 0, opacity: 1 },
      fontFamily: 'Inter, ui-sans-serif, system-ui, sans-serif',
      fontSize: 64,
      fontWeight: 900,
      color: '#ffffff',
      background: 'rgba(0,0,0,0.35)',
      align: 'center',
      lineHeight: 1.05,
      letterSpacing: -1,
      padding: 16,
    },
    {
      id: uid('txt'),
      type: 'text',
      name: 'Clone source',
      track: 'text',
      text: link ? `Cloned from: ${link}` : `Style: ${source.creator}`,
      start: 0.6,
      duration: 5,
      trimStart: 0,
      trimEnd: 0,
      transform: { x: 0, y: -280, scale: 1, rotation: 0, opacity: 0.85 },
      fontFamily: 'Inter, ui-sans-serif, system-ui, sans-serif',
      fontSize: 22,
      fontWeight: 600,
      color: '#d4d4d8',
      background: 'transparent',
      align: 'center',
      lineHeight: 1.2,
      letterSpacing: 0,
      padding: 8,
    },
  ]
  return {
    id: uid('comp'),
    name: `Clone – ${source.title}`,
    width: 1280,
    height: 720,
    fps: 30,
    duration: 10,
    background: '#0f0f11',
    layers,
  }
}

export function ViralClonePage() {
  const launchDraft = useLaunchDraft()
  const [link, setLink] = useState('')

  const onCloneLink = () => {
    const source = VIRAL_REFS[0]
    const trimmed = link.trim()
    const title = trimmed ? `Clone – ${trimmed.slice(0, 40)}` : `Clone – ${source.title}`
    const draft = makeCloneDraft(source, trimmed || undefined)
    if (trimmed) draft.name = title
    // AI extraction simulation: build a cloned project draft and open Studio.
    void launchDraft(draft.name, { ...draft, layers: draft.layers.map((l, i) => (i === 0 ? { ...l, src: pickVideo(trimmed.length || 1) } as Layer : l)) })
  }

  return (
    <div className="space-y-6 p-6">
      <div className="text-xs text-zinc-500">
        <span className="text-zinc-400">&lt; Home</span> <span className="mx-1">/</span> <span className="text-zinc-300">Pick a reference</span>
      </div>

      {/* Paste a link */}
      <section className="rounded-2xl border border-[#27272a] bg-[#141416] p-5">
        <h1 className="text-xl font-bold text-white">Paste a link</h1>
        <p className="mt-1 text-sm text-zinc-500">Drop a viral video link and we’ll clone its pacing, captions, and structure.</p>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <div className="flex min-w-[280px] flex-1 items-center gap-3 rounded-xl border border-[#2f2f35] bg-[#0f0f11] px-4 py-3 focus-within:border-emerald-400/50">
            <Globe size={18} className="text-zinc-500" />
            <input
              value={link}
              onChange={(e) => setLink(e.target.value)}
              placeholder="TikTok, Instagram or X link"
              className="min-w-0 flex-1 bg-transparent text-sm text-white placeholder:text-zinc-600 outline-none"
            />
            <div className="flex items-center gap-2 text-zinc-400">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#1f1f23] text-[10px] font-bold"><Music2 size={14} /></span>
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-fuchsia-500 via-orange-400 to-yellow-300 text-black"><Instagram size={14} /></span>
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#1f1f23] text-[11px] font-bold">X</span>
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-300"><Sparkles size={14} /></span>
            </div>
          </div>
          <button
            onClick={onCloneLink}
            className="rounded-xl bg-emerald-400 px-6 py-3 text-sm font-semibold text-black shadow-[0_0_24px_rgba(52,211,153,0.3)] hover:bg-emerald-300"
          >
            Clone
          </button>
        </div>
      </section>

      {/* THE HALO EFFECT comparator */}
      <section className="rounded-2xl border border-[#27272a] bg-[#141416] p-5">
        <div className="mb-4 flex items-center justify-between gap-4">
          <div>
            <div className="text-sm font-semibold text-white">THE HALO EFFECT — Reference vs ReelFlow</div>
            <div className="mt-1 text-xs text-zinc-500">Compare the original viral structure with a ReelFlow-generated composition.</div>
          </div>
          <button onClick={() => void launchDraft('Clone – THE HALO EFFECT', makeCloneDraft(VIRAL_REFS[0]))} className="rounded-full bg-emerald-400 px-4 py-2 text-xs font-semibold text-black hover:bg-emerald-300">Clone this Style</button>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="overflow-hidden rounded-xl border border-[#2f2f35] bg-[#0f0f11]">
            <div className="flex items-center justify-between border-b border-[#27272a] px-3 py-2">
              <span className="text-xs font-medium text-zinc-300">Original Reference</span>
              <span className="rounded-full bg-rose-500/15 px-2 py-0.5 text-[10px] text-rose-300">Viral</span>
            </div>
            <div className="relative aspect-video">
              <HoverVideo src={PEXELS_VIDEOS.neon} className="absolute inset-0" />
              <div className="pointer-events-none absolute inset-x-0 bottom-3 text-center text-lg font-black tracking-tight text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)]">THE HALO EFFECT</div>
            </div>
          </div>
          <div className="overflow-hidden rounded-xl border border-violet-500/30 bg-[#0f0f11]">
            <div className="flex items-center justify-between border-b border-[#27272a] px-3 py-2">
              <span className="text-xs font-medium text-zinc-300">ReelFlow Generated Composition</span>
              <span className="rounded-full bg-violet-500/15 px-2 py-0.5 text-[10px] text-violet-300">AutoEdit</span>
            </div>
            <div className="relative aspect-video">
              <HoverVideo src={PEXELS_VIDEOS.creatorTalking} className="absolute inset-0" />
              <div className="pointer-events-none absolute inset-x-0 bottom-3 text-center text-lg font-black tracking-tight text-emerald-300 drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)]">CLONED STYLE</div>
            </div>
          </div>
        </div>
      </section>

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button key={f} className="inline-flex items-center gap-2 rounded-full border border-[#2f2f35] bg-[#18181b] px-3 py-1.5 text-xs text-zinc-300 hover:border-zinc-500">
            {f}
            {f !== '+ More filters' && <ChevronDown size={13} className="text-zinc-500" />}
          </button>
        ))}
      </div>

      {/* Viral references grid */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-white">Viral references</h2>
          <span className="text-xs text-zinc-500">{VIRAL_REFS.length} styles</span>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {VIRAL_REFS.map((ref) => (
            <div key={ref.id} className="group overflow-hidden rounded-2xl border border-[#27272a] bg-[#18181b] transition hover:border-emerald-400/40">
              <div className="relative aspect-[9/12] overflow-hidden bg-[#0f0f11]">
                <HoverVideo src={ref.src} className="absolute inset-0" />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
                <div className="absolute left-3 top-3 flex items-center gap-2">
                  <span className="rounded-full bg-black/60 px-2 py-1 text-[10px] font-semibold text-white backdrop-blur">{ref.views}</span>
                  <span className="rounded-full bg-emerald-500/20 px-2 py-1 text-[10px] font-medium text-emerald-300 backdrop-blur">{ref.tag}</span>
                </div>
                <div className="absolute right-3 top-3 rounded-full bg-black/50 px-2 py-1 text-[10px] text-white backdrop-blur">▶</div>
                <div className="absolute inset-x-0 bottom-14 px-3">
                  <div className="text-center text-sm font-black uppercase tracking-tight text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)]">{ref.title}</div>
                </div>
                <div className="absolute inset-0 flex items-center justify-center opacity-0 transition group-hover:opacity-100">
                  <button
                    onClick={() => void launchDraft(`Clone – ${ref.title}`, makeCloneDraft(ref))}
                    className="rounded-full bg-emerald-400 px-4 py-2 text-xs font-semibold text-black shadow-[0_0_24px_rgba(52,211,153,0.45)] hover:bg-emerald-300"
                  >
                    Clone this Style
                  </button>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 text-[10px] font-bold text-white">
                  {ref.avatar}
                </div>
                <div className="min-w-0">
                  <div className="truncate text-sm font-medium text-white">{ref.creator}</div>
                  <div className="text-xs text-zinc-500">{ref.views} views</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
