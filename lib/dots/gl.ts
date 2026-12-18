// A small WebGL2 renderer with three draw calls: the soft backdrop, the dots
// (round, shaded like pearls) and the thin lines between them. World units are
// CSS pixels at z = 0 with the origin in the middle of the window, so dots can be
// laid out against DOM rectangles.

export type RGB = [number, number, number]

export const CAMERA = 1000 // distance from the camera to z = 0, in px

export const DOT_STRIDE = 13
export const LINE_STRIDE = 12
const LINE_STEPS = 28

const common = /* glsl */ `#version 300 es
precision highp float;
uniform vec2 u_res;
uniform float u_px;
const float CAM = ${CAMERA.toFixed(1)};
vec4 project(vec3 w) { float d = CAM - w.z; return vec4(w.xy * 2.0 / u_res * CAM, 0., d); }`

const dotVS = /* glsl */ `${common}
in vec4 i_pos;      // x, y, z, radius
in vec3 i_lit;
in vec3 i_shade;
in vec3 i_k;        // haze, blur, glow
out vec2 v_q;
flat out vec3 v_lit;
flat out vec3 v_shade;
flat out vec4 v_k;
void main() {
  vec2 q = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2. - 1.;
  vec4 c = project(i_pos.xyz);
  float px = max(.2, i_pos.w * CAM / c.w * u_px); // radius in device pixels
  float pad = 1. + i_k.y + i_k.z * 2.6 + 1. / px;
  c.xy += q * pad * i_pos.w * 2. / u_res * CAM;
  gl_Position = c;
  v_q = q * pad;
  v_lit = i_lit;
  v_shade = i_shade;
  v_k = vec4(i_k, 1. / px);
}`

const dotFS = /* glsl */ `#version 300 es
precision highp float;
in vec2 v_q;
flat in vec3 v_lit;
flat in vec3 v_shade;
flat in vec4 v_k;
uniform vec3 u_light;
uniform vec3 u_haze;
uniform float u_gloss;
uniform float u_dark;
out vec4 o;
void main() {
  float r = length(v_q);
  float soft = max(v_k.w, v_k.y);
  float a = 1. - smoothstep(1. - soft, 1. + soft, r);
  vec2 q = v_q / max(1., r * 1.02);
  vec3 n = vec3(q, sqrt(max(0., 1. - dot(q, q))));
  vec3 c = mix(v_shade, v_lit, smoothstep(.12, .95, dot(n, u_light) * .5 + .5));
  // A small highlight, and light caught along the edge.
  c += pow(max(0., reflect(-u_light, n).z), 22.) * u_gloss;
  c += pow(1. - n.z, 3.) * .22 * v_lit;
  c = mix(c, u_haze, v_k.x);
  a *= 1. - v_k.y * .6;
  // Glow adds light in the dark and only tints the page by day.
  float halo = v_k.z * exp(-max(0., r - .7) * 1.9) * mix(.3, .55, u_dark) * (1. - a * (1. - u_dark));
  o = vec4(c * a + v_shade * halo, a + halo * (1. - u_dark));
}`

const lineVS = /* glsl */ `${common}
in vec2 a_s;        // along the line 0..1, side ±1
in vec3 i_p0;
in vec3 i_p1;
in vec3 i_p2;
in vec3 i_s;        // alpha, how much is drawn, width in px
out float v_a;
out float v_side;
flat out float v_r;
vec3 at(float t) { float s = 1. - t; return s * s * i_p0 + 2. * s * t * i_p1 + t * t * i_p2; }
void main() {
  float t = a_s.x * i_s.y;
  vec4 a = project(at(t));
  vec4 b = project(at(t + .01));
  vec2 d = (b.xy / b.w - a.xy / a.w) * u_res;
  vec2 n = normalize(vec2(-d.y, d.x) + 1e-5);
  // Half the width in device pixels, plus one pixel to fade out in.
  float r = max(.5, i_s.z * u_px * .5);
  v_side = a_s.y * (r + 1.);
  v_r = r;
  a.xy += n * v_side * 2. / (u_res * u_px) * a.w;
  gl_Position = a;
  v_a = i_s.x * min(1., i_s.z * u_px);
}`

const lineFS = /* glsl */ `#version 300 es
precision highp float;
in float v_a;
in float v_side;
flat in float v_r;
uniform vec3 u_ink;
out vec4 o;
void main() { float a = v_a * clamp(v_r + .5 - abs(v_side), 0., 1.); o = vec4(u_ink * a, a); }`

const backVS = /* glsl */ `#version 300 es
void main() { vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); gl_Position = vec4(p * 2. - 1., 0., 1.); }`

