const posts = [
  { author: '@creator1', text: 'Super montage !', likes: '1.2K' },
  { author: '@creator2', text: 'Encore une excellente vidéo', likes: '856' },
  { author: '@creator3', text: 'Le nouveau template est génial', likes: '2.4K' },
]

export function CommunityPage() {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-white">Community</h1>
      <p className="mt-1 text-sm text-zinc-500">Échanges et publications de la communauté.</p>

      <div className="mt-6 space-y-3">
        {posts.map((post) => (
          <div key={post.author} className="rounded-2xl border border-[#27272a] bg-[#18181b] p-4">
            <div className="text-sm font-semibold text-white">{post.author}</div>
            <div className="mt-1 text-sm text-zinc-300">{post.text}</div>
            <div className="mt-2 text-xs text-zinc-500">❤️ {post.likes}</div>
          </div>
        ))}
      </div>
    </div>
  )
}
