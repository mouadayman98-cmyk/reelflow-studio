import { useRef } from 'react'
import { Upload } from 'lucide-react'

export function Dropzone({ onFiles, label }: { onFiles: (files: File[]) => void; label?: string }) {
  const inputRef = useRef<HTMLInputElement>(null)
  return (
    <div
      className="flex h-40 cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-[#3a3a4a] bg-[#12121a] text-zinc-400 transition hover:border-brand/50"
      onClick={() => inputRef.current?.click()}
    >
      <Upload size={20} className="text-brand" />
      <span className="text-sm font-medium text-zinc-200">{label ?? 'Add your footage'}</span>
      <span className="text-xs">Drag &amp; drop files or click to browse</span>
      <input
        ref={inputRef}
        type="file"
        multiple
        className="hidden"
        onChange={(e) => {
          const files = Array.from(e.target.files ?? [])
          if (files.length > 0) onFiles(files)
          e.target.value = ''
        }}
      />
    </div>
  )
}
