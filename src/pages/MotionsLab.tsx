import { registryItems } from '@/registry/items'
import { useLaunchRegistryItem } from '@/lib/registryLaunch'

const filters = ['On camera', 'Aspect ratio', 'Video type', 'Industry', 'More filters']

export function MotionsLabPage() {
  const launch = useLaunchRegistryItem()

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-white">Pick a reference</h1>
      <p className="mt-1 text-sm text-zinc-500">Choisissez une référence parmi les meilleurs créateurs de la plateforme.</p>

      {/* Filter pills */}
      <div className="mt-4 flex flex-wrap gap-2">
        {filters.map((f) => (
          <button
            key={f}
            className="rounded-full border border-[#27272a] bg-[#18181b] px-3 py-1.5 text-xs text-zinc-400 transition hover:border-brand/40 hover:text-zinc-200"
          >
            {f}
          </button>
        ))}
      </div>

      {/* Reference grid (real registry items) */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {registryItems.map((item) => (
          <div
            key={item.name}
            onClick={() => void launch(item)}
            className="cursor-pointer rounded-2xl border border-[#27272a] bg-[#18181b] p-4 transition hover:border-brand/40"
          >
            <div className="text-sm font-semibold text-white">{item.title}</div>
            <div className="mt-1 text-xs text-zinc-500">{item.description}</div>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {(item.tags ?? []).slice(0, 3).map((t) => (
                <span key={t} className="rounded-full border border-[#27272a] bg-[#0f0f11] px-2 py-0.5 text-[10px] text-zinc-400">{t}</span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
