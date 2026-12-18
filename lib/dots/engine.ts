// Runs the dots. Every frame it reads the scroll position, works out which scene
// (or pair of scenes) is on screen, gives each dot a target and lets it fly there.

import { CAMERA, DOT_STRIDE, LINE_STRIDE, Layer, type Frame, type RGB } from './gl'
import { arrived, figures, scenes, type Ctx, type Dot, type Scene } from './scenes'
import { skills } from './skills'
import { dots } from './store'
import { N, clamp, mix, mixColor, ramp, seed } from './util'

type Section = { scene: string; el: HTMLElement; stage: HTMLElement; slots: Map<string, HTMLElement> }

const STATE = 12 // numbers kept per dot: position, velocity, lit colour, shaded colour
const FRONT = 60 // closer than this and a dot is drawn over the text
const dot = (): Dot => ({ x: 0, y: 0, z: 0, s: 0, a: [1, 1, 1], b: [1, 1, 1], haze: 0, blur: 0, glow: 0, stiff: 1 })

export class Engine {
  private back: Layer
  private front: Layer
  private sections: Section[] = []
  private labels = new Map<string, HTMLElement>()
  private state = new Float32Array(N * STATE)
  private size = new Float32Array(N)
  private haze = new Float32Array(N).fill(1)
  private blur = new Float32Array(N)
  private glow = new Float32Array(N)
  private order = Uint16Array.from({ length: N }, (_, i) => i)
  private W = 1
  private H = 1
  private ratio = 1
  private time = 0
  private born = 0
  private pointer = { x: 0, y: 0, vx: 0, vy: 0, on: false }
  private ring = { x: 0, y: 0, age: 9 }
  private look: Frame
  private anchorY = new Map<string, number>()
  private slow = 0
  private A = dot()
  private B = dot()
  private lastCount = -1
  private dead = false
  private was = ''
  private tinted?: Scene

  constructor(back: HTMLCanvasElement, front: HTMLCanvasElement, private calm: boolean) {
    this.back = new Layer(back, true)
    this.front = new Layer(front, false)
    this.scan()
    this.resize()
    const m = this.current()?.b.mood ?? scenes.hero.mood
    this.look = {
      time: 0, light: norm([-0.42, 0.62, 0.66]), core: m.core, edge: m.edge, tint: m.tint, bloom: m.bloom,
      spot: [...m.spot], ink: m.ink, haze: m.core, gloss: 0.5, grain: 0.03, dark: Number(m.dark),
    }
    // Everyone starts scattered and out of sight, then gathers.
    for (let i = 0; i < N; i++) {
      const o = i * STATE
      const a = seed(i, 0) * 6.283
      const r = Math.max(this.W, this.H) * (0.5 + seed(i, 1) * 0.5)
      this.state[o] = Math.cos(a) * r
      this.state[o + 1] = Math.sin(a) * r
      this.state[o + 2] = -300 - seed(i, 2) * 900
      for (let c = 0; c < 3; c++) this.state[o + 6 + c] = this.state[o + 9 + c] = m.core[c]
    }
  }

  // ---- things the page calls ------------------------------------------------

  scan = () => {
    this.sections = [...document.querySelectorAll<HTMLElement>('[data-scene]')].map((el) => ({
      scene: el.dataset.scene!,
      el,
      stage: el.querySelector<HTMLElement>('[data-stage]') ?? el,
      slots: new Map([...el.querySelectorAll<HTMLElement>('[data-slot]')].map((s) => [s.dataset.slot!, s])),
    }))
    this.labels.clear()
    document.querySelectorAll<HTMLElement>('[data-label]').forEach((el) => this.labels.set(el.dataset.label!, el))
    this.anchorY.clear()
    this.lastCount = -1
  }

