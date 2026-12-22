import type { ReactNode } from 'react'
import { useEditorStore } from '@/store/useEditorStore'
import type { Layer, TextLayer, ShapeLayer, VideoLayer, AudioLayer, ImageLayer } from '@/engine/types'

export function InspectorPanel() {
  const layer = useEditorStore((s) => s.composition.layers.find((l) => l.id === s.selectedLayerId) ?? null)
  const composition = useEditorStore((s) => s.composition)
  const updateLayer = useEditorStore((s) => s.updateLayer)
  const updateLayerTransform = useEditorStore((s) => s.updateLayerTransform)
  const setBackground = useEditorStore((s) => s.setBackground)

  if (!layer) {
    return (
      <div className="h-full overflow-y-auto p-4">
        <Section title="Composition">
          <Row label="Nom">
            <span className="text-xs text-zinc-300">{composition.name}</span>
          </Row>
          <Row label="Taille">
            <span className="text-xs text-zinc-300">{composition.width} Ã— {composition.height}</span>
          </Row>
          <Row label="FPS">
            <span className="text-xs text-zinc-300">{composition.fps}</span>
          </Row>
          <Row label="DurÃ©e">
            <span className="text-xs text-zinc-300">{composition.duration.toFixed(2)}s</span>
          </Row>
          <Row label="Fond">
            <input type="color" value={composition.background} onChange={(e) => setBackground(e.target.value)} className="h-8 w-10 cursor-pointer rounded border border-surface-border bg-transparent" />
          </Row>
        </Section>
        <div className="mt-6 rounded-lg border border-dashed border-surface-border bg-surface-bg/40 p-4 text-xs leading-relaxed text-zinc-500">
          SÃ©lectionnez un calque dans la timeline ou sur le canvas pour modifier ses propriÃ©tÃ©s.
        </div>
      </div>
    )
  }

  const setTransform = (patch: Partial<Layer['transform']>) => updateLayerTransform(layer.id, patch)
  const setLayer = (patch: Partial<Layer>) => updateLayer(layer.id, patch)

  return (
    <div className="h-full overflow-y-auto p-4">
      <Section title="Calque">
        <Row label="Nom">
          <input className={inputCls} value={layer.name} onChange={(e) => setLayer({ name: e.target.value } as Partial<Layer>)} />
        </Row>
        <Row label="Type">
          <span className="text-xs capitalize text-zinc-400">{layer.type}</span>
        </Row>
        <Row label="DÃ©but">
          <NumInput value={layer.start} onChange={(v) => setLayer({ start: Math.max(0, v) } as Partial<Layer>)} step={0.1} />
        </Row>
        <Row label="DurÃ©e">
          <NumInput value={layer.duration} onChange={(v) => setLayer({ duration: Math.max(0.1, v) } as Partial<Layer>)} step={0.1} />
        </Row>
      </Section>

      <Section title="Transform">
        <Row label="X">
          <NumInput value={layer.transform.x} onChange={(v) => setTransform({ x: v })} step={1} />
        </Row>
        <Row label="Y">
          <NumInput value={layer.transform.y} onChange={(v) => setTransform({ y: v })} step={1} />
        </Row>
        <Row label="Scale">
          <NumInput value={layer.transform.scale} onChange={(v) => setTransform({ scale: v })} step={0.05} min={0.05} />
        </Row>
        <Row label="Rotation">
          <NumInput value={layer.transform.rotation} onChange={(v) => setTransform({ rotation: v })} step={1} />
        </Row>
        <Row label="OpacitÃ©">
          <div className="flex items-center gap-2">
            <input type="range" min={0} max={1} step={0.01} value={layer.transform.opacity} onChange={(e) => setTransform({ opacity: Number(e.target.value) })} className="w-24 accent-[#8b5cf6]" />
            <span className="w-10 text-right text-[11px] text-zinc-400">{Math.round(layer.transform.opacity * 100)}%</span>
          </div>
        </Row>
      </Section>

      {layer.type === 'text' && <TextInspector layer={layer} onChange={(p) => setLayer(p as Partial<Layer>)} />}
      {layer.type === 'shape' && <ShapeInspector layer={layer} onChange={(p) => setLayer(p as Partial<Layer>)} />}
      {(layer.type === 'video' || layer.type === 'audio') && <MediaInspector layer={layer as VideoLayer | AudioLayer} onChange={(p) => setLayer(p as Partial<Layer>)} />}
      {layer.type === 'image' && <ImageInspector layer={layer as ImageLayer} onChange={(p) => setLayer(p as Partial<Layer>)} />}

      <Section title="Transition">
        <Row label="EntrÃ©e">
          <span className="text-xs text-zinc-300">{layer.transitionIn?.type ?? 'Aucune'}</span>
        </Row>
        <Row label="DurÃ©e">
          <span className="text-xs text-zinc-400">{layer.transitionIn ? `${layer.transitionIn.duration.toFixed(2)}s` : '-'}</span>
        </Row>
      </Section>
    </div>
  )
}

