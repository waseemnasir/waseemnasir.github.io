// Where each of the 1,000 dots wants to be, scene by scene. `place` writes a
// target for one dot. The engine blends neighbouring scenes while scrolling and
// lets the dots chase their targets.

import { queries } from '../content'
import { CAMERA, type RGB } from './gl'
import { drawings, picture, tones, type Picture } from './shapes'
import { N, TAU, bell, clamp, hex, mix, ramp, seed } from './util'

export type Dot = {
  x: number; y: number; z: number
  s: number // radius
  a: RGB; b: RGB // lit side, shaded side
  haze: number // how far it fades into the backdrop
  blur: number // out of focus
  glow: number
  stiff: number // how tightly it follows its target
}

export type Ctx = {
  t: number // seconds
  p: number // progress through the scene, 0..1
  up: number // px the scene has moved up past the top of the window
  x: number; y: number; w: number; h: number // stage, origin mid-window, y up
  W: number; H: number
  small: boolean // one column
  query: number
  label(name: string, x: number, y: number, opacity: number): void
}

export type AddLine = (
  x0: number, y0: number, z0: number,
  x1: number, y1: number, z1: number,
  x2: number, y2: number, z2: number,
  alpha: number, drawn: number, width: number,
) => void

export type Mood = {
  core: RGB; edge: RGB; tint: RGB // middle, lower edges, upper edges
  bloom: RGB
  spot: [number, number, number, number] // soft light: x, y (0..1), radius, strength
  ink: RGB // lines
  dark: boolean
}

export type Scene = {
  mood: Mood
  grip?: number // how closely dots keep to the page as it scrolls, 1 = exactly
  prepare?(c: Ctx): void
  place(i: number, o: Dot, c: Ctx): void
  lines?(c: Ctx, at: (i: number) => Dot, add: AddLine): void
}

export const mood = (core: string, edge: string, tint: string, more: Partial<Omit<Mood, 'bloom' | 'ink'>> & { bloom?: string; ink?: string } = {}): Mood => ({
  core: hex(core), edge: hex(edge), tint: hex(tint), dark: more.dark ?? false,
  bloom: hex(more.bloom ?? '#FFFFFF'), spot: more.spot ?? [0.5, 0.55, 0.3, 0], ink: hex(more.ink ?? '#1B2450'),
})

export const wear = (o: Dot, [a, b]: readonly [RGB, RGB]) => { o.a = a; o.b = b }
const pick = <T,>(list: readonly T[], r: number) => list[Math.min(list.length - 1, Math.floor(r * list.length))]

// ---------------------------------------------------------------------------
// The orb: ribbons of dots wound around a sphere. It opens the page by day, and
// closes it by night.

const RIBBONS = 14
const LOOSE = 70 // dots that drift around it, out of focus
const IN_ORB = N - LOOSE
const day = [tones.pearl, tones.mint, tones.silver, tones.teal, tones.pearl, tones.sky, tones.green]
const dusk = [tones.violet, tones.pink, tones.violet, tones.silver, tones.violet, tones.navy, tones.pink]

function orb(i: number, o: Dot, c: Ctx, R: number, coat: typeof day, glow: number) {
  const k = i % RIBBONS
  const u = (Math.floor(i / RIBBONS) + 0.5) / Math.ceil(IN_ORB / RIBBONS)
  const y0 = 1 - 2 * u
  const flat = Math.sqrt(Math.max(0, 1 - y0 * y0))
  const turn = (k / RIBBONS) * TAU + u * 3.4 + c.t * 0.16
  const breath = 1 + 0.045 * Math.sin(c.t * 0.9 + y0 * 3.2 + k * 0.9)
  let x = Math.cos(turn) * flat * breath
  let z = Math.sin(turn) * flat * breath
  let y = y0 * breath
  // Lean it over a little.
  const ca = 0.93, sa = 0.36
  ;[x, y] = [x * ca - y * sa, x * sa + y * ca]
  const front = z * 0.5 + 0.5
  o.z = z * R - R - 30
  const f = (CAMERA - o.z) / CAMERA
  o.x = (c.x + x * R * (1 + z * 0.12)) * f
  o.y = (c.y + y * R * (1 + z * 0.12)) * f
  o.s = R * 0.0235 * (0.45 + 0.75 * flat) * (0.75 + 0.5 * front) * f * (k % 3 ? 0.82 : 1.2)
  wear(o, coat[k % coat.length])
  o.haze = (1 - front) * 0.72
  o.blur = (1 - front) * 0.35
  o.glow = glow * (0.25 + 0.75 * front) * (k % 2 ? 0.5 : 1)
  o.stiff = 1
}

