import { Play } from 'lucide-react'
import { registryItems } from '@/registry/items'
import { useLaunchRegistryItem } from '@/lib/registryLaunch'
import { RichPreview } from '@/components/ui/RichPreview'
import { pickVideo } from '@/lib/mediaAssets'

const filters = ['On camera', 'Aspect ratio', 'Video type', 'Industry', 'More filters']

function formatDuration(itemDuration: number | undefined, index: number): string {
  if (typeof itemDuration === 'number' && itemDuration > 0) {
    const s = Math.round(itemDuration)
    const m = Math.floor(s / 60)
    const r = s % 60
    return `${m}:${String(r).padStart(2, '0')}`
  }
  const s = 15 + (index % 45)
  return `0:${String(s).padStart(2, '0')}`
}

function formatViews(index: number): string {
  const views = [886, 1200, 986, 1800, 754, 640, 2100, 430, 1500, 2400, 3100, 560]
  const v = views[index % views.length]
  return v >= 1000 ? `${(v / 1000).toFixed(1)}M` : `${v}K`
}

export function MotionsLabPage() {
  const launch = useLaunchRegistryItem()

  return (
    <div className="p-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Pick a reference</h1>
          <p className="mt-1 text-sm text-zinc-500">Real HyperFrames motion references — live animated previews. Click to open in the editor.</p>
        </div>
        <div className="text-xs text-zinc-500">{registryItems.length} references</div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {filters.map((f) => (
          <button
            key={f}
            className="rounded-full border border-[#2f2f35] bg-[#18181b] px-3 py-1.5 text-xs text-zinc-300 transition hover:border-violet-400/40 hover:text-white"
          >
            {f}
          </button>
        ))}
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {registryItems.map((item, index) => (
          <button
            key={item.name}
            onClick={() => void launch(item)}
            className="group overflow-hidden rounded-2xl border border-[#27272a] bg-[#18181b] text-left transition hover:-translate-y-0.5 hover:border-violet-400/60 hover:shadow-[0_0_0_1px_rgba(139,92,246,0.35),0_16px_40px_rgba(0,0,0,0.45)]"
          >
            <div className="relative aspect-[4/5] overflow-hidden bg-[#0a0a12]">
              <RichPreview name={item.name} title={item.title} tags={item.tags} index={index} videoSrc={pickVideo(index)} className="absolute inset-0" />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
              <div className="absolute left-3 top-3 flex items-center gap-2">
                <span className="rounded-full bg-black/60 px-2 py-1 text-[10px] font-semibold text-white backdrop-blur">{formatViews(index)}</span>
                <span className="rounded-full bg-black/60 px-2 py-1 text-[10px] text-zinc-200 backdrop-blur">{formatDuration(item.duration, index)}</span>
              </div>
              <div className="absolute bottom-3 left-3 right-3">
                <div className="text-sm font-semibold text-white drop-shadow">{item.title}</div>
                <div className="mt-0.5 text-[11px] text-zinc-300">@{item.name.slice(0, 18)}</div>
              </div>
              <div className="absolute inset-0 flex items-center justify-center opacity-0 transition group-hover:opacity-100">
                <span className="inline-flex items-center gap-2 rounded-full bg-violet-600 px-4 py-2 text-xs font-semibold text-white shadow-[0_0_24px_rgba(139,92,246,0.55)]">
                  <Play size={13} fill="currentColor" /> Use this motion
                </span>
              </div>
            </div>
            <div className="p-3">
              <p className="line-clamp-2 text-xs text-zinc-500">{item.description}</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {(item.tags ?? []).slice(0, 2).map((t) => (
                  <span key={t} className="rounded-full border border-[#2f2f35] bg-[#0f0f11] px-2 py-0.5 text-[10px] text-zinc-400">{t}</span>
                ))}
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}
