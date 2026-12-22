import { VERT_SRC, getFragSource, SHADER_NAMES, type ShaderName, type TransitionUniforms } from './shaders'
import type { TransitionType } from './types'

export function transitionTypeToShader(type: TransitionType): ShaderName {
  if ((SHADER_NAMES as string[]).includes(type)) return type as ShaderName
  return 'cross-dissolve'
}

type TexSource = TexImageSource

interface ProgramBundle {
  program: WebGLProgram
  attribPos: number
  uniforms: {
    from: WebGLUniformLocation | null
    to: WebGLUniformLocation | null
    progress: WebGLUniformLocation | null
    resolution: WebGLUniformLocation | null
    accent: WebGLUniformLocation | null
    accentDark: WebGLUniformLocation | null
    accentBright: WebGLUniformLocation | null
  }
}

export class TransitionRenderer {
  private gl: WebGLRenderingContext | null = null
  private programs = new Map<ShaderName, ProgramBundle>()
  private buffer: WebGLBuffer | null = null
  private texA: WebGLTexture | null = null
  private texB: WebGLTexture | null = null
  private canvas: HTMLCanvasElement

  constructor(canvas?: HTMLCanvasElement) {
    this.canvas = canvas ?? document.createElement('canvas')
    this.gl =
      (this.canvas.getContext('webgl', { premultipliedAlpha: false }) as WebGLRenderingContext | null) ||
      (this.canvas.getContext('experimental-webgl') as WebGLRenderingContext | null)
    if (this.gl) this.init()
  }

  get outputCanvas(): HTMLCanvasElement {
    return this.canvas
  }

  get available(): boolean {
    return !!this.gl
  }

  private init() {
    const gl = this.gl!
    const buf = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buf)
    // full-screen quad as two triangles (a_pos in clip space)
    const verts = new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1])
    gl.bufferData(gl.ARRAY_BUFFER, verts, gl.STATIC_DRAW)
    this.buffer = buf
    this.texA = this.createTexture()
    this.texB = this.createTexture()
  }

  private createTexture(): WebGLTexture {
    const gl = this.gl!
    const tex = gl.createTexture()!
    gl.bindTexture(gl.TEXTURE_2D, tex)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    return tex
  }

  private compile(type: WebGLRenderingContext['VERTEX_SHADER'] | WebGLRenderingContext['FRAGMENT_SHADER'], src: string): WebGLShader {
    const gl = this.gl!
    const shader = gl.createShader(type)!
    gl.shaderSource(shader, src)
    gl.compileShader(shader)
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      const info = gl.getShaderInfoLog(shader) || 'shader compile error'
      gl.deleteShader(shader)
      throw new Error(info)
    }
    return shader
  }

  private getProgram(name: ShaderName): ProgramBundle {
    const existing = this.programs.get(name)
    if (existing) return existing
    const gl = this.gl!
    const vs = this.compile(gl.VERTEX_SHADER, VERT_SRC)
    const fs = this.compile(gl.FRAGMENT_SHADER, getFragSource(name))
    const program = gl.createProgram()!
    gl.attachShader(program, vs)
    gl.attachShader(program, fs)
    gl.linkProgram(program)
    gl.deleteShader(vs)
    gl.deleteShader(fs)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      const info = gl.getProgramInfoLog(program) || 'program link error'
      gl.deleteProgram(program)
      throw new Error(info)
    }
    const bundle: ProgramBundle = {
      program,
      attribPos: gl.getAttribLocation(program, 'a_pos'),
      uniforms: {
        from: gl.getUniformLocation(program, 'u_from'),
        to: gl.getUniformLocation(program, 'u_to'),
        progress: gl.getUniformLocation(program, 'u_progress'),
        resolution: gl.getUniformLocation(program, 'u_resolution'),
        accent: gl.getUniformLocation(program, 'u_accent'),
        accentDark: gl.getUniformLocation(program, 'u_accent_dark'),
        accentBright: gl.getUniformLocation(program, 'u_accent_bright'),
      },
    }
    this.programs.set(name, bundle)
    return bundle
  }

  render(
    name: ShaderName,
    from: TexSource,
    to: TexSource,
    width: number,
    height: number,
    uniforms: TransitionUniforms,
  ): HTMLCanvasElement | null {
    const gl = this.gl
    if (!gl) return null
    if (this.canvas.width !== width || this.canvas.height !== height) {
      this.canvas.width = width
      this.canvas.height = height
    }
    gl.viewport(0, 0, width, height)
    gl.clearColor(0, 0, 0, 1)
    gl.clear(gl.COLOR_BUFFER_BIT)

    const prog = this.getProgram(name)
    gl.useProgram(prog.program)

    gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer)
    gl.enableVertexAttribArray(prog.attribPos)
    gl.vertexAttribPointer(prog.attribPos, 2, gl.FLOAT, false, 0, 0)

    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D, this.texA)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, from)
    gl.uniform1i(prog.uniforms.from, 0)

    gl.activeTexture(gl.TEXTURE1)
    gl.bindTexture(gl.TEXTURE_2D, this.texB)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, to)
    gl.uniform1i(prog.uniforms.to, 1)

    gl.uniform1f(prog.uniforms.progress, uniforms.progress)
    gl.uniform2f(prog.uniforms.resolution, width, height)
    const a = uniforms.accent ?? [0.133, 0.773, 0.369]
    const ad = uniforms.accentDark ?? [0.08, 0.45, 0.2]
    const ab = uniforms.accentBright ?? [0.52, 0.9, 0.4]
    gl.uniform3f(prog.uniforms.accent, a[0], a[1], a[2])
    gl.uniform3f(prog.uniforms.accentDark, ad[0], ad[1], ad[2])
    gl.uniform3f(prog.uniforms.accentBright, ab[0], ab[1], ab[2])

    gl.drawArrays(gl.TRIANGLES, 0, 6)
    return this.canvas
  }

  dispose() {
    const gl = this.gl
    if (!gl) return
    for (const p of this.programs.values()) gl.deleteProgram(p.program)
    this.programs.clear()
    if (this.texA) gl.deleteTexture(this.texA)
    if (this.texB) gl.deleteTexture(this.texB)
    if (this.buffer) gl.deleteBuffer(this.buffer)
    this.gl = null
  }
}