  resize = () => {
    this.W = this.back.canvas.clientWidth || innerWidth
    this.H = this.back.canvas.clientHeight || innerHeight
    this.ratio = Math.min(devicePixelRatio || 1, this.W < 700 ? 2 : 1.75) * (this.slow > 1 ? 0.6 : this.slow ? 0.8 : 1)
    this.back.resize(this.W, this.H, this.ratio)
    this.front.resize(this.W, this.H, this.ratio)
  }

  move = (x: number, y: number) => {
    const p = this.pointer
    const px = x - this.W / 2
    const py = this.H / 2 - y
    if (p.on) {
      p.vx += (px - p.x) * 5
      p.vy += (py - p.y) * 5
    }
    p.x = px
    p.y = py
    p.on = true
  }

  leave = () => { this.pointer.on = false }

  // A click sends a ring outwards through the dots.
  tap = (x: number, y: number) => {
    this.ring = { x: x - this.W / 2, y: this.H / 2 - y, age: 0 }
  }

  destroy() { this.dead = true }

  // ---- one frame ------------------------------------------------------------

  private resolve(s: Section): { name: string; scene: Scene } {
    if (s.scene === 'cv') return { name: `skill:${dots.skill}`, scene: skills[dots.skill] }
    if (s.scene === 'projects') return { name: `figure:${dots.figure}`, scene: figures[dots.figure] }
    if (s.scene.startsWith('figure:')) {
      dots.figure = s.scene.slice(7) // so the list opens on the same picture
      return { name: s.scene, scene: figures[dots.figure] }
    }
    return { name: s.scene, scene: scenes[s.scene] }
  }

  private current() {
    // A navigation swaps the page between two frames. Look again at once.
    if (this.sections.some((s) => !s.el.isConnected)) this.scan()
    const { sections, H } = this
    if (!sections.length) return null
    const view = innerHeight
    let k = 0
    let t = 1
    const tops = sections.map((s) => s.el.getBoundingClientRect())
    for (let i = 0; i < sections.length; i++) {
      const e = clamp((view * 0.92 - tops[i].top) / (view * 0.8))
      if (i === 0 || e > 0) {
        k = i
        t = i === 0 ? 1 : e
      }
    }
    const j = t < 1 ? k - 1 : k
    const ctx = (i: number): Ctx => {
      // On a phone the picture sits in the row it belongs to.
      const slot = this.W <= 800 ? sections[i].slots.get(dots.figure) : undefined
      const stage = slot ?? sections[i].stage
      const r = stage === sections[i].el ? tops[i] : stage.getBoundingClientRect()
      return {
        t: this.time, p: clamp(-tops[i].top / Math.max(1, tops[i].height - view)), up: -tops[i].top,
        W: this.W, H, small: this.W <= 800, query: dots.query,
        x: r.left + r.width / 2 - this.W / 2, y: H / 2 - (r.top + r.height / 2), w: r.width, h: r.height,
        label: this.label,
      }
    }
    const b = this.resolve(sections[k])
    const a = j === k ? b : this.resolve(sections[j])
    return { a: a.scene, an: a.name, ac: ctx(j), b: b.scene, bn: b.name, bc: ctx(k), t, from: sections[j].el, to: sections[k].el }
  }

  private shown = new Set<string>()
  private touched = new Set<string>()
  private label = (name: string, x: number, y: number, o: number) => {
    const el = this.labels.get(name)
    if (!el) return
    this.touched.add(name)
    el.style.transform = `translate3d(${(x + this.W / 2).toFixed(1)}px, ${(this.H / 2 - y).toFixed(1)}px, 0)`
    el.style.opacity = o.toFixed(3)
    el.style.visibility = o > 0.01 ? 'visible' : 'hidden'
  }

