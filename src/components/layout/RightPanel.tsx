import { useState } from 'react'
import { SlidersHorizontal, Bot } from 'lucide-react'
import { cn } from '@/lib/utils'
import { InspectorPanel } from '@/components/inspector/InspectorPanel'
import { AiChatPanel } from '@/components/ai/AiChatPanel'

type Tab = 'inspector' | 'ai'

export function RightPanel() {
  const [tab, setTab] = useState<Tab>('inspector')

  return (
    <aside className="flex w-[340px] min-w-[340px] flex-col border-l border-surface-border bg-surface-panel">
      <div className="flex border-b border-surface-border">
        <button
          onClick={() => setTab('inspector')}
          className={cn(
            'flex flex-1 items-center justify-center gap-2 px-3 py-3 text-xs font-medium',
            tab === 'inspector' ? 'border-b-2 border-brand text-white' : 'text-zinc-400 hover:text-zinc-200',
          )}
        >
          <SlidersHorizontal size={14} />
          Inspecteur
        </button>
        <button
          onClick={() => setTab('ai')}
          className={cn(
            'flex flex-1 items-center justify-center gap-2 px-3 py-3 text-xs font-medium',
            tab === 'ai' ? 'border-b-2 border-brand text-white' : 'text-zinc-400 hover:text-zinc-200',
          )}
        >
          <Bot size={14} />
          Assistant IA
        </button>
      </div>
      <div className="min-h-0 flex-1 overflow-hidden">
        {tab === 'inspector' ? <InspectorPanel /> : <AiChatPanel />}
      </div>
    </aside>
  )
}