// Light in the middle, colour gathering at the edges, a little film grain.
const backFS = /* glsl */ `#version 300 es
precision highp float;
uniform vec2 u_size;
uniform float u_time;
uniform vec3 u_core;
uniform vec3 u_edge;
uniform vec3 u_tint;
uniform vec3 u_bloom;
uniform vec4 u_spot;   // x, y (0..1), radius, strength
uniform float u_grain;
out vec4 o;
float hash(vec2 p) { p = fract(p * vec2(.1031, .1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + 1.), f.x), f.y);
}
void main() {
  vec2 uv = gl_FragCoord.xy / u_size;
  float wide = min(u_size.x / u_size.y, 2.);
  float n = noise(uv * vec2(2.1, 1.5) + vec2(u_time * .018, -u_time * .012));
  float m = noise(uv * vec2(1.3, 2.3) - vec2(u_time * .014, u_time * .01) + 7.);
  vec2 p = (uv - vec2(.5, .6)) * vec2(mix(1.25, .92, step(1., wide)), 1.);
  float e = smoothstep(.2, .86, length(p) + (n - .5) * .3);
  vec3 edge = mix(u_edge, u_tint, smoothstep(.22, .9, uv.y + (m - .5) * .5));
  vec3 c = mix(u_core, edge, e);
  vec2 d = (uv - u_spot.xy) * vec2(u_size.x / u_size.y, 1.);
  c = mix(c, u_bloom, u_spot.w * exp(-dot(d, d) / (u_spot.z * u_spot.z)));
  c += (hash(gl_FragCoord.xy + fract(u_time) * 61.) - .5) * u_grain;
  o = vec4(c, 1.);
}`

export type Frame = {
  time: number
  light: RGB
  core: RGB
  edge: RGB
  tint: RGB
  bloom: RGB
  spot: [number, number, number, number]
  ink: RGB
  haze: RGB
  gloss: number
  dark: number
  grain: number
}

type Program = { p: WebGLProgram; u: Record<string, WebGLUniformLocation> }
type Parallel = { COMPLETION_STATUS_KHR: number } | null

export class Layer {
  readonly dots = new Float32Array(1000 * DOT_STRIDE)
  readonly lines = new Float32Array(48 * LINE_STRIDE)
  dotCount = 0
  lineCount = 0

  private gl: WebGL2RenderingContext
  private dot: Program
  private line: Program
  private back: Program | null
  private parallel: Parallel
  private built = false
  private dotVAO!: WebGLVertexArrayObject
  private lineVAO!: WebGLVertexArrayObject
  private dotBuffer!: WebGLBuffer
  private lineBuffer!: WebGLBuffer
  private cssW = 1
  private cssH = 1
  private ratio = 1

  constructor(readonly canvas: HTMLCanvasElement, withBackdrop: boolean) {
    const gl = canvas.getContext('webgl2', { alpha: !withBackdrop, antialias: false, powerPreference: 'high-performance' })
    if (!gl) throw new Error('WebGL2 is not available')
    this.gl = gl
    this.parallel = gl.getExtension('KHR_parallel_shader_compile') as Parallel
    this.dot = this.compile(dotVS, dotFS)
    this.line = this.compile(lineVS, lineFS)
    this.back = withBackdrop ? this.compile(backVS, backFS) : null
  }

  // Compiling takes a while on phones. The driver does it on the side, and this
  // says when it is done, so the page never has to wait for it.
  ready() {
    if (this.built) return true
    const { gl, parallel } = this
    const all = [this.dot, this.line, ...(this.back ? [this.back] : [])]
    if (parallel && all.some(({ p }) => !gl.getProgramParameter(p, parallel.COMPLETION_STATUS_KHR))) return false
    all.forEach((q) => this.inspect(q))
    this.build()
    return (this.built = true)
  }

  private build() {
    const { gl } = this
    this.dotVAO = gl.createVertexArray()!
    gl.bindVertexArray(this.dotVAO)
    this.dotBuffer = this.buffer(this.dots, gl.DYNAMIC_DRAW)
    const ds = DOT_STRIDE * 4
    this.attribute(this.dot.p, 'i_pos', 4, ds, 0, 1)
    this.attribute(this.dot.p, 'i_lit', 3, ds, 16, 1)
    this.attribute(this.dot.p, 'i_shade', 3, ds, 28, 1)
    this.attribute(this.dot.p, 'i_k', 3, ds, 40, 1)

    const ribbon = new Float32Array((LINE_STEPS + 1) * 4)
    for (let i = 0; i <= LINE_STEPS; i++) ribbon.set([i / LINE_STEPS, -1, i / LINE_STEPS, 1], i * 4)
    this.lineVAO = gl.createVertexArray()!
    gl.bindVertexArray(this.lineVAO)
    this.buffer(ribbon)
    this.attribute(this.line.p, 'a_s', 2, 8, 0, 0)
    this.lineBuffer = this.buffer(this.lines, gl.DYNAMIC_DRAW)
    const ls = LINE_STRIDE * 4
    this.attribute(this.line.p, 'i_p0', 3, ls, 0, 1)
    this.attribute(this.line.p, 'i_p1', 3, ls, 12, 1)
    this.attribute(this.line.p, 'i_p2', 3, ls, 24, 1)
    this.attribute(this.line.p, 'i_s', 3, ls, 36, 1)
    gl.bindVertexArray(null)

    gl.disable(gl.DEPTH_TEST) // dots arrive sorted, furthest first
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
    gl.clearColor(0, 0, 0, 0)
  }