  // Returns false while there is nothing on screen yet.
  frame = (seconds: number) => {
    if (this.dead || !this.back.ready() || !this.front.ready()) return false
    const dt = Math.min(seconds, 1 / 20)
    if (!this.calm) this.time += dt
    else if (!this.time) this.time = 11
    this.born += dt
    this.ring.age += dt
    this.measure(seconds)

    const now = this.current()
    if (!now) return false
    const { a, b, ac, bc, t } = now
    this.paint(a, b, t, dt)

    this.touched.clear()
    if (a !== b) a.prepare?.({ ...ac, label: (n, x, y, o) => this.label(n, x, y, o * ramp(0.3, 0, t)) })
    b.prepare?.({ ...bc, label: (n, x, y, o) => this.label(n, x, y, o * ramp(0.75, 1, t)) })
    for (const n of this.shown) if (!this.touched.has(n)) {
      const el = this.labels.get(n)
      if (el) el.style.visibility = 'hidden'
    }
    this.shown = new Set(this.touched)

    // How far each stage moved with the page since last frame, so dots stick to it.
    const follow = (name: string, c: Ctx) => {
      const was = this.anchorY.get(name)
      return was === undefined || Math.abs(c.y - was) > 900 ? 0 : c.y - was
    }
    const da = follow(now.an, ac) * (a.grip ?? 1)
    const db = a === b ? da : follow(now.bn, bc) * (b.grip ?? 1)
    this.anchorY = new Map([[now.an, ac.y], [now.bn, bc.y]])

    // A new picture: the dots loosen before they regroup.
    if (now.bn !== this.was && !this.calm && this.was && a === b) this.puff(bc)
    this.was = now.bn

    this.fly(a, b, ac, bc, t, da, db, dt)
    this.connect(a, b, ac, bc, t)
    this.look.time = this.time
    this.back.draw(this.look)
    const busy = this.front.dotCount > 0
    if (busy || this.wasBusy) this.front.draw(this.look)
    this.wasBusy = busy

    if (b === scenes.checkin || a === scenes.checkin) {
      const n = arrived(b === scenes.checkin ? bc.p : ac.p)
      if (n !== this.lastCount) dots.onCount?.((this.lastCount = n))
    }
    const shown = t > 0.5 ? b : a
    if (shown !== this.tinted) dots.onTint?.(css(shown.mood.tint), css(shown.mood.core))
    this.tinted = shown
    const hour = (el: HTMLElement, p: number) => mix(Number(el.dataset.from), Number(el.dataset.to), p)
    dots.onClock?.(
      (t > 0.5 ? now.to : now.from).dataset.scene!,
      t < 1 ? mix(hour(now.from, 1), hour(now.to, 0), ramp(0, 1, t)) : hour(now.to, bc.p),
      shown.mood.dark,
    )
    return true
  }
  private wasBusy = false