function drift(i: number, o: Dot, c: Ctx, coat: typeof day, glow: number) {
  const ph = seed(i, 3) * TAU
  const near = seed(i, 2)
  // The large ones keep to the sides, clear of the text.
  const side = near > 0.86 ? (i % 2 ? 1 : -1) * (0.29 + 0.2 * seed(i, 0)) : (seed(i, 0) - 0.5) * 1.1
  const sx = side * c.W + Math.sin(c.t * 0.12 + ph) * 60
  const sy = (seed(i, 1) - 0.5) * c.H * 1.1 + Math.cos(c.t * 0.1 + ph * 1.6) * 50
  o.z = near > 0.86 ? 80 + near * 260 : -1400 * (1 - near)
  const f = (CAMERA - o.z) / CAMERA
  o.x = sx * f
  o.y = sy * f
  o.s = (near > 0.86 ? 15 + 22 * seed(i, 4) : 2 + 7 * near * near) * f * clamp(c.W / 1200, 0.6, 1.2)
  wear(o, coat[i % coat.length])
  o.blur = near > 0.86 ? 0.75 : 0.25 + 0.5 * seed(i, 5)
  o.haze = near > 0.86 ? 0.25 : 0.2 + 0.35 * seed(i, 6)
  o.glow = glow * 0.6
  o.stiff = 0.8
}

const hero: Scene = {
  grip: 0.45,
  mood: mood('#FFFFFF', '#A9D3C2', '#E2F0F3', { spot: [0.5, 0.58, 0.42, 0.9] }),
  place(i, o, c) {
    // The orb sits behind the name and leaves more slowly than the page.
    if (i >= IN_ORB) drift(i, o, c, day, 0)
    else orb(i, o, { ...c, y: c.y - c.up * 0.55 }, Math.min(c.W * 0.37, c.H * 0.278), day, 0)
  },
}

// ---------------------------------------------------------------------------
// Nine o'clock: 1,000 people check in. One dot each.

const grids = [[50, 20], [40, 25], [25, 40], [20, 50]]
let grid = grids[1]
let cell = 10
const missed = new Set<number>()
let missedFor = 0

export const arrived = (p: number) => {
  let n = 0
  for (let i = 0; i < N; i++) if (!missed.has(i) && arrivals[i] < p) n++
  return n
}
// Early birds, then the rush, then the stragglers.
const arrivals = Float32Array.from({ length: N }, (_, i) => clamp(0.4 + bell(i, 0) * 0.13, 0.04, 0.76))

