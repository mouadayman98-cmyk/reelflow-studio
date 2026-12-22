import { ArrowRight, Play, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import { HoverVideo } from '@/components/ui/HoverVideo'
import { useLaunchDraft } from '@/lib/registryLaunch'
import { PEXELS_VIDEOS } from '@/lib/mediaAssets'
import { uid } from '@/lib/utils'
import type { Composition, Layer } from '@/engine/types'

type StylePack = {
  id: string
  name: string
  subtitle: string
  tag: string
  src: string
  accent: string
  caption: string
}

const STYLE_PACKS: StylePack[] = [
  {
    id: 'hormozi-bold',
    name: 'GROWTH / Hormozi Bold',
    subtitle: 'Neon yellow captions, high-energy cuts',
    tag: 'GROWTH',
    src: PEXELS_VIDEOS.creatorTalking,
    accent: '#facc15',
    caption: 'STOP SCROLLING',
  },
  {
    id: 'finance-0-10k',
    name: '$0 to $10K Finance',
    subtitle: 'Cash counter, green graphics, split screen',
    tag: 'FINANCE',
    src: PEXELS_VIDEOS.financeDesk,
    accent: '#22c55e',
    caption: '$0 → $10,000',
  },
  {
    id: 'vox-documentary',
    name: 'VOX Documentary',
    subtitle: 'Paper tear, kinetic maps, archival zoom',
    tag: 'DOCUMENTARY',
    src: PEXELS_VIDEOS.documentary,
    accent: '#f59e0b',
    caption: 'THE REAL STORY',
  },
  {
    id: 'cinematic-vlog',
    name: 'Cinematic Vlog',
    subtitle: 'Film grain, letterbox, ambient LUT',
    tag: 'CINEMATIC',
    src: PEXELS_VIDEOS.cinematic,
    accent: '#e5e7eb',
    caption: 'a day in the life',
  },
  {
    id: 'saas-launch-fast',
    name: 'SaaS Launch Fast',
    subtitle: 'Browser frames, cursor clicks, 3D device tilt',
    tag: 'SAAS',
    src: PEXELS_VIDEOS.laptopWork,
    accent: '#a78bfa',
    caption: 'Launch. Ship. Grow.',
  },
]

function makeStylePackDraft(pack: StylePack): Composition {
  const layers: Layer[] = [
    {
      id: uid('vid'),
      type: 'video',
      name: `${pack.name} footage`,
      track: 'video',
      src: pack.src,
      start: 0,
      duration: 10,
      trimStart: 0,
      trimEnd: 0,
      transform: { x: 0, y: 0, scale: 1, rotation: 0, opacity: 1 },
      volume: 1,
      muted: false,
      playbackRate: 1,
      fit: 'cover',
      transitionIn: { id: uid('tr'), type: 'cross-dissolve', duration: 0.6 },
    },
    {
      id: uid('txt'),
      type: 'text',
      name: 'Hook caption',
      track: 'text',
      text: pack.caption,
      start: 0.2,
      duration: 4,
      trimStart: 0,
      trimEnd: 0,
      transform: { x: 0, y: 220, scale: 1, rotation: 0, opacity: 1 },
      fontFamily: 'Inter, ui-sans-serif, system-ui, sans-serif',
      fontSize: 72,
      fontWeight: 900,
      color: pack.accent,
      background: 'rgba(0,0,0,0.35)',
      align: 'center',
      lineHeight: 1.05,
      letterSpacing: -1,
      padding: 18,
    },
    {
      id: uid('txt'),
      type: 'text',
      name: 'Style pack label',
      track: 'text',
      text: pack.name,
      start: 0.5,
      duration: 6,
      trimStart: 0,
      trimEnd: 0,
      transform: { x: 0, y: -280, scale: 1, rotation: 0, opacity: 1 },
      fontFamily: 'Inter, ui-sans-serif, system-ui, sans-serif',
      fontSize: 28,
      fontWeight: 700,
      color: '#ffffff',
      background: 'transparent',
      align: 'center',
      lineHeight: 1.2,
      letterSpacing: 2,
      padding: 8,
    },
  ]
  return {
    id: uid('comp'),
    name: pack.name,
    width: 1280,
    height: 720,
    fps: 30,
    duration: 10,
    background: '#0f0f11',
    layers,
  }
}

export function HomePage() {
  const launchDraft = useLaunchDraft()

  const onTryNow = () => {
    void launchDraft('AutoEdit – My Footage', makeStylePackDraft(STYLE_PACKS[0]))
  }

  const onOpenPack = (pack: StylePack) => {
    void launchDraft(pack.name, makeStylePackDraft(pack))
  }

  return (
    <div className="space-y-8 p-6">
      {/* AutoEdits Hero Banner */}
      <section className="rounded-2xl border border-[#27272a] bg-[#141416] p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-emerald-400">
              <Sparkles size={14} /> AutoEdits
            </div>
            <h1 className="mt-2 text-2xl font-bold text-white">
              AutoEdits - The best Style Pack, chosen for your footage.
            </h1>
            <p className="mt-1 text-sm text-zinc-400">Drop your clips. Pick a vibe. We handle the cuts, captions, and pacing.</p>
          </div>
          <button
            onClick={onTryNow}
            className="inline-flex items-center gap-2 rounded-full bg-emerald-400 px-5 py-2.5 text-sm font-semibold text-black shadow-[0_0_24px_rgba(52,211,153,0.35)] hover:bg-emerald-300"
          >
            <Play size={15} fill="currentColor" /> Try now
          </button>
        </div>

        {/* Equation layout */}
        <div className="mt-6 grid items-stretch gap-3 lg:grid-cols-[1fr_auto_1fr_auto_1fr]">
          <EquationCard label="Your footage" src={PEXELS_VIDEOS.creatorTalking} />
          <EquationOp symbol="+" />
          <EquationCard label="Style Pack" src={PEXELS_VIDEOS.cinematic} badge="Cinematic Vlog" />
          <EquationOp symbol="=" />
          <EquationCard label="AutoEdit result" src={PEXELS_VIDEOS.carCity} badge="High-energy" caption="PURE SPEED" />
        </div>
      </section>

      {/* Top Style Packs */}
      <section>
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-white">Top Style Packs</h2>
            <p className="mt-1 text-sm text-zinc-500">Just pick one and go brrrrr.</p>
          </div>
          <Link to="/app/motions-lab" className="inline-flex items-center gap-1 text-sm text-zinc-400 hover:text-white">View all <ArrowRight size={14} /></Link>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          {STYLE_PACKS.map((pack) => (
            <button
              key={pack.id}
              onClick={() => onOpenPack(pack)}
              className="group overflow-hidden rounded-2xl border border-[#27272a] bg-[#18181b] text-left transition hover:border-emerald-400/40 hover:shadow-[0_0_0_1px_rgba(52,211,153,0.2)]"
            >
              <div className="relative aspect-[9/12] overflow-hidden bg-[#0f0f11]">
                <HoverVideo src={pack.src} className="absolute inset-0" />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
                <div className="absolute left-3 top-3 rounded-full bg-black/60 px-2 py-1 text-[10px] font-semibold tracking-wide text-white backdrop-blur">
                  {pack.tag}
                </div>
                <div className="absolute inset-x-0 bottom-0 p-3">
                  <div className="text-center text-sm font-extrabold uppercase tracking-tight" style={{ color: pack.accent }}>
                    {pack.caption}
                  </div>
                </div>
                <div className="absolute inset-0 flex items-center justify-center opacity-0 transition group-hover:opacity-100">
                  <span className="inline-flex items-center gap-2 rounded-full bg-emerald-400 px-4 py-2 text-xs font-semibold text-black">
                    <Play size={13} fill="currentColor" /> Use this style
                  </span>
                </div>
              </div>
              <div className="p-3">
                <div className="text-sm font-semibold text-white">{pack.name}</div>
                <div className="mt-1 text-xs text-zinc-500">{pack.subtitle}</div>
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  )
}

function EquationCard({
  label,
  src,
  badge,
  caption,
}: {
  label: string
  src: string
  badge?: string
  caption?: string
}) {
  return (
    <div className="overflow-hidden rounded-xl border border-[#2f2f35] bg-[#0f0f11]">
      <div className="flex items-center justify-between border-b border-[#27272a] px-3 py-2">
        <span className="text-xs font-medium text-zinc-300">{label}</span>
        {badge && <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] text-emerald-300">{badge}</span>}
      </div>
      <div className="relative aspect-video bg-black">
        <HoverVideo src={src} className="absolute inset-0" />
        {caption && (
          <div className="pointer-events-none absolute inset-x-0 bottom-3 text-center text-lg font-black tracking-tight text-yellow-300 drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)]">
            {caption}
          </div>
        )}
      </div>
    </div>
  )
}

function EquationOp({ symbol }: { symbol: string }) {
  return (
    <div className="flex items-center justify-center px-1 text-3xl font-light text-zinc-500">{symbol}</div>
  )
}
