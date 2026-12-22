import { themeTokens } from '@/config/themes'

const themeNames = Object.keys(themeTokens)

export function BrandKitsPage() {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-white">Brand kits</h1>
      <p className="mt-1 text-sm text-zinc-500">Préréglages de marque disponibles pour vos vidéos.</p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {themeNames.map((name) => {
          const tokens = themeTokens[name]
          return (
            <div key={name} className="rounded-2xl border border-[#27272a] bg-[#18181b] p-4">
              <div className="text-sm font-semibold text-white">{name}</div>
              <div className="mt-2 space-y-1 text-xs text-zinc-400">
                <div><span className="text-zinc-500">bg:</span> {tokens['--bg']}</div>
                <div><span className="text-zinc-500">fg:</span> {tokens['--fg']}</div>
                <div><span className="text-zinc-500">brand:</span> {tokens['--brand']}</div>
                <div><span className="text-zinc-500">accent:</span> {tokens['--accent']}</div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
