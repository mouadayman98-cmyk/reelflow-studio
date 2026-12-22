import { getActiveProvider, type AiSettings, type ChatMessage } from '@/store/useAiStore'
import { useEditorStore } from '@/store/useEditorStore'
import { SHADER_NAMES } from '@/engine/shaders'
import { skills as SKILLS } from '@/skills'
import type { AspectRatio, Layer, TransitionType } from '@/engine/types'

export interface ToolCall {
  name: string
  arguments: Record<string, unknown>
}

export interface AiActionResult {
  ok: boolean
  message: string
}

const TOOL_DEFINITIONS = [
  {
    type: 'function',
    function: {
      name: 'set_aspect_ratio',
      description: 'Change le format du projet vidéo.',
      parameters: {
        type: 'object',
        properties: {
          ratio: { type: 'string', enum: ['16:9', '9:16', '1:1'] },
        },
        required: ['ratio'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'add_caption',
      description: 'Ajoute un texte / sous-titre sur la timeline.',
      parameters: {
        type: 'object',
        properties: {
          text: { type: 'string', description: 'Texte à afficher' },
          start: { type: 'number', description: 'Début en secondes (optionnel)' },
          duration: { type: 'number', description: 'Durée en secondes (optionnel)' },
          fontSize: { type: 'number' },
          color: { type: 'string' },
          y: { type: 'number', description: 'Position verticale (offset Y, 0 = centre)' },
        },
        required: ['text'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'cut_clip',
      description: 'Coupe le calque sélectionné (ou un calque par id) au temps indiqué.',
      parameters: {
        type: 'object',
        properties: {
          time: { type: 'number', description: 'Temps de coupe en secondes. Par défaut: playhead.' },
          layerId: { type: 'string', description: 'ID du calque (optionnel)' },
        },
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'split_at_playhead',
      description: 'Divise le calque sélectionné (ou le premier calque) au temps de la tête de lecture (playhead).',
      parameters: {
        type: 'object',
        properties: {
          layerId: { type: 'string', description: 'ID du calque (optionnel, sinon sélectionné)' },
        },
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'add_caption_preset',
      description: 'Ajoute un sous-titre/caption via un preset de caption (title/subtitle/kicker).',
      parameters: {
        type: 'object',
        properties: {
          preset: { type: 'string', enum: ['title', 'subtitle', 'kicker'] },
          text: { type: 'string', description: 'Texte personnalisé (optionnel)' },
          start: { type: 'number', description: 'Début en secondes (optionnel)' },
          duration: { type: 'number', description: 'Durée en secondes (optionnel)' },
        },
        required: ['preset'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'apply_shader_transition',
      description: 'Applique une transition shader WebGL (depuis le registre HyperFrames) au calque sélectionné.',
      parameters: {
        type: 'object',
        properties: {
          type: { type: 'string', description: 'Nom du shader (ex: domain-warp, ridged-burn, whip-pan, sdf-iris, ripple-waves, gravitational-lens, cinematic-zoom, chromatic-split, swirl-vortex, thermal-distortion, flash-through-white, cross-warp-morph, light-leak)' },
          position: { type: 'string', enum: ['in', 'out'] },
          layerId: { type: 'string' },
        },
        required: ['type'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'set_camera_transform',
      description: 'Met à jour la transform (x, y, scale, rotation, opacité) du calque sélectionné.',
      parameters: {
        type: 'object',
        properties: {
          x: { type: 'number' },
          y: { type: 'number' },
          scale: { type: 'number' },
          rotation: { type: 'number' },
          opacity: { type: 'number' },
          layerId: { type: 'string' },
        },
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'apply_lut_color_grade',
      description: 'Applique une LUT color grade (ambiance) au projet/composition.',
      parameters: {
        type: 'object',
        properties: {
          preset: { type: 'string', enum: ['cinematic', 'warm', 'cool', 'neon', 'bw'] },
        },
        required: ['preset'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'remove_layer',
      description: 'Supprime le calque sélectionné ou un calque par id.',
      parameters: {
        type: 'object',
        properties: { layerId: { type: 'string' } },
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'set_playhead',
      description: 'Déplace la tête de lecture.',
      parameters: {
        type: 'object',
        properties: { time: { type: 'number' } },
        required: ['time'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'add_transition',
      description: 'Ajoute une transition au calque sélectionné.',
      parameters: {
        type: 'object',
        properties: {
          type: {
            type: 'string',
            enum: ['cross-dissolve', 'wipe-left', 'wipe-right', 'zoom-in', 'zoom-out', 'glitch', 'flash'],
          },
          position: { type: 'string', enum: ['in', 'out'] },
          layerId: { type: 'string' },
        },
        required: ['type'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'apply_color_grade',
      description: 'Applique une ambiance couleur au fond/projet (grade simple).',
      parameters: {
        type: 'object',
        properties: {
          preset: { type: 'string', enum: ['cinematic', 'warm', 'cool', 'neon', 'bw'] },
        },
        required: ['preset'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'rename_layer',
      description: 'Renomme un calque.',
      parameters: {
        type: 'object',
        properties: { layerId: { type: 'string' }, name: { type: 'string' } },
        required: ['name'],
      },
    },
  },
]

function buildSystemPrompt(): string {
  const state = useEditorStore.getState()
  const comp = state.composition
  const selected = state.selectedLayerId
  const layers = comp.layers
    .map((l) => `- ${l.id} | ${l.type} | "${l.name}" | track=${l.track} | start=${l.start.toFixed(2)}s dur=${l.duration.toFixed(2)}s`)
    .join('\n')
  const skillLines = SKILLS.map((s) => `- ${s.name}: ${s.description}`).join('\n')
  return `Tu es SmartStudio AI, un assistant de montage vidéo intégré dans un éditeur web.
Tu aides l'utilisateur à modifier la composition en appelant les outils disponibles.
Réponds en français, de façon concise et utile.
Si l'utilisateur demande une action, appelle l'outil correspondant.
Si aucune action n'est nécessaire, réponds normalement.

ÉTAT ACTUEL:
- Composition: "${comp.name}" (${comp.width}x${comp.height}, ${comp.fps}fps, durée ${comp.duration.toFixed(2)}s)
- Playhead: ${state.currentTime.toFixed(2)}s
- Calque sélectionné: ${selected ?? 'aucun'}
- Calques:
${layers || '- (aucun)'}
- Compétences HyperFrames officielles:
${skillLines}`
}

export function executeToolCall(call: ToolCall): AiActionResult {
  const store = useEditorStore.getState()
  const args = call.arguments || {}
  const selectedId = (args.layerId as string | undefined) || store.selectedLayerId

  switch (call.name) {
    case 'set_aspect_ratio': {
      const ratio = args.ratio as AspectRatio
      if (!['16:9', '9:16', '1:1'].includes(ratio)) return { ok: false, message: `Ratio invalide: ${String(ratio)}` }
      store.setAspectRatio(ratio)
      return { ok: true, message: `Format changé en ${ratio}.` }
    }
    case 'add_caption': {
      const text = String(args.text ?? 'Titre')
      const start = typeof args.start === 'number' ? args.start : store.currentTime
      const duration = typeof args.duration === 'number' ? args.duration : 4
      const fontSize = typeof args.fontSize === 'number' ? args.fontSize : 56
      const color = typeof args.color === 'string' ? args.color : '#ffffff'
      const y = typeof args.y === 'number' ? args.y : 0
      store.addTextLayer({ text, start, duration, fontSize, color, name: text.slice(0, 24) || 'Texte', transform: { x: 0, y, scale: 1, rotation: 0, opacity: 1 } })
      return { ok: true, message: `Sous-titre ajouté: "${text}".` }
    }
    case 'cut_clip': {
      const time = typeof args.time === 'number' ? args.time : store.currentTime
      if (!selectedId) return { ok: false, message: 'Aucun calque sélectionné pour la coupe.' }
      store.selectLayer(selectedId)
      if (typeof args.time === 'number') store.setCurrentTime(time)
      store.splitSelectedAtPlayhead()
      return { ok: true, message: `Calque coupé à ${time.toFixed(2)}s.` }
    }
    case 'split_at_playhead': {
      let layerId = (args.layerId as string | undefined) || store.selectedLayerId
      if (!layerId) {
        const first = store.composition.layers[0]
        if (!first) return { ok: false, message: 'Aucun calque disponible pour la division.' }
        layerId = first.id
      }
      store.selectLayer(layerId)
      store.splitSelectedAtPlayhead()
      return { ok: true, message: `Calque divisé au playhead (${store.currentTime.toFixed(2)}s).` }
    }
    case 'add_caption_preset': {
      const preset = String(args.preset ?? 'title')
      const presets: Record<string, { text: string; fontSize: number }> = {
        title: { text: 'Titre', fontSize: 64 },
        subtitle: { text: 'Sous-titre', fontSize: 32 },
        kicker: { text: 'Énoncé', fontSize: 24 },
      }
      const def = presets[preset] ?? presets.title
      const text = typeof args.text === 'string' && args.text ? args.text : def.text
      const start = typeof args.start === 'number' ? args.start : store.currentTime
      const duration = typeof args.duration === 'number' ? args.duration : 4
      store.addTextLayer({
        text,
        start,
        duration,
        fontSize: def.fontSize,
        name: text.slice(0, 24) || 'Caption',
        transform: { x: 0, y: 0, scale: 1, rotation: 0, opacity: 1 },
      })
      return { ok: true, message: `Caption preset "${preset}" ajouté: "${text}".` }
    }
    case 'apply_shader_transition': {
      if (!selectedId) return { ok: false, message: 'Aucun calque sélectionné pour la transition shader.' }
      const type = String(args.type ?? '')
      if (!SHADER_NAMES.includes(type as (typeof SHADER_NAMES)[number])) {
        return { ok: false, message: `Shader inconnu: ${type}` }
      }
      const position = (args.position as 'in' | 'out') ?? 'in'
      store.setLayerTransition(selectedId, position, type as TransitionType)
      return { ok: true, message: `Transition shader ${type} ajoutée (${position}).` }
    }
    case 'set_camera_transform': {
      if (!selectedId) return { ok: false, message: 'Aucun calque sélectionné pour la transform.' }
      const patch: Partial<Layer['transform']> = {}
      if (typeof args.x === 'number') patch.x = args.x
      if (typeof args.y === 'number') patch.y = args.y
      if (typeof args.scale === 'number') patch.scale = args.scale
      if (typeof args.rotation === 'number') patch.rotation = args.rotation
      if (typeof args.opacity === 'number') patch.opacity = args.opacity
      store.updateLayerTransform(selectedId, patch)
      return { ok: true, message: 'Transform du calque mis à jour.' }
    }
    case 'apply_lut_color_grade': {
      const preset = String(args.preset ?? 'cinematic')
      const map: Record<string, string> = {
        cinematic: '#0b0f14',
        warm: '#1a120b',
        cool: '#07131a',
        neon: '#0a0f0a',
        bw: '#111111',
      }
      if (!(preset in map)) return { ok: false, message: `Preset invalide: ${preset}` }
      store.setBackground(map[preset])
      return { ok: true, message: `LUT grade "${preset}" appliquée.` }
    }
    case 'remove_layer': {
      if (!selectedId) return { ok: false, message: 'Aucun calque à supprimer.' }
      store.removeLayer(selectedId)
      return { ok: true, message: 'Calque supprimé.' }
    }
    case 'set_playhead': {
      const time = typeof args.time === 'number' ? args.time : 0
      store.setCurrentTime(time)
      return { ok: true, message: `Playhead déplacé à ${time.toFixed(2)}s.` }
    }
    case 'add_transition': {
      if (!selectedId) return { ok: false, message: 'Aucun calque sélectionné pour la transition.' }
      const type = (args.type as TransitionType) ?? 'cross-dissolve'
      const position = (args.position as 'in' | 'out') ?? 'in'
      store.setLayerTransition(selectedId, position, type)
      return { ok: true, message: `Transition ${type} ajoutée (${position}).` }
    }
    case 'apply_color_grade': {
      const preset = String(args.preset ?? 'cinematic')
      const map: Record<string, string> = {
        cinematic: '#0b0f14',
        warm: '#1a120b',
        cool: '#07131a',
        neon: '#0a0f0a',
        bw: '#111111',
      }
      store.setBackground(map[preset] ?? '#0b0f14')
      // also tint selected text if any for visible feedback
      return { ok: true, message: `Ambiance "${preset}" appliquée.` }
    }
    case 'rename_layer': {
      if (!selectedId) return { ok: false, message: 'Aucun calque à renommer.' }
      const name = String(args.name ?? '').trim()
      if (!name) return { ok: false, message: 'Nom invalide.' }
      store.updateLayer(selectedId, { name } as Partial<import('@/engine/types').Layer>)
      return { ok: true, message: `Calque renommé en "${name}".` }
    }
    default:
      return { ok: false, message: `Outil inconnu: ${call.name}` }
  }
}

function extractToolCallsFromMessage(message: unknown): ToolCall[] {
  const m = message as { tool_calls?: Array<{ function?: { name?: string; arguments?: string } }> }
  if (!m?.tool_calls || !Array.isArray(m.tool_calls)) return []
  const calls: ToolCall[] = []
  for (const tc of m.tool_calls) {
    const name = tc.function?.name
    if (!name) continue
    let args: Record<string, unknown> = {}
    try {
      args = tc.function?.arguments ? JSON.parse(tc.function.arguments) : {}
    } catch {
      args = {}
    }
    calls.push({ name, arguments: args })
  }
  return calls
}

function extractJsonToolCalls(text: string): ToolCall[] {
  // Fallback for models without tool calling: look for a JSON block with {tool_calls:[...]}
  const match = text.match(/```json\s*([\s\S]*?)```/i) || text.match(/(\{[\s\S]*"tool_calls"[\s\S]*\})/)
  if (!match) return []
  try {
    const parsed = JSON.parse(match[1])
    if (Array.isArray(parsed.tool_calls)) {
      return parsed.tool_calls.filter((c: { name?: string }) => c && typeof c.name === 'string').map((c: { name: string; arguments?: Record<string, unknown> }) => ({
        name: c.name,
        arguments: c.arguments ?? {},
      }))
    }
  } catch {
    // ignore
  }
  return []
}

export async function sendAiMessage(
  userText: string,
  settings: AiSettings,
  history: ChatMessage[],
): Promise<{ assistantText: string; toolResults: AiActionResult[] }> {
  const provider = getActiveProvider(settings)
  const base = provider.baseUrl.trim().replace(/\/+$/, '')
  const headers: Record<string, string> = { 'Content-Type': 'application/json' }
  if (provider.apiKey.trim()) headers.Authorization = `Bearer ${provider.apiKey.trim()}`

  const messages = [
    { role: 'system', content: buildSystemPrompt() },
    ...history
      .filter((m) => m.role === 'user' || m.role === 'assistant')
      .slice(-12)
      .map((m) => ({ role: m.role, content: m.content })),
    { role: 'user', content: userText },
  ]

  const body: Record<string, unknown> = {
    model: provider.model,
    messages,
    temperature: 0.2,
  }

  // Try with tools first
  let res = await fetch(`${base}/chat/completions`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ ...body, tools: TOOL_DEFINITIONS, tool_choice: 'auto' }),
  })

  // Some local models/endpoints reject tools; fallback without tools
  if (!res.ok && (res.status === 400 || res.status === 422)) {
    const fallbackSystem = buildSystemPrompt() + `

Si tu dois effectuer une action, réponds avec un bloc JSON:
\`\`\`json
{"tool_calls":[{"name":"tool_name","arguments":{...}}],"message":"..."}
\`\`\`
Outils disponibles: set_aspect_ratio, add_caption, cut_clip, split_at_playhead, add_caption_preset, apply_shader_transition, set_camera_transform, apply_lut_color_grade, remove_layer, set_playhead, add_transition, apply_color_grade, rename_layer.`
    res = await fetch(`${base}/chat/completions`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ ...body, messages: [{ role: 'system', content: fallbackSystem }, ...messages.slice(1)] }),
    })
  }

  if (!res.ok) {
    const text = await res.text().catch(() => '')
    throw new Error(`Erreur API (${res.status}): ${text.slice(0, 200)}`)
  }

  const data = (await res.json()) as {
    choices?: Array<{ message?: { content?: string; tool_calls?: Array<{ function?: { name?: string; arguments?: string } }> } }>
  }
  const message = data.choices?.[0]?.message
  const content = message?.content?.trim() || ''

  let toolCalls = extractToolCallsFromMessage(message)
  if (toolCalls.length === 0 && content) {
    toolCalls = extractJsonToolCalls(content)
  }

  const toolResults: AiActionResult[] = []
  for (const call of toolCalls) {
    toolResults.push(executeToolCall(call))
  }

  let assistantText = content
  if (toolCalls.length > 0 && toolResults.length > 0) {
    const summary = toolResults.map((r) => (r.ok ? `✅ ${r.message}` : `⚠️ ${r.message}`)).join('\n')
    // If model returned only tool calls with no text, provide summary
    if (!assistantText || assistantText.startsWith('{')) {
      assistantText = summary
    } else {
      assistantText = `${assistantText}\n\n${summary}`
    }
  }
  if (!assistantText) assistantText = "Action effectuée."

  return { assistantText, toolResults }
}