  resize(w: number, h: number, ratio: number) {
    this.cssW = w
    this.cssH = h
    this.ratio = ratio
    this.canvas.width = Math.round(w * ratio)
    this.canvas.height = Math.round(h * ratio)
    this.gl.viewport(0, 0, this.canvas.width, this.canvas.height)
  }

  draw(f: Frame) {
    const { gl } = this
    if (this.back) {
      const { p, u } = this.back
      gl.useProgram(p)
      gl.uniform2f(u.u_size, this.canvas.width, this.canvas.height)
      gl.uniform1f(u.u_time, f.time)
      gl.uniform3fv(u.u_core, f.core)
      gl.uniform3fv(u.u_edge, f.edge)
      gl.uniform3fv(u.u_tint, f.tint)
      gl.uniform3fv(u.u_bloom, f.bloom)
      gl.uniform4fv(u.u_spot, f.spot)
      gl.uniform1f(u.u_grain, f.grain)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    } else gl.clear(gl.COLOR_BUFFER_BIT)

    if (this.lineCount) {
      const { p, u } = this.line
      gl.useProgram(p)
      gl.uniform2f(u.u_res, this.cssW, this.cssH)
      gl.uniform1f(u.u_px, this.ratio)
      gl.uniform3fv(u.u_ink, f.ink)
      gl.bindVertexArray(this.lineVAO)
      gl.bindBuffer(gl.ARRAY_BUFFER, this.lineBuffer)
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.lines, 0, this.lineCount * LINE_STRIDE)
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, (LINE_STEPS + 1) * 2, this.lineCount)
    }
    if (this.dotCount) {
      const { p, u } = this.dot
      gl.useProgram(p)
      gl.uniform2f(u.u_res, this.cssW, this.cssH)
      gl.uniform1f(u.u_px, this.ratio)
      gl.uniform3fv(u.u_light, f.light)
      gl.uniform3fv(u.u_haze, f.haze)
      gl.uniform1f(u.u_gloss, f.gloss)
      gl.uniform1f(u.u_dark, f.dark)
      gl.bindVertexArray(this.dotVAO)
      gl.bindBuffer(gl.ARRAY_BUFFER, this.dotBuffer)
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.dots, 0, this.dotCount * DOT_STRIDE)
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, this.dotCount)
    }
    gl.bindVertexArray(null)
  }

  private compile(vs: string, fs: string): Program {
    const { gl } = this
    const p = gl.createProgram()!
    for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]] as const) {
      const s = gl.createShader(type)!
      gl.shaderSource(s, src)
      gl.compileShader(s)
      gl.attachShader(p, s)
    }
    gl.linkProgram(p)
    return { p, u: {} }
  }

  private inspect({ p, u }: Program) {
    const { gl } = this
    if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) {
      const logs = gl.getAttachedShaders(p)!.map((s) => gl.getShaderInfoLog(s)).join('\n')
      throw new Error(`Shader failed: ${gl.getProgramInfoLog(p)}\n${logs}`)
    }
    const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) ?? 0
    for (let i = 0; i < n; i++) {
      const { name } = gl.getActiveUniform(p, i)!
      u[name] = gl.getUniformLocation(p, name)!
    }
  }

  private buffer(data: Float32Array<ArrayBuffer>, usage: number = this.gl.STATIC_DRAW) {
    const b = this.gl.createBuffer()!
    this.gl.bindBuffer(this.gl.ARRAY_BUFFER, b)
    this.gl.bufferData(this.gl.ARRAY_BUFFER, data, usage)
    return b
  }

  private attribute(p: WebGLProgram, name: string, size: number, stride: number, offset: number, divisor: number) {
    const { gl } = this
    const at = gl.getAttribLocation(p, name)
    if (at < 0) return
    gl.enableVertexAttribArray(at)
    gl.vertexAttribPointer(at, size, gl.FLOAT, false, stride, offset)
    gl.vertexAttribDivisor(at, divisor)
  }
}