  private fly(a: Scene, b: Scene, ac: Ctx, bc: Ctx, t: number, da: number, db: number, dt: number) {
    const { A, B, state: S, pointer: P, ring } = this
    const steps = dt > 1 / 90 ? 2 : 1
    const h = dt / steps
    const keep = this.calm ? 0 : Math.exp(-dt * 7)
    const pv = Math.hypot(P.vx, P.vy)
    const stir = P.on && pv > 12 && !this.calm
    const wave = !this.calm && ring.age < 1.3 ? 1 - ring.age / 1.3 : 0
    const reach = ring.age * 760

    for (let i = 0; i < N; i++) {
      const o = i * STATE
      b.place(i, B, bc)
      let carry = db
      if (a !== b) {
        // Each dot leaves at its own moment.
        const lag = seed(i, 6) * 0.35
        const m = this.calm ? (t < 0.5 ? 0 : 1) : ramp(lag, lag + 0.65, t)
        if (m < 1) {
          a.place(i, A, ac)
          carry = mix(da, db, m)
          const arc = Math.sin(m * Math.PI)
          B.x = mix(A.x, B.x, m) + arc * (seed(i, 1) - 0.5) * 220
          B.y = mix(A.y, B.y, m) + arc * (seed(i, 2) - 0.45) * 180
          B.z = mix(A.z, B.z, m) - arc * seed(i, 4) * 380
          B.s = mix(A.s, B.s, m)
          B.haze = mix(A.haze, B.haze, m)
          B.blur = mix(A.blur, B.blur, m) + arc * 0.4 * seed(i, 5)
          B.glow = mix(A.glow, B.glow, m)
          B.stiff = mix(A.stiff, B.stiff, m)
          if (m < 0.5) {
            B.a = A.a
            B.b = A.b
          }
        }
      }

      S[o + 1] += carry * clamp(CAMERA / (CAMERA - S[o + 2]), 0.2, 1.6)
      let lift = 0
      if (this.calm) {
        S[o] = B.x
        S[o + 1] = B.y
        S[o + 2] = B.z
      } else {
        const k = (24 + 26 * seed(i, 5)) * B.stiff
        const d = 2 * 0.78 * Math.sqrt(k)
        let fx = 0
        let fy = 0
        if (stir || wave) {
          const q = CAMERA / (CAMERA - S[o + 2])
          const sx = S[o] * q, sy = S[o + 1] * q
          if (stir) {
            const dx = sx - P.x, dy = sy - P.y
            const r2 = dx * dx + dy * dy
            if (r2 < 60000) {
              const f = Math.exp(-r2 / 17000) * 8
              const r = Math.sqrt(r2) + 1
              fx = (P.vx * f + (dx / r) * pv * f * 0.7) / q
              fy = (P.vy * f + (dy / r) * pv * f * 0.7) / q
            }
          }
          if (wave) {
            const dx = sx - ring.x, dy = sy - ring.y
            const r = Math.hypot(dx, dy) + 1
            lift = wave * Math.exp(-(((r - reach) / 64) ** 2))
            fx += (dx / r) * lift * 2600
            fy += (dy / r) * lift * 2600
          }
        }
        for (let n = 0; n < steps; n++) {
          S[o + 3] += ((B.x - S[o]) * k - S[o + 3] * d + fx) * h
          S[o + 4] += ((B.y - S[o + 1]) * k - S[o + 4] * d + fy) * h
          S[o + 5] += ((B.z - S[o + 2]) * k - S[o + 5] * d) * h
          S[o] += S[o + 3] * h
          S[o + 1] += S[o + 4] * h
          S[o + 2] += S[o + 5] * h
        }
      }
      const s = B.s * (1 + lift * 1.1)
      this.size[i] = s + (this.size[i] - s) * keep
      this.haze[i] = B.haze + (this.haze[i] - B.haze) * keep
      this.blur[i] = B.blur + (this.blur[i] - B.blur) * keep
      this.glow[i] = B.glow + (this.glow[i] - B.glow) * keep
      for (let c = 0; c < 3; c++) {
        S[o + 6 + c] = B.a[c] + (S[o + 6 + c] - B.a[c]) * keep
        S[o + 9 + c] = B.b[c] + (S[o + 9 + c] - B.b[c]) * keep
      }
    }
    P.vx *= Math.exp(-dt * 9)
    P.vy *= Math.exp(-dt * 9)

    // Furthest first. The order hardly changes from frame to frame.
    const { order } = this
    for (let n = 1; n < N; n++) {
      const v = order[n]
      const z = S[v * STATE + 2]
      let m = n - 1
      while (m >= 0 && S[order[m] * STATE + 2] > z) {
        order[m + 1] = order[m]
        m--
      }
      order[m + 1] = v
    }

    const fade = this.calm && a !== b ? Math.abs(2 * t - 1) : 1
    let nb = 0
    let nf = 0
    for (let n = 0; n < N; n++) {
      const i = order[n]
      const o = i * STATE
      const z = S[o + 2]
      const q = CAMERA / (CAMERA - z)
      const s = this.size[i] * fade
      const r = s * q * (1.6 + this.glow[i] * 2.6)
      if (s * q < 0.15 || z > CAMERA - 80 || Math.abs(S[o]) * q > this.W / 2 + r || Math.abs(S[o + 1]) * q > this.H / 2 + r) continue
      const near = z > FRONT
      const out = near ? this.front.dots : this.back.dots
      const w = (near ? nf++ : nb++) * DOT_STRIDE
      out[w] = S[o]
      out[w + 1] = S[o + 1]
      out[w + 2] = z
      out[w + 3] = s
      for (let c = 0; c < 6; c++) out[w + 4 + c] = S[o + 6 + c]
      out[w + 10] = this.haze[i]
      out[w + 11] = this.blur[i]
      out[w + 12] = this.glow[i]
    }
    this.back.dotCount = nb
    this.front.dotCount = nf
  }

