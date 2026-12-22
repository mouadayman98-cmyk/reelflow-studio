import { Play } from 'lucide-react'
import { registryItems } from '@/registry/items'
import { useLaunchRegistryItem } from '@/lib/registryLaunch'
import { HoverVideo } from '@/components/ui/HoverVideo'
import { pickVideo } from '@/lib/mediaAssets'

export function HyperEffectsPage() {
  const launch = useLaunchRegistryItem()

  return (
    <div className="p-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Hyper Effects</h1>
          <p className="mt-1 text-sm text-zinc-500">Real HyperFrames registry effects — hover to preview, click to mount on the timeline.</p>
        </div>
        <div className="text-xs text-zinc-500">{registryItems.length} effects</div>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {registryItems.map((item, index) => (
          <button
            key={item.name}
            onClick={() => void launch(item)}
            className="group overflow-hidden rounded-2xl border border-[#27272a] bg-[#18181b] text-left transition hover:border-violet-400/40"
          >
            <div className="relative aspect-video overflow-hidden bg-[#0f0f11]">
              <HoverVideo src={pickVideo(index)} className="absolute inset-0" />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/10" />
              <div className="absolute left-2 top-2 rounded-md bg-black/60 px-2 py-1 text-[10px] font-medium text-zinc-200 backdrop-blur">
                {item.type.replace('hyperframes:', '')}
              </div>
              <div className="absolute inset-0 flex items-center justify-center opacity-0 transition group-hover:opacity-100">
                <span className="inline-flex items-center gap-2 rounded-full bg-white/95 px-4 py-2 text-xs font-semibold text-black shadow-lg">
                  <Play size={13} fill="currentColor" /> Open in Studio
                </span>
              </div>
            </div>
            <div className="p-3">
              <div className="text-sm font-semibold text-white">{item.title}</div>
              <p className="mt-1 line-clamp-2 text-xs text-zinc-500">{item.description}</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {(item.tags ?? []).slice(0, 3).map((t) => (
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
