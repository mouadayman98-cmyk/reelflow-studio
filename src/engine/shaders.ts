// Adapted from Hyperframes shader-transitions (packages/shader-transitions).
// WebGL fragment shaders used for clip-to-clip transitions.

import { getFragSource as getRealFragSource, SHADER_NAMES as REAL_SHADER_NAMES } from './shaders/realRegistry'
import type { ShaderName as RealShaderName } from './shaders/realRegistry'

export const VERT_SRC = `
attribute vec2 a_pos;
varying vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  v_uv.y = 1.0 - v_uv.y;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`.trim()

const H = `
precision mediump float;
varying vec2 v_uv;
uniform sampler2D u_from;
uniform sampler2D u_to;
uniform float u_progress;
uniform vec2 u_resolution;
uniform vec3 u_accent;
uniform vec3 u_accent_dark;
uniform vec3 u_accent_bright;
`.trim()

const NOISE = `
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vnoise(vec2 p){vec2 i=floor(p),f=fract(p);
f=f*f*f*(f*(f*6.-15.)+10.);
return mix(mix(hash(i),hash(i+vec2(1.0,0.0)),f.x),
mix(hash(i+vec2(0.0,1.0)),hash(i+vec2(1.0,1.0)),f.x),f.y);}
float fbm(vec2 p){float v=0.0,a=0.5; mat2 R=mat2(.8,.6,-.6,.8);
for(int i=0;i<5;i++){v+=a*vnoise(p);p=R*p*2.02;a*=.5;}return v;}
`.trim()

export type LocalShaderName =
  | 'cross-dissolve'
  | 'wipe-left'
  | 'wipe-right'
  | 'zoom-in'
  | 'zoom-out'
  | 'glitch'
  | 'flash'

export type ShaderName = LocalShaderName | RealShaderName

const shaders: Record<string, string> = {
  'cross-dissolve': `
${H}
void main() {
  vec4 A = texture2D(u_from, v_uv);
  vec4 B = texture2D(u_to, v_uv);
  gl_FragColor = mix(A, B, clamp(u_progress, 0.0, 1.0));
}
`.trim(),

  'wipe-left': `
${H}
void main() {
  vec4 A = texture2D(u_from, v_uv);
  vec4 B = texture2D(u_to, v_uv);
  float edge = smoothstep(u_progress - 0.02, u_progress + 0.02, v_uv.x);
  vec3 glow = u_accent_bright * (1.0 - smoothstep(0.0, 0.04, abs(v_uv.x - u_progress))) * 0.35;
  vec3 col = mix(B.rgb, A.rgb, edge) + glow;
  gl_FragColor = vec4(col, 1.0);
}
`.trim(),

  'wipe-right': `
${H}
void main() {
  vec4 A = texture2D(u_from, v_uv);
  vec4 B = texture2D(u_to, v_uv);
  float p = 1.0 - u_progress;
  float edge = smoothstep(p - 0.02, p + 0.02, v_uv.x);
  vec3 glow = u_accent_bright * (1.0 - smoothstep(0.0, 0.04, abs(v_uv.x - p))) * 0.35;
  vec3 col = mix(A.rgb, B.rgb, edge) + glow;
  gl_FragColor = vec4(col, 1.0);
}
`.trim(),

  'zoom-in': `
${H}
void main() {
  vec2 c = v_uv - 0.5;
  float zFrom = 1.0 + u_progress * 0.25;
  float zTo = 1.25 - u_progress * 0.25;
  vec4 A = texture2D(u_from, clamp(c / zFrom + 0.5, 0.0, 1.0));
  vec4 B = texture2D(u_to, clamp(c / zTo + 0.5, 0.0, 1.0));
  float fade = smoothstep(0.15, 0.85, u_progress);
  gl_FragColor = mix(A, B, fade);
}
`.trim(),

  'zoom-out': `
${H}
void main() {
  vec2 c = v_uv - 0.5;
  float zFrom = 1.0 - u_progress * 0.2;
  float zTo = 0.8 + u_progress * 0.2;
  vec4 A = texture2D(u_from, clamp(c / zFrom + 0.5, 0.0, 1.0));
  vec4 B = texture2D(u_to, clamp(c / zTo + 0.5, 0.0, 1.0));
  float fade = smoothstep(0.1, 0.9, u_progress);
  gl_FragColor = mix(A, B, fade);
}
`.trim(),

  glitch: `
${H}
float rand(vec2 co){return fract(sin(dot(co,vec2(12.9898,78.233)))*43758.5453);}
void main() {
  float inten = u_progress * (1.0 - u_progress) * 4.0;
  float lineY = floor(v_uv.y * 60.0) / 60.0;
  float lineDisp = (rand(vec2(lineY, floor(u_progress * 17.0))) - 0.5) * 0.18 * inten;
  vec2 block = floor(v_uv * vec2(12.0, 8.0));
  float br = rand(block + vec2(floor(u_progress * 11.0)));
  float ba = step(0.83, br) * inten;
  vec2 bd = (vec2(rand(block * 2.1), rand(block * 3.7)) - 0.5) * 0.35 * ba;
  vec2 uv = clamp(v_uv + vec2(lineDisp, 0.0) + bd, 0.0, 1.0);
  float shift = inten * 0.035;
  float r = texture2D(u_from, uv + vec2(shift, 0.0)).r;
  float g = texture2D(u_from, uv).g;
  float b = texture2D(u_from, uv - vec2(shift, 0.0)).b;
  vec3 col = vec3(r, g, b);
  col -= step(0.5, fract(v_uv.y * u_resolution.y * 0.5)) * 0.05 * inten;
  gl_FragColor = mix(vec4(col, 1.0), texture2D(u_to, v_uv), u_progress);
}
`.trim(),

  flash: `
${H}
void main() {
  vec4 A = texture2D(u_from, v_uv);
  vec4 B = texture2D(u_to, v_uv);
  float toWhite = smoothstep(0.0, 0.45, u_progress);
  vec3 fromC = mix(A.rgb, vec3(1.0), toWhite);
  float fromWhite = 1.0 - smoothstep(0.5, 1.0, u_progress);
  vec3 toC = mix(B.rgb, vec3(1.0), fromWhite);
  gl_FragColor = vec4(mix(fromC, toC, smoothstep(0.35, 0.65, u_progress)), 1.0);
}
`.trim(),
}

export const SHADER_NAMES: ShaderName[] = [...Object.keys(shaders), ...REAL_SHADER_NAMES] as ShaderName[]

export function getFragSource(name: string): string {
  if (Object.prototype.hasOwnProperty.call(shaders, name)) return shaders[name]
  // Fall back to the real HyperFrames shader registry (packages/shader-transitions)
  return getRealFragSource(name)
}

export interface TransitionUniforms {
  progress: number
  width: number
  height: number
  accent?: [number, number, number]
  accentDark?: [number, number, number]
  accentBright?: [number, number, number]
}
