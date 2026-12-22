import { ArrowRight } from 'lucide-react'
import { registryItems } from '@/registry/items'
import { useLaunchRegistryItem } from '@/lib/registryLaunch'
import { useEditorStore } from '@/store/useEditorStore'
import { Dropzone } from '@/components/home/Dropzone'
import { kindOf, getMediaDuration } from '@/lib/media'

export function ViralClonePage() {
  const addMediaLayer = useEditorStore((s) => s.addMediaLayer)
  const launch = useLaunchRegistryItem()
  const defaultItem = registryItems[0]

  const handleFiles = async (files: File[]) => {
    for (const file of files) {
      const kind = kindOf(file)
      if (!kind) continue
      const url = URL.createObjectURL(file)
      const duration = kind === 'image' ? 5 : await getMediaDuration(url).catch(() => (kind === 'audio' ? 10 : 8))
      addMediaLayer(kind, url, file.name, duration)
    }
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-white">Viral Clone</h1>
      <p className="mt-1 text-sm text-zinc-500">Comparez la référence originale et votre version cible.</p>

      {/* Comparison view: ORIGINAL -> YOURS */}
      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-[#27272a] bg-[#18181b] p-4">
          <div className="text-sm font-semibold text-zinc-200">ORIGINAL</div>
          <div className="mt-3 flex h-40 items-center justify-center rounded-xl border border-[#27272a] bg-[#0f0f11] text-xs text-zinc-500">reference clip</div>
        </div>
        <div className="relative">
          <div className="rounded-2xl border border-[#27272a] bg-[#18181b] p-4">
            <div className="text-sm font-semibold text-zinc-200">YOURS</div>
            <div className="mt-3 flex h-40 items-center justify-center rounded-xl border border-[#27272a] bg-[#0f0f11] text-xs text-zinc-500">target clip</div>
          </div>
          <ArrowRight className="absolute -right-3 top-1/2 -translate-y-1/2 text-zinc-500" size={24} />
        </div>
      </div>

      {/* Dropzone + Continue CTA */}
      <div className="mt-6">
        <Dropzone onFiles={(f) => void handleFiles(f)} />
      </div>
      <div className="mt-4 flex justify-end">
        <button
          onClick={() => void launch(defaultItem)}
          className="rounded-lg bg-green-500 px-4 py-2 text-sm font-semibold text-black hover:bg-green-400"
        >
          Continue
        </button>
      </div>
    </div>
  )
}
