import { Play } from 'lucide-react'
import { registryItems } from '@/registry/items'
import { useLaunchRegistryItem } from '@/lib/registryLaunch'
import { RichPreview } from '@/components/ui/RichPreview'
import { pickVideo } from '@/lib/mediaAssets'

export function HyperEffectsPage() {
  const launch = useLaunchRegistryItem()

  return (
    <div className="p-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Hyper Effects</h1>
          <p className="mt-1 text-sm text-zinc-500">Real HyperFrames registry effects — live animated previews. Click to mount on the timeline.</p>
        </div>
        <div className="text-xs text-zinc-500">{registryItems.length} effects</div>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {registryItems.map((item, index) => (
          <button
            key={item.name}
            onClick={() => void launch(item)}
            className="group overflow-hidden rounded-2xl border border-[#27272a] bg-[#18181b] text-left transition hover:-translate-y-0.5 hover:border-violet-400/60 hover:shadow-[0_0_0_1px_rgba(139,92,246,0.35),0_16px_40px_rgba(0,0,0,0.45)]"
          >
            <div className="relative aspect-video overflow-hidden bg-[#0a0a12]">
              <RichPreview name={item.name} title={item.title} tags={item.tags} index={index} videoSrc={pickVideo(index)} className="absolute inset-0" />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/10" />
              <div className="absolute left-2 top-2 rounded-md bg-black/60 px-2 py-1 text-[10px] font-medium text-zinc-200 backdrop-blur">
                {item.type.replace('hyperframes:', '')}
              </div>
              <div className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-violet-600/80 text-white opacity-0 shadow-lg backdrop-blur transition group-hover:opacity-100">
                <Play size={12} fill="currentColor" />
              </div>
              <div className="absolute inset-x-0 bottom-0 p-3">
                <div className="text-sm font-semibold text-white drop-shadow">{item.title}</div>
              </div>
            </div>
            <div className="p-3">
              <p className="line-clamp-2 text-xs text-zinc-500">{item.description}</p>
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