function TextInspector({ layer, onChange }: { layer: TextLayer; onChange: (p: Partial<TextLayer>) => void }) {
  return (
    <>
      <Section title="Texte">
        <div className="space-y-2">
          <textarea
            className={cn(inputCls, 'min-h-[72px] w-full resize-y')}
            value={layer.text}
            onChange={(e) => onChange({ text: e.target.value })}
          />
        </div>
      </Section>
      <Section title="Typographie">
        <Row label="Taille">
          <NumInput value={layer.fontSize} onChange={(v) => onChange({ fontSize: v })} step={1} min={8} />
        </Row>
        <Row label="Poids">
          <NumInput value={layer.fontWeight} onChange={(v) => onChange({ fontWeight: v })} step={100} min={100} />
        </Row>
        <Row label="Align">
          <select className={inputCls} value={layer.align} onChange={(e) => onChange({ align: e.target.value as TextLayer['align'] })}>
            <option value="left">Gauche</option>
            <option value="center">Centre</option>
            <option value="right">Droite</option>
          </select>
        </Row>
        <Row label="Ligne">
          <NumInput value={layer.lineHeight} onChange={(v) => onChange({ lineHeight: v })} step={0.05} min={0.8} />
        </Row>
      </Section>
      <Section title="Couleurs">
        <Row label="Texte">
          <input type="color" value={safeColor(layer.color)} onChange={(e) => onChange({ color: e.target.value })} className="h-8 w-10 cursor-pointer rounded border border-surface-border bg-transparent" />
        </Row>
        <Row label="Fond">
          <input className={inputCls} value={layer.background} onChange={(e) => onChange({ background: e.target.value })} placeholder="transparent / #000000" />
        </Row>
      </Section>
    </>
  )
}

function ShapeInspector({ layer, onChange }: { layer: ShapeLayer; onChange: (p: Partial<ShapeLayer>) => void }) {
  return (
    <Section title="Forme">
      <Row label="Type">
        <select className={inputCls} value={layer.shape} onChange={(e) => onChange({ shape: e.target.value as ShapeLayer['shape'] })}>
          <option value="rect">Rectangle</option>
          <option value="ellipse">Ellipse</option>
        </select>
      </Row>
      <Row label="Largeur">
        <NumInput value={layer.width} onChange={(v) => onChange({ width: v })} step={1} min={1} />
      </Row>
      <Row label="Hauteur">
        <NumInput value={layer.height} onChange={(v) => onChange({ height: v })} step={1} min={1} />
      </Row>
      <Row label="Rayon">
        <NumInput value={layer.radius} onChange={(v) => onChange({ radius: v })} step={1} min={0} />
      </Row>
      <Row label="Remplissage">
        <input type="color" value={safeColor(layer.fill)} onChange={(e) => onChange({ fill: e.target.value })} className="h-8 w-10 cursor-pointer rounded border border-surface-border bg-transparent" />
      </Row>
      <Row label="Contour">
        <input type="color" value={safeColor(layer.stroke === 'transparent' ? '#000000' : layer.stroke)} onChange={(e) => onChange({ stroke: e.target.value })} className="h-8 w-10 cursor-pointer rounded border border-surface-border bg-transparent" />
      </Row>
    </Section>
  )
}

function MediaInspector({ layer, onChange }: { layer: VideoLayer | AudioLayer; onChange: (p: Partial<VideoLayer | AudioLayer>) => void }) {
  return (
    <Section title="Audio / MÃ©dia">
      <Row label="Volume">
        <div className="flex items-center gap-2">
          <input type="range" min={0} max={1} step={0.01} value={layer.volume} onChange={(e) => onChange({ volume: Number(e.target.value) })} className="w-24 accent-[#8b5cf6]" />
          <span className="w-10 text-right text-[11px] text-zinc-400">{Math.round(layer.volume * 100)}%</span>
        </div>
      </Row>
      <Row label="Muet">
        <label className="flex items-center gap-2 text-xs text-zinc-300">
          <input type="checkbox" checked={layer.muted} onChange={(e) => onChange({ muted: e.target.checked })} className="accent-[#8b5cf6]" />
          {layer.muted ? 'Oui' : 'Non'}
        </label>
      </Row>
      {'fit' in layer && (
        <Row label="Fit">
          <select className={inputCls} value={(layer as VideoLayer).fit} onChange={(e) => onChange({ fit: e.target.value as VideoLayer['fit'] } as Partial<VideoLayer>)}>
            <option value="cover">Cover</option>
            <option value="contain">Contain</option>
            <option value="fill">Fill</option>
          </select>
        </Row>
      )}
    </Section>
  )
}

function ImageInspector({ layer, onChange }: { layer: ImageLayer; onChange: (p: Partial<ImageLayer>) => void }) {
  return (
    <Section title="Image">
      <Row label="Fit">
        <select className={inputCls} value={layer.fit} onChange={(e) => onChange({ fit: e.target.value as ImageLayer['fit'] })}>
          <option value="cover">Cover</option>
          <option value="contain">Contain</option>
          <option value="fill">Fill</option>
        </select>
      </Row>
      <Row label="Source">
        <span className="block max-w-[150px] truncate text-[10px] text-zinc-500" title={layer.src}>{layer.src}</span>
      </Row>
    </Section>
  )
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mb-4 border-b border-surface-border pb-4 last:border-b-0">
      <h4 className="mb-3 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">{title}</h4>
      <div className="space-y-2">{children}</div>
    </section>
  )
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="flex items-center justify-between gap-3">
      <span className="text-xs text-zinc-400">{label}</span>
      <div className="flex items-center">{children}</div>
    </label>
  )
}

function NumInput({ value, onChange, step = 1, min }: { value: number; onChange: (v: number) => void; step?: number; min?: number }) {
  return (
    <input
      type="number"
      className={cn(inputCls, 'w-24')}
      value={Number.isFinite(value) ? Math.round(value * 1000) / 1000 : 0}
      step={step}
      min={min}
      onChange={(e) => onChange(Number(e.target.value))}
    />
  )
}

function safeColor(value: string): string {
  if (/^#[0-9a-fA-F]{6}$/.test(value)) return value
  return '#8b5cf6'
}

const inputCls =
  'rounded-md border border-surface-border bg-surface-bg px-2 py-1.5 text-xs text-zinc-200 outline-none focus:border-brand/60'

function cn(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(' ')
}

