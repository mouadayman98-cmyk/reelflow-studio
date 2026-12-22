const inspirations = [
  { title: 'Viral TikTok', creator: '@creator1', views: '2.1M' },
  { title: 'Product launch', creator: '@creator2', views: '890K' },
  { title: 'Tutorial pro', creator: '@creator3', views: '1.4M' },
]

export function InspirationsPage() {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-white">Inspirations</h1>
      <p className="mt-1 text-sm text-zinc-500">Vidéos et tendances à inspirer votre montage.</p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {inspirations.map((item) => (
          <div key={item.title} className="rounded-2xl border border-[#27272a] bg-[#18181b] p-4">
            <div className="text-sm font-semibold text-white">{item.title}</div>
            <div className="mt-1 text-xs text-zinc-500">{item.creator} · {item.views}</div>
          </div>
        ))}
      </div>
    </div>
  )
}
