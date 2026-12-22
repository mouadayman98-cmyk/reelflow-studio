import { useState } from 'react'

const platforms = ['YouTube', 'TikTok', 'Instagram', 'X']

export function PublishPage() {
  const [platform, setPlatform] = useState(platforms[0])
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-white">Publish</h1>
      <p className="mt-1 text-sm text-zinc-500">Configurez la publication de vos vidéos.</p>

      <div className="mt-6 max-w-xl rounded-2xl border border-[#27272a] bg-[#18181b] p-6">
        <div className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-300">Plateforme</label>
            <select
              value={platform}
              onChange={(e) => setPlatform(e.target.value)}
              className="w-full rounded-lg border border-[#27272a] bg-[#0f0f11] px-3 py-2 text-sm text-zinc-200 outline-none focus:border-brand/50"
            >
              {platforms.map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-300">Titre</label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-lg border border-[#27272a] bg-[#0f0f11] px-3 py-2 text-sm text-zinc-200 outline-none focus:border-brand/50"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-300">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="w-full resize-none rounded-lg border border-[#27272a] bg-[#0f0f11] px-3 py-2 text-sm text-zinc-200 outline-none focus:border-brand/50"
            />
          </div>
        </div>
        <button className="mt-4 rounded-lg bg-gradient-to-r from-brand-electric to-brand-glow px-4 py-2 text-sm font-semibold text-white">Publier</button>
      </div>
    </div>
  )
}