// Once everyone is in, the crowd turns out to be a tick.
const inTick = new Uint8Array(N)
const away = (px: number, py: number, ax: number, ay: number, bx: number, by: number) => {
  const t = clamp(((px - ax) * (bx - ax) + (py - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2))
  return Math.hypot(px - ax - t * (bx - ax), py - ay - t * (by - ay))
}

const checkin: Scene = {
  mood: mood('#FFFFFF', '#CFE5D6', '#EAF1F4'),
  prepare(c) {
    const want = c.w / c.h
    grid = grids.reduce((a, b) => (Math.abs(Math.log(b[0] / b[1] / want)) < Math.abs(Math.log(a[0] / a[1] / want)) ? b : a))
    cell = Math.min(c.w / grid[0], c.h / grid[1])
    if (missedFor !== grid[0]) {
      missedFor = grid[0]
      missed.clear()
      for (const [u, v] of [[0.2, 0.04], [0.82, 0.08], [0.62, 0.84], [0.1, 0.8], [0.94, 0.74]])
        missed.add(Math.round(v * (grid[1] - 1)) * grid[0] + Math.round(u * (grid[0] - 1)))
      const side = Math.min(grid[0], grid[1]) / 2
      for (let i = 0; i < N; i++) {
        const x = ((i % grid[0]) - (grid[0] - 1) / 2) / side
        const y = (Math.floor(i / grid[0]) - (grid[1] - 1) / 2) / side
        inTick[i] = Number(Math.min(away(x, y, -0.62, 0.06, -0.2, 0.5), away(x, y, -0.2, 0.5, 0.66, -0.48)) < 0.15)
      }
    }
    const col = Math.round(0.2 * (grid[0] - 1)), row = Math.round(0.04 * (grid[1] - 1))
    c.label('missed', c.x + (col - (grid[0] - 1) / 2) * cell, c.y - (row - (grid[1] - 1) / 2) * cell, ramp(0.82, 0.9, c.p))
  },
  place(i, o, c) {
    const col = i % grid[0], row = Math.floor(i / grid[0])
    o.x = c.x + (col - (grid[0] - 1) / 2) * cell
    o.y = c.y - (row - (grid[1] - 1) / 2) * cell
    const miss = missed.has(i)
    const at = arrivals[i]
    const f = miss ? 0 : ramp(at - 0.035, at + 0.035, c.p)
    const call = miss ? ramp(0.8, 0.9, c.p) : 0
    const pop = Math.sin(f * Math.PI)
    wear(o, f > 0.5 ? (inTick[i] ? tones.green : tones.mint) : call > 0.5 ? tones.violet : tones.silver)
    o.s = cell * (0.2 + (inTick[i] ? 0.24 : 0.14) * f + pop * 0.28 + call * (0.26 + 0.04 * Math.sin(c.t * 4 + i)))
    o.z = -8 + pop * 46
    o.haze = (1 - f) * 0.3 * (1 - call)
    o.blur = 0
    o.glow = call * 0.8
    o.stiff = 1.6
  },
}

// ---------------------------------------------------------------------------
// Two o'clock: semantic search. Similar resumes sit close together; the question
// is dropped in among them and the nearest are pulled out.

const groups: { at: RGB; coat: readonly [RGB, RGB] }[] = [
  { at: [-0.6, 0.44, 0.12], coat: tones.teal }, // React
  { at: [0.58, 0.5, -0.16], coat: tones.sky }, // Python
  { at: [0.02, -0.12, 0.5], coat: tones.navy }, // Finance
  { at: [0.72, -0.28, 0.24], coat: tones.silver }, // Data
  { at: [-0.2, -0.68, -0.28], coat: tones.green }, // Sales
  { at: [-0.8, -0.26, -0.3], coat: tones.mint }, // Design
]
const asks: RGB[] = [[-0.3, 0.16, 0.34], [0.66, 0.12, 0.05]] // one per query in lib/content.ts
const NEIGHBOURS = 12
export const SHORTLIST = 5
const cloud = new Float32Array(N * 3)
for (let i = 0; i < N; i++) {
  const g = groups[i % groups.length].at
  const loose = seed(i, 7) < 0.16 ? 2.6 : 1
  for (let a = 0; a < 3; a++) cloud[i * 3 + a] = g[a] + bell(i, a * 2) * 0.125 * loose
}
const nearest = asks.map(([x, y, z]) =>
  Array.from({ length: N - 1 }, (_, k) => k + 1)
    .map((i) => [i, Math.hypot(cloud[i * 3] - x, cloud[i * 3 + 1] - y, cloud[i * 3 + 2] - z)])
    .sort((a, b) => a[1] - b[1])
    .slice(0, NEIGHBOURS)
    .map(([i]) => i),
)
const judged = queries.map((q) => q.judged)

const spin = { c: 1, s: 0, tc: 1, ts: 0, r: 1 }
const turn = (x: number, y: number, z: number, c: Ctx) => {
  const X = x * spin.c + z * spin.s
  const Z = z * spin.c - x * spin.s
  const f = (CAMERA + spin.r) / CAMERA // keep the cloud centred on the stage although it sits further back
  return [
    (c.x + X * spin.r * 1.08) * f,
    (c.y + (y * spin.tc - Z * spin.ts) * spin.r) * f,
    (Z * spin.tc + y * spin.ts) * spin.r - spin.r,
  ] as const
}
const step = { in: 0, near: 0, list: 0, judge: 0 }
const rowY = (r: number, c: Ctx) => c.y + c.h * ((c.small ? 0.22 : 0.3) - r * 0.15)
const rowX = (c: Ctx) => c.x - c.w * (c.small ? 0.42 : 0.36)

const search: Scene = {
  mood: mood('#FFFFFF', '#D3CDEF', '#E8EFF8', { ink: '#7A3BD0' }),
  prepare(c) {
    const angle = Math.sin(c.t * 0.11) * 0.5 + (c.p - 0.3) * 0.7
    spin.c = Math.cos(angle)
    spin.s = Math.sin(angle)
    spin.tc = Math.cos(0.22)
    spin.ts = Math.sin(0.22)
    spin.r = Math.min(c.w * 0.5, c.h * 0.56)
    step.in = ramp(0.16, 0.3, c.p)
    step.near = ramp(0.34, 0.46, c.p)
    step.list = ramp(0.54, 0.66, c.p)
    step.judge = ramp(0.7, 0.8, c.p)
    groups.forEach((g, n) => {
      const [x, y, z] = turn(g.at[0], g.at[1] + 0.37, g.at[2], c)
      const k = CAMERA / (CAMERA - z)
      c.label(`group-${n}`, x * k, y * k, (1 - step.near * 0.7) * (1 - step.list))
    })
    const order = judged[c.query] ?? []
    for (let r = 0; r < SHORTLIST; r++)
      c.label(`row-${r}`, rowX(c), rowY(mix(r, order[r] ?? r, step.judge), c), ramp(0.6, 0.68, c.p))
    c.label('ask', rowX(c), rowY(-1.25, c), step.list)
  },
  place(i, o, c) {
    o.stiff = 1.4
    o.blur = 0
    o.glow = 0
    const base = clamp(spin.r * 0.0165, 3.2, 7)

    if (i === 0) {
      // The question itself.
      const q = asks[c.query]
      const [x, y, z] = turn(q[0], q[1], q[2], c)
      o.x = mix(mix(c.x + c.w * 0.1, x, step.in), rowX(c), step.list)
      o.y = mix(mix(c.y + c.H * 0.9, y, step.in), rowY(-1.25, c), step.list)
      o.z = mix(z + 30, -10, step.list)
      o.s = mix(base * 3.1, clamp(c.h * 0.026, 9, 16), step.list)
      wear(o, tones.violet)
      o.haze = 0
      o.glow = 1.1 + 0.25 * Math.sin(c.t * 2.2)
      return
    }

    const rank = nearest[c.query].indexOf(i)
    const [x, y, z] = turn(cloud[i * 3], cloud[i * 3 + 1], cloud[i * 3 + 2], c)
    o.x = x
    o.y = y
    o.z = z
    o.s = base * (0.7 + 0.6 * seed(i, 5))
    wear(o, groups[i % groups.length].coat)
    o.haze = clamp(-z / spin.r * 0.2)
    if (rank < 0 || (rank >= SHORTLIST && step.list > 0.4)) {
      o.haze = mix(o.haze, 0.7, step.near)
      o.s *= (1 - 0.25 * step.near) * (1 - 0.8 * step.list)
      o.haze = mix(o.haze, 0.88, step.list)
      return
    }
    o.s *= 1 + 0.9 * step.near
    if (step.near > 0.5) wear(o, tones.violet)
    o.glow = step.near * 0.35 * (1 - step.list)
    if (rank < SHORTLIST) {
      const to = judged[c.query]?.[rank] ?? rank
      const row = mix(rank, to, step.judge)
      const swing = Math.sin(step.judge * Math.PI) * Math.sign(to - rank)
      const first = to === 0 ? step.judge : 0
      o.x = mix(o.x, rowX(c) + swing * c.w * 0.05, step.list)
      o.y = mix(o.y, rowY(row, c), step.list)
      o.z = mix(o.z, -10 + swing * 30, step.list)
      o.s = mix(o.s, clamp(c.h * 0.017, 6, 11) * (1 + 0.4 * first), step.list)
      o.stiff = mix(o.stiff, 2.6, step.list)
      // From here on colour means one thing: the judge's first choice.
      if (step.list > 0.5) wear(o, first > 0.6 ? tones.green : tones.silver)
      o.glow += first * step.list * 0.5
    }
  },
  lines(c, at, add) {
    const q = at(0)
    const fade = step.near * (1 - step.list)
    if (fade < 0.01) return
    for (const [r, i] of nearest[c.query].entries()) {
      const k = at(i)
      add(q.x, q.y, q.z, (q.x + k.x) / 2, (q.y + k.y) / 2 - 10, (q.z + k.z) / 2, k.x, k.y, k.z,
        0.7 * (1 - step.list), clamp(fade * 1.6 - r * 0.05), 1.1)
    }
  },
}

// ---------------------------------------------------------------------------
// Pictures: one for every project.

const pictures = new Map<string, Picture>()
const drawn = (name: string) => {
  let p = pictures.get(name)
  if (!p) pictures.set(name, (p = picture(drawings[name])))
  return p
}

export function orbit(i: number, o: Dot, c: Ctx) {
  // Dots a picture does not need circle around it.
  const ph = seed(i, 3) * TAU
  const r = (Math.min(c.w, c.h) / 2) * (1.2 + 0.5 * seed(i, 1))
  const th = ph + c.t * (0.05 + 0.04 * seed(i, 4))
  o.z = -80 - seed(i, 2) * 160
  o.x = c.x + Math.cos(th) * r
  o.y = c.y + Math.sin(th) * r * 0.86
  o.s = clamp(r * 0.018, 3, 7) * (0.5 + seed(i, 5)) * ramp(-0.62, -0.5, (o.x - c.x) / c.w) // not behind the text on the left
  wear(o, i % 2 ? tones.pearl : tones.mint)
  o.haze = 0.2
  o.blur = 0.4
  o.glow = 0
  o.stiff = 0.8
}

function still(name: string): Scene['place'] {
  return (i, o, c) => {
    const p = drawn(name)
    if (i >= p.count) return orbit(i, o, c)
    const r = Math.min(c.w, c.h) / 2
    const x = p.x[i], y = p.y[i]
    const wave = Math.sin(c.t * 1.1 + x * 2.4 - y * 1.6)
    o.x = c.x + x * r
    o.y = c.y + y * r + wave * r * 0.006
    o.z = wave * r * 0.06 - r * 0.1
    o.s = p.gap * r * (0.4 + 0.045 * wave)
    wear(o, tones[p.parts[p.part[i]].tone])
    o.haze = 0
    o.blur = 0
    o.glow = 0
    o.stiff = 1.25
  }
}

// Twinit: a tower whose floors light up as sensor readings pass through it.
const FLOORS = 15
const PER_FLOOR = 52
const tower: Scene['place'] = (i, o, c) => {
  const r = Math.min(c.w, c.h) / 2
  const a = c.t * 0.16 + 0.6
  const cs = Math.cos(a), sn = Math.sin(a)
  let x: number, y: number, z: number
  o.glow = 0
  if (i < FLOORS * PER_FLOOR) {
    const f = Math.floor(i / PER_FLOOR)
    const q = (i % PER_FLOOR) / PER_FLOOR * 4
    const side = Math.floor(q), e = (q - side) * 2 - 1
    const half = f > 11 ? 0.2 : f > 7 ? 0.28 : 0.36
    x = (side === 0 ? e : side === 1 ? 1 : side === 2 ? -e : -1) * half
    z = (side === 0 ? -1 : side === 1 ? e : side === 2 ? 1 : -e) * half
    y = -0.72 + (f / (FLOORS - 1)) * 1.56
    const pulse = Math.max(
      ramp(0.1, 0, Math.abs(((c.t * 0.16) % 1.2) * 1.9 - 0.95 - y)),
      ramp(0.1, 0, Math.abs(((c.t * 0.16 + 0.6) % 1.2) * 1.9 - 0.95 - y)),
    )
    wear(o, pulse > 0.4 ? tones.green : tones.navy)
    o.s = r * 0.0155 * (1 + pulse * 0.6)
    o.glow = pulse * 0.4
  } else {
    const j = i - FLOORS * PER_FLOOR
    const ring = 0.46 + 0.5 * Math.sqrt(j / (N - FLOORS * PER_FLOOR))
    x = Math.cos(j * 2.39996) * ring
    z = Math.sin(j * 2.39996) * ring
    y = -0.76
    wear(o, tones.sky)
    o.s = r * 0.0125
  }
  const X = x * cs + z * sn
  const Z = z * cs - x * sn
  o.z = Z * r * 0.9 - r
  const f = (CAMERA - o.z) / CAMERA
  o.x = (c.x + X * r) * f
  o.y = (c.y + (y * 0.95 - Z * 0.3) * r) * f
  o.s *= f
  o.haze = clamp((0.2 - Z) * 0.4)
  o.blur = 0
  o.stiff = 1.6
}

// Blue-green: traffic on a loop, blue on one side and green on the other.
const loop: Scene['place'] = (i, o, c) => {
  const r = Math.min(c.w, c.h * 1.7) / 2
  const lane = i % 10
  const u = ((i / N) + c.t * 0.022 * (1 + 0.04 * lane)) * TAU
  const s = Math.sin(u), k = Math.cos(u)
  const d = 1 + s * s
  const off = (lane - 4.5) * 0.026
  // Normal of the curve, to lay the lanes side by side.
  const dx = -s * (3 - s * s) / (d * d), dy = (1 - 3 * s * s) / (d * d)
  const m = Math.hypot(dx, dy) || 1
  o.x = c.x + ((k / d) * 0.86 - (dy / m) * off) * r
  o.y = c.y + ((s * k / d) * 1.02 + (dx / m) * off) * r
  o.z = Math.sin(u * 2) * r * 0.08 - 20
  o.s = r * 0.0115
  wear(o, k > 0 ? tones.green : tones.navy)
  o.haze = 0
  o.blur = 0
  o.glow = 0
  o.stiff = 4
}

const figure = (edge: string, tint: string, place: Scene['place']): Scene => ({ mood: mood('#FFFFFF', edge, tint), place })

export const figures: Record<string, Scene> = {
  ess: figure('#D5E9BF', '#EEF3F0', still('ess')),
  smarthire: figure('#BFE0D5', '#EAF1F6', still('smarthire')),
  upcover: figure('#BCD9E8', '#EBF3F7', still('upcover')),
  twinit: figure('#C5CEEC', '#ECF0F9', tower),
  corckcrm: figure('#DDD3EE', '#EEF4F0', still('corckcrm')),
  'hm-motors': figure('#C2DFD6', '#EDF2F2', still('hm-motors')),
  'blue-green': figure('#CFE6C6', '#E4EAF6', loop),
  dipidi: figure('#D2BDF3', '#F0EAFB', still('dipidi')),
  taql: figure('#CBD6EC', '#EDF3EC', still('taql')),
  'spring-store': figure('#CFE8B4', '#EFF4EA', still('spring-store')),
}

// ---------------------------------------------------------------------------
// Evening: two strands wind down beside the work history, as far as the reader
// has come.

const experience: Scene = {
  mood: mood('#F9F8FE', '#C4C8EA', '#E2E3F4'),
  place(i, o, c) {
    const u = i / N
    const strand = i % 2 ? 1 : -1
    const v = u * clamp(c.p * 1.08 + 0.16)
    const turnAt = v * 26 + c.t * 0.45
    const side = Math.cos(turnAt) * strand
    const depth = Math.sin(turnAt) * strand
    o.x = c.x + (side * 0.2 + Math.sin(v * 6) * 0.12) * c.w
    o.y = c.y + c.h / 2 - v * c.h
    o.z = -60 + depth * 50
    const loose = i % 9 === 0 ? 1 : 0
    o.x += loose * bell(i, 0) * c.w * 0.16
    o.s = (c.small ? 2.6 : 4.6) * (0.7 + 0.35 * depth + 0.3 * seed(i, 5))
    wear(o, v < 0.3 ? tones.teal : v < 0.62 ? (i % 3 ? tones.sky : tones.navy) : i % 3 ? tones.violet : tones.navy)
    o.haze = (1 - depth) * 0.28
    o.blur = loose * 0.5
    o.glow = 0
    o.stiff = 1.5
  },
}

// Half past eight: navy, and a few stars.
const awards: Scene = {
  mood: mood('#161D47', '#0B0F2B', '#121843', { dark: true, ink: '#AEB6C4' }),
  place(i, o, c) {
    const d = seed(i, 2), ph = seed(i, 3) * TAU
    o.z = -1200 - d * 4000
    const k = CAMERA / (CAMERA - o.z)
    o.x = (seed(i, 0) - 0.5) * c.W * 1.2 / k + Math.sin(c.t * 0.1 + ph) * 40
    o.y = (seed(i, 1) - 0.5) * c.H * 1.2 / k + Math.cos(c.t * 0.08 + ph) * 40
    o.s = (0.6 + 1.3 * Math.pow(seed(i, 4), 5)) / k * (0.75 + 0.25 * Math.sin(c.t * (0.6 + seed(i, 5)) + ph))
    wear(o, i % 5 ? tones.silver : i % 2 ? tones.violet : tones.green)
    o.haze = 0.35 + 0.3 * d
    o.blur = 0.3
    o.glow = 0.25
    o.stiff = 1
  },
}

// Ten o'clock: Dipidi's black and violet, and the orb again.
const contact: Scene = {
  mood: mood('#0D0819', '#040308', '#08060F', { dark: true, ink: '#AEB6C4', bloom: '#5B21A6', spot: [0.5, 0.62, 0.36, 0.55] }),
  place(i, o, c) {
    if (i >= IN_ORB) drift(i, o, c, dusk, 0.8)
    else orb(i, o, c, Math.min(c.w * 0.42, c.h * 0.47), dusk, 0.75)
  },
}

export const scenes: Record<string, Scene> = { hero, checkin, search, experience, awards, contact }
