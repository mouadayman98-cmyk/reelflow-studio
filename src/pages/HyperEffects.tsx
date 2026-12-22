import { registryItems } from '@/registry/items'
import { useLaunchRegistryItem } from '@/lib/registryLaunch'

export function HyperEffectsPage() {
  const launch = useLaunchRegistryItem()

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-white">Hyper Effects</h1>
      <p className="mt-1 text-sm text-zinc-500">Galerie de préréglages de motion graphics.</p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {registryItems.map((item) => (
          <div
            key={item.name}
            onClick={() => void launch(item)}
            className="cursor-pointer rounded-2xl border border-[#27272a] bg-[#18181b] p-4 transition hover:border-brand/40"
          >
            {/* Preview */}
            <div className="flex h-24 items-center justify-center rounded-xl border border-[#27272a] bg-[#0f0f11] text-xs text-zinc-500">
              {item.title}
            </div>
            <div className="mt-3 text-sm font-semibold text-white">{item.title}</div>
            <p className="mt-1 text-xs text-zinc-500">{item.description}</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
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