  private puff(c: Ctx) {
    const S = this.state
    for (let i = 0; i < N; i++) {
      const o = i * STATE
      const r = Math.hypot(S[o] - c.x, S[o + 1] - c.y) + 40
      const f = 380 + 700 * seed(i, 4)
      S[o + 3] += ((S[o] - c.x) / r) * f + (seed(i, 0) - 0.5) * 700
      S[o + 4] += ((S[o + 1] - c.y) / r) * f + (seed(i, 1) - 0.4) * 700
      S[o + 5] -= seed(i, 2) * 1300
    }
  }

  private connect(a: Scene, b: Scene, ac: Ctx, bc: Ctx, t: number) {
    const { back, state: S } = this
    back.lineCount = 0
    const at = (i: number): Dot => ({ ...dot(), x: S[i * STATE], y: S[i * STATE + 1], z: S[i * STATE + 2] })
    const draw = (scene: Scene, c: Ctx, fade: number) => {
      if (!scene.lines || fade <= 0.01) return
      scene.lines(c, at, (x0, y0, z0, x1, y1, z1, x2, y2, z2, alpha, drawn, width) => {
        if (back.lineCount >= back.lines.length / LINE_STRIDE) return
        back.lines.set([x0, y0, z0, x1, y1, z1, x2, y2, z2, alpha * fade, drawn, width], back.lineCount++ * LINE_STRIDE)
      })
    }
    if (a !== b) draw(a, ac, 1 - ramp(0, 0.45, t))
    draw(b, bc, a === b ? 1 : ramp(0.6, 1, t))
  }

  private paint(a: Scene, b: Scene, t: number, dt: number) {
    const L = this.look
    const k = this.calm ? 1 : 1 - Math.exp(-dt * 4.2)
    const m = ramp(0.1, 0.85, t)
    const to = (x: RGB, y: RGB, z: RGB): RGB => mixColor(z, a === b ? y : mixColor(x, y, m), k)
    L.core = to(a.mood.core, b.mood.core, L.core)
    L.edge = to(a.mood.edge, b.mood.edge, L.edge)
    L.tint = to(a.mood.tint, b.mood.tint, L.tint)
    L.bloom = to(a.mood.bloom, b.mood.bloom, L.bloom)
    L.ink = to(a.mood.ink, b.mood.ink, L.ink)
    L.haze = mixColor(L.core, L.edge, 0.25)
    for (let c = 0; c < 4; c++) L.spot[c] += (mix(a.mood.spot[c], b.mood.spot[c], m) - L.spot[c]) * k
    const dark = mix(Number(a.mood.dark), Number(b.mood.dark), m)
    L.dark += (dark - L.dark) * k
    L.grain = mix(0.03, 0.055, L.dark)
    L.gloss = mix(0.5, 0.25, L.dark)
  }

  // If the machine cannot keep up, draw fewer pixels.
  private late = 0
  private frames = 0
  private measure(seconds: number) {
    if (this.born < 2.5 || seconds > 0.25 || this.slow > 1) return
    this.frames++
    if (seconds > 1 / 42) this.late++
    if (this.frames >= 90) {
      if (this.late > 45) {
        this.slow++
        this.resize()
      }
      this.frames = this.late = 0
    }
  }
}

const css = (c: RGB) => `rgb(${c.map((v) => Math.round(v * 255)).join()})`
const norm = (v: RGB): RGB => {
  const l = Math.hypot(...v)
  return [v[0] / l, v[1] / l, v[2] / l]
}
