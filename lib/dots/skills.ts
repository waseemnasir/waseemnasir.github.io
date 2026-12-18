// The figures beside the CV: one for each kind of work, built in three
// dimensions. Points run from about -1 to 1.

import { CAMERA } from './gl'
import { mood, orbit, wear, type Ctx, type Dot, type Scene } from './scenes'
import { picture, tones, type Part, type Picture } from './shapes'
import { N, TAU, clamp, hex, mix, ramp, seed } from './util'

// How the figure is turned in this frame: around its upright axis, then tipped
// towards the reader.
const eye = { ca: 1, sa: 0, ct: 1, st: 0, r: 1 }
function aim(c: Ctx, turn: number, tip: number, size = 1) {
  eye.ca = Math.cos(turn)
  eye.sa = Math.sin(turn)
  eye.ct = Math.cos(tip)
  eye.st = Math.sin(tip)
  eye.r = Math.min(c.w / 2.9, c.h / 2.35) * size
}

// Puts one point of the figure on the stage. `s` is the radius of the dot.
function put(o: Dot, c: Ctx, x: number, y: number, z: number, s: number) {
  const X = x * eye.ca + z * eye.sa
  const Z = z * eye.ca - x * eye.sa
  const Y = y * eye.ct - Z * eye.st
  const near = Z * eye.ct + y * eye.st
  o.z = (near - 1.4) * eye.r
  const f = (CAMERA - o.z) / CAMERA
  const k = eye.r * (1 + near * 0.16)
  o.x = (c.x + X * k) * f
  o.y = (c.y + Y * k) * f
  o.s = s * k * f
  o.haze = clamp((0.25 - near) * 0.42, 0, 0.7)
  o.blur = 0
  o.glow = 0
  o.stiff = 1.3
}

const blank: Dot = { x: 0, y: 0, z: 0, s: 0, a: [0, 0, 0], b: [0, 0, 0], haze: 0, blur: 0, glow: 0, stiff: 1 }

// n points spread evenly over a ball.
const balls = new Map<number, Float32Array>()
function ball(n: number) {
  let b = balls.get(n)
  if (!b) {
    b = new Float32Array(n * 3)
    for (let i = 0; i < n; i++) {
      const y = 1 - (2 * i + 1) / n
      const flat = Math.sqrt(1 - y * y)
      b.set([Math.cos(i * 2.39996) * flat, y, Math.sin(i * 2.39996) * flat], i * 3)
    }
    balls.set(n, b)
  }
  return b
}

// ---------------------------------------------------------------------------
// Frontend: a browser window, with the pieces of the page floating above it.

const panes: (Part & { up: number })[] = [
  { d: 'M9 13 H91 Q97 13 97 19 V81 Q97 87 91 87 H9 Q3 87 3 81 V19 Q3 13 9 13 Z', tone: 'pearl', up: 0 },
  { d: 'M9 13 H91 Q97 13 97 19 V26 H3 V19 Q3 13 9 13 Z', tone: 'navy', up: 0 },
  { d: 'M9 33 H26 V80 H9 Z', tone: 'mint', up: 0.12 },
  { d: 'M33 33 H91 V52 H33 Z', tone: 'sky', up: 0.24 },
  { d: 'M33 59 H49 V80 H33 Z', tone: 'teal', up: 0.36 },
  { d: 'M54 59 H70 V80 H54 Z', tone: 'green', up: 0.36 },
  { d: 'M75 59 H91 V80 H75 Z', tone: 'violet', up: 0.36 },
]
let page: Picture

const frontend: Scene = {
  mood: mood('#FFFFFF', '#BCD9E8', '#EBF3F7'),
  prepare: (c) => aim(c, -0.5 + 0.22 * Math.sin(c.t * 0.45), 0.2),
  place(i, o, c) {
    page ??= picture(panes)
    if (i >= page.count) return orbit(i, o, c)
    const n = page.part[i]
    const { up, tone } = panes[n]
    put(o, c, page.x[i] * 1.2, page.y[i] * 1.2, up && up + 0.08 * Math.sin(c.t * 1.2 - n * 1.3), page.gap * 0.5)
    wear(o, tones[tone])
  },
}

// ---------------------------------------------------------------------------
// Mobile: two phones that run the same app.

const BEZEL = 140
const COLS = 12
const ROWS = 30
const bezel = (() => {
  // Once around a rounded rectangle.
  const w = 0.42, h = 0.84, r = 0.13
  const sides = [[w, 0, 0, h - r], [0, h, w - r, 0], [-w, 0, 0, h - r], [0, -h, w - r, 0]]
  const round = 4 * (w + h - 2 * r) + TAU * r
  const out = new Float32Array(BEZEL * 2)
  for (let i = 0; i < BEZEL; i++) {
    let d = (i / BEZEL) * round
    for (let k = 0; ; k = (k + 1) % 4) {
      const [x, y, dx, dy] = sides[k]
      const long = 2 * (dx + dy)
      const way = k === 0 || k === 3 ? 1 : -1
      if (d < long) {
        out.set([x + way * (dx ? d - dx : 0), y + way * (dy ? d - dy : 0)], i * 2)
        break
      }
      d -= long
      if (d < (TAU * r) / 4) {
        const a = (k * TAU) / 4 + d / r
        out.set([[w - r, -w + r, -w + r, w - r][k] + Math.cos(a) * r, [h - r, h - r, -h + r, -h + r][k] + Math.sin(a) * r], i * 2)
        break
      }
      d -= (TAU * r) / 4
    }
  }
  return out
})()
const posts = [tones.sky, tones.green, tones.violet, tones.teal]

const mobile: Scene = {
  mood: mood('#FFFFFF', '#D5E9BF', '#EEF3F0'),
  prepare: (c) => aim(c, 0.12 * Math.sin(c.t * 0.4), 0.08),
  place(i, o, c) {
    const right = i % 2
    const k = i >> 1
    let x: number, y: number, s: number, coat = tones.navy
    if (k < BEZEL) {
      x = bezel[k * 2]
      y = bezel[k * 2 + 1]
      s = 0.021
    } else {
      const col = (k - BEZEL) % COLS
      const row = Math.floor((k - BEZEL) / COLS)
      x = (col - (COLS - 1) / 2) * 0.061
      y = ((ROWS - 1) / 2 - row) * 0.0515
      s = 0.025
      // Every few seconds a thumb moves the posts up by one.
      const swipe = c.t / 2.6
      const v = row - 3 + (Math.floor(swipe) + ramp(0, 0.45, swipe % 1)) * 11
      const post = Math.floor(v / 11)
      const line = v - post * 11
      if (row < 2) coat = tones.navy
      else if (row > 26) [coat, s] = col % 4 === 1 || col % 4 === 2 ? [tones.teal, 0.023] : [tones.pearl, 0.012]
      else if (row === 2 || row === 26) [coat, s] = [tones.pearl, 0.012]
      else if (line < 6) coat = posts[post & 3]
      else if (line >= 7 && line < 8 && col < 9) [coat, s] = [tones.ink, 0.02]
      else if (line >= 8 && line < 9 && col < 6) [coat, s] = [tones.silver, 0.02]
      else [coat, s] = [tones.pearl, 0.012]
    }
    const a = right ? -0.52 : 0.52
    put(o, c, (right ? 0.6 : -0.6) + x * Math.cos(a), y + 0.035 * Math.sin(c.t * 0.9 + right * 2.4), -x * Math.sin(a), s)
    wear(o, coat)
    o.stiff = 1.8
  },
}

// ---------------------------------------------------------------------------
// Backend: requests from three apps run through one API to four services.

const apps = [[0.62, -0.1], [0, 0.25], [-0.62, -0.1]] // y, z
const services = [[0.84, 0.15], [0.28, -0.22], [-0.28, 0.22], [-0.84, -0.15]]
const jobs = [tones.teal, tones.green, tones.sky, tones.violet]

const backend: Scene = {
  mood: mood('#FFFFFF', '#BFE0D5', '#EAF1F6'),
  prepare: (c) => aim(c, -0.46 + 0.16 * Math.sin(c.t * 0.35), 0.18),
  place(i, o, c) {
    if (i < 90) {
      const b = ball(30), k = Math.floor(i / 3), [y, z] = apps[i % 3]
      put(o, c, -1.22 + b[k * 3] * 0.11, y + b[k * 3 + 1] * 0.11, z + b[k * 3 + 2] * 0.11, 0.036)
      return wear(o, tones.silver)
    }
    if (i < 250) {
      const b = ball(40), k = (i - 90) >> 2, n = (i - 90) % 4, [y, z] = services[n]
      put(o, c, 1.22 + b[k * 3] * 0.14, y + b[k * 3 + 1] * 0.14, z + b[k * 3 + 2] * 0.14, 0.04)
      return wear(o, jobs[n])
    }
    if (i < 350) {
      // The API: a ring that everything goes through.
      const ring = i % 2, a = ((i - 250) / 100) * TAU + c.t * 0.25
      put(o, c, ring * 0.07 - 0.035, Math.cos(a) * 0.4, Math.sin(a) * 0.4, 0.027)
      return wear(o, tones.navy)
    }
    const u = (seed(i, 1) + c.t * (0.1 + 0.03 * seed(i, 4))) % 1
    const [y0, z0] = apps[i % 3]
    const n = (i >> 1) % 4
    const [y1, z1] = services[n]
    const before = 1 - ramp(0.02, 0.5, u), after = ramp(0.5, 0.98, u)
    const wide = 0.02 + 0.3 * Math.exp(-(((u - 0.5) / 0.1) ** 2)) * Math.sqrt(seed(i, 2))
    const a = seed(i, 3) * TAU + u * 7
    put(o, c, mix(-1.14, 1.14, u), y0 * before + y1 * after + Math.cos(a) * wide, z0 * before + z1 * after + Math.sin(a) * wide, 0.021 * (0.75 + 0.5 * seed(i, 5)) * ramp(0, 0.05, u) * ramp(1, 0.95, u))
    wear(o, u < 0.5 ? tones.silver : jobs[n])
    o.stiff = 4
  },
}

// ---------------------------------------------------------------------------
// Databases: three drums. Now and then a query lights up a row.

const PER_ROW = 46
const ROWS_IN = 4
const WALL = 3 * ROWS_IN * PER_ROW
const lids = [228, 110, 110] // the top one is seen in full
const drums = [tones.teal, tones.sky, tones.navy]

const databases: Scene = {
  mood: mood('#FFFFFF', '#C5CEEC', '#ECF0F9'),
  prepare: (c) => aim(c, c.t * 0.2, 0.42, 0.93),
  place(i, o, c) {
    const level = (d: number) => (1 - d) * (0.62 + 0.03 * Math.sin(c.t * 0.8)) - 0.04
    if (i >= WALL) {
      let k = i - WALL, d = 0
      while (k >= lids[d]) k -= lids[d++]
      const a = k * 2.39996, r = 0.77 * Math.sqrt((k + 0.5) / lids[d])
      put(o, c, Math.cos(a) * r, level(d) + 0.17, Math.sin(a) * r, d ? 0.044 : 0.047)
      return wear(o, tones.pearl)
    }
    const row = Math.floor(i / PER_ROW)
    const d = Math.floor(row / ROWS_IN)
    // Two rows are being read at any time.
    let read = 0
    for (let q = 0; q < 2; q++) {
      const beat = c.t / 1.5 + q * 0.5
      const pick = Math.floor(seed((Math.floor(beat) * 7 + q * 31) % N, 2) * 3 * ROWS_IN)
      if (pick === row) read = Math.max(read, Math.sin((beat % 1) * Math.PI))
    }
    const a = ((i % PER_ROW) + (row % 2) / 2) * (TAU / PER_ROW)
    const r = 0.8 + read * 0.05
    put(o, c, Math.cos(a) * r, level(d) + 0.15 - (row % ROWS_IN) * 0.1, Math.sin(a) * r, 0.047 * (1 + read * 0.2))
    wear(o, read > 0.35 ? tones.green : drums[d])
    o.glow = read * 0.5
  },
}

// ---------------------------------------------------------------------------
// Generative AI: a model in the middle, tools around it, and the calls it makes.

const CORE = 420
const TOOLS = 6
const PER_TOOL = 45
const kit = [tones.teal, tones.sky, tones.pink, tones.green, tones.navy, tones.mint]
const tool = { x: 0, y: 0, z: 0 }
const toolAt = (n: number, c: Ctx) => {
  const a = (n / TOOLS) * TAU + c.t * 0.24
  tool.x = Math.cos(a) * 1.12
  tool.y = 0.34 * Math.sin(a * 2 + 1)
  tool.z = Math.sin(a) * 1.02
}

const ai: Scene = {
  mood: mood('#FFFFFF', '#D2BDF3', '#F0EAFB', { ink: '#7A3BD0' }),
  prepare: (c) => aim(c, 0.2, 0.34),
  place(i, o, c) {
    if (i < CORE) {
      const b = ball(CORE), x = b[i * 3], y = b[i * 3 + 1], z = b[i * 3 + 2]
      const r = 0.45 * (1 + 0.06 * Math.sin(y * 5 + c.t * 2.1) + 0.05 * Math.sin(x * 6 - c.t * 1.6))
      put(o, c, x * r, y * r, z * r, 0.033)
      wear(o, i % 7 ? tones.violet : tones.pink)
      o.glow = 0.3
      return
    }
    const n = i % TOOLS
    toolAt(n, c)
    const k = i - CORE
    if (k < TOOLS * PER_TOOL) {
      const b = ball(PER_TOOL), j = Math.floor(k / TOOLS) * 3
      put(o, c, tool.x + b[j] * 0.15, tool.y + b[j + 1] * 0.15, tool.z + b[j + 2] * 0.15, 0.04)
      return wear(o, kit[n])
    }
    // A call goes out to the tool, and the answer comes back.
    const u = (c.t * 0.3 + n * 0.39 + seed(i, 1) * 0.22) % 1
    const out = u < 0.5
    const w = 0.2 + 0.8 * ramp(0, 1, out ? u * 2 : 2 - u * 2)
    const lift = Math.sin(w * Math.PI) * (out ? 0.2 : -0.12)
    put(o, c, tool.x * w + (seed(i, 2) - 0.5) * 0.05, tool.y * w + lift + (seed(i, 3) - 0.5) * 0.05, tool.z * w, 0.019)
    wear(o, out ? tones.violet : kit[n])
    o.stiff = 4
  },
  lines(c, _at, add) {
    const from = { ...blank }, mid = { ...blank }, to = { ...blank }
    put(from, c, 0, 0, 0, 0)
    for (let n = 0; n < TOOLS; n++) {
      toolAt(n, c)
      put(mid, c, tool.x * 0.5, tool.y * 0.5 + 0.4, tool.z * 0.5, 0)
      put(to, c, tool.x, tool.y, tool.z, 0)
      add(from.x, from.y, from.z, mid.x, mid.y, mid.z, to.x, to.y, to.z, 0.32, 1, 1)
    }
  },
}

// ---------------------------------------------------------------------------
// RAG: three pages of text. A question comes in, and the lines that answer it
// slide out of the pages.

const LINES = 15
const IN_LINE = 20
const SHEETS = 3
const widths = [0.5, 1, 1, 0.94, 1, 0.55, 1, 0.97, 1, 1, 0.42, 1, 0.95, 1, 0.66]
const found = [[2, 8], [4, 12], [1, 9]] // which lines, per page
const print = [hex('#C9CFE2'), hex('#7C86A8')] as const
const cycle = { lit: 0, out: 0 }

const rag: Scene = {
  mood: mood('#FFFFFF', '#CFCBEF', '#EDEFFA', { ink: '#5B5F9A' }),
  prepare(c) {
    aim(c, -0.62 + 0.14 * Math.sin(c.t * 0.35), 0.16)
    const p = (c.t / 8) % 1
    cycle.lit = ramp(0.02, 0.1, p) * ramp(0.97, 0.9, p)
    cycle.out = ramp(0.14, 0.26, p) * ramp(0.92, 0.82, p)
  },
  place(i, o, c) {
    const k = i - SHEETS * LINES * IN_LINE
    if (k >= 0) {
      // The question.
      const b = ball(N - SHEETS * LINES * IN_LINE)
      const r = 0.15 * (1 + 0.12 * Math.sin(c.t * 2.4))
      put(o, c, 1.02 + b[k * 3] * r, 0.8 + b[k * 3 + 1] * r, 0.6 + b[k * 3 + 2] * r, 0.03)
      wear(o, tones.violet)
      o.glow = 0.6
      return
    }
    const sheet = Math.floor(i / (LINES * IN_LINE))
    const line = Math.floor(i / IN_LINE) % LINES
    const u = (i % IN_LINE) / (IN_LINE - 1)
    const hit = found[sheet].indexOf(line)
    const x = -0.46 + u * 0.92 * widths[line] + (1 - sheet) * -0.12
    const y = 0.64 - line * 0.092
    const z = (1 - sheet) * 0.52
    if (hit < 0) {
      put(o, c, x, y, z, line ? 0.0215 : 0.03)
      wear(o, line ? print : tones.navy)
      return
    }
    const row = sheet * 2 + hit
    const way = cycle.out
    put(o, c, mix(x, 0.62 + u * 0.8, way), mix(y, 0.42 - row * 0.15, way) + Math.sin(way * Math.PI) * 0.12, mix(z, 0.6, way), 0.0215 + 0.009 * cycle.lit)
    wear(o, cycle.lit > 0.3 ? tones.violet : print)
    o.glow = cycle.lit * 0.25
    o.haze *= 1 - cycle.lit
  },
  lines(c, _at, add) {
    // The edges of the pages.
    const a = { ...blank }, b = { ...blank }
    const corners = [[-0.56, 0.76], [0.56, 0.76], [0.56, -0.76], [-0.56, -0.76]]
    for (let sheet = 0; sheet < SHEETS; sheet++)
      for (let k = 0; k < 4; k++) {
        const [x0, y0] = corners[k], [x1, y1] = corners[(k + 1) % 4]
        put(a, c, x0 + (1 - sheet) * -0.12, y0, (1 - sheet) * 0.52, 0)
        put(b, c, x1 + (1 - sheet) * -0.12, y1, (1 - sheet) * 0.52, 0)
        add(a.x, a.y, a.z, (a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2, b.x, b.y, b.z, 0.34 - sheet * 0.08, 1, 1)
      }
  },
}

// ---------------------------------------------------------------------------
// Cloud: containers go up, and turn from blue to green on the way.

const STACKS = 3
const BOXES = 3
const IN_BOX = 26
const BOXED = STACKS * BOXES * IN_BOX
const box = (() => {
  const out: number[] = []
  for (let x = -1; x < 2; x++) for (let y = -1; y < 2; y++) for (let z = -1; z < 2; z++) if (x || y || z) out.push(x, y, z)
  return out
})()
// The outside of a few balls pushed together, with a flat base.
const puffs = [[-0.2, 0.3, 0, 0.5], [0.36, 0.2, 0.04, 0.42], [-0.72, 0.08, 0.02, 0.32], [0.82, 0.04, -0.02, 0.27], [0.04, 0.12, 0.3, 0.36], [0.02, 0.12, -0.3, 0.34]]
const BASE = -0.14
const sky = (() => {
  const many = N - BOXED
  const all: [number, number, number][] = []
  for (const [cx, cy, cz, r] of puffs) {
    const n = Math.round(r * r * 2600)
    const b = ball(n)
    for (let i = 0; i < n; i++) {
      const x = cx + b[i * 3] * r, y = Math.max(BASE, cy + b[i * 3 + 1] * r), z = cz + b[i * 3 + 2] * r
      if (puffs.every(([px, py, pz, pr]) => Math.hypot(x - px, y - py, z - pz) > pr * 0.985 || (px === cx && py === cy && pz === cz))) all.push([x, y, z])
    }
  }
  // Take an even share of them, whatever their number.
  return Float32Array.from({ length: many * 3 }, (_, i) => all[Math.floor((Math.floor(i / 3) / many) * all.length)][i % 3])
})()

const cloud: Scene = {
  mood: mood('#FFFFFF', '#BFDCEF', '#EAF2FA'),
  prepare: (c) => aim(c, 0.42 * Math.sin(c.t * 0.28), 0.14),
  place(i, o, c) {
    if (i >= BOXED) {
      const k = (i - BOXED) * 3
      const y = sky[k + 1]
      put(o, c, sky[k] * (1 + 0.012 * Math.sin(c.t + k)), y + 0.1 + 0.02 * Math.sin(c.t * 0.8 + sky[k] * 3), sky[k + 2], 0.036)
      return wear(o, y > 0.42 ? tones.pearl : y > 0.1 ? tones.sky : tones.silver)
    }
    const part = (i % IN_BOX) * 3
    const n = Math.floor(i / IN_BOX)
    const stack = n % STACKS
    const u = (Math.floor(n / STACKS) / BOXES + c.t * 0.07 + stack * 0.12) % 1
    const y = mix(-1.02, 0, u)
    const size = 0.09 * ramp(0, 0.1, u) * ramp(1, 0.86, u)
    put(o, c, (stack - 1) * 0.52 + box[part] * size, y + box[part + 1] * size, box[part + 2] * size, 0.041 * (size / 0.09))
    wear(o, u > 0.46 ? tones.green : tones.navy)
    o.stiff = 3
  },
}

// ---------------------------------------------------------------------------
// Enterprise: a company as a tree. Requests climb it, from one desk to the next.

const DEPTS = 5
const TEAMS = 15
const HEAD = 110
const PER_DEPT = 46
const PER_TEAM = 24
const seat = { x: 0, y: 0, z: 0 }
const sit = (level: number, n: number) => {
  const a = level === 1 ? (n / DEPTS) * TAU : ((n + 0.5) / TEAMS) * TAU - TAU / DEPTS / 2
  const r = [0, 0.66, 1.16][level]
  seat.x = Math.cos(a) * r
  seat.y = [0.74, 0.1, -0.56][level]
  seat.z = Math.sin(a) * r
}

const enterprise: Scene = {
  mood: mood('#FFFFFF', '#CDE3C0', '#EEF3F3', { ink: '#2A5F52' }),
  prepare: (c) => aim(c, c.t * 0.15, 0.3),
  place(i, o, c) {
    const depts = HEAD + DEPTS * PER_DEPT
    const teams = depts + TEAMS * PER_TEAM
    if (i < teams) {
      const level = i < HEAD ? 0 : i < depts ? 1 : 2
      const k = i - [0, HEAD, depts][level]
      const many = [1, DEPTS, TEAMS][level]
      const b = ball([HEAD, PER_DEPT, PER_TEAM][level]), j = Math.floor(k / many) * 3
      const r = [0.23, 0.15, 0.095][level]
      sit(level, k % many)
      put(o, c, seat.x + b[j] * r, seat.y + b[j + 1] * r, seat.z + b[j + 2] * r, [0.039, 0.038, 0.034][level])
      return wear(o, [tones.navy, tones.teal, (k % many) % 3 ? tones.sky : tones.mint][level])
    }
    // From a team to its department, then to the top.
    const n = i % TEAMS
    const u = (c.t * 0.16 + n * 0.23 + seed(i, 1) * 0.1) % 1
    const low = u < 0.5
    sit(low ? 2 : 1, low ? n : Math.floor(n / 3))
    const { x, y, z } = seat
    sit(low ? 1 : 0, Math.floor(n / 3))
    const w = ramp(0.06, 0.94, low ? u * 2 : u * 2 - 1)
    const loose = 0.03
    put(o, c, mix(x, seat.x, w) + (seed(i, 2) - 0.5) * loose, mix(y, seat.y, w) + (seed(i, 3) - 0.5) * loose, mix(z, seat.z, w) + (seed(i, 4) - 0.5) * loose, 0.02)
    wear(o, tones.green)
    o.stiff = 4
  },
  lines(c, _at, add) {
    const a = { ...blank }, b = { ...blank }
    for (let n = 0; n < DEPTS + TEAMS; n++) {
      const level = n < DEPTS ? 1 : 2
      const k = level === 1 ? n : n - DEPTS
      sit(level, k)
      put(a, c, seat.x, seat.y, seat.z, 0)
      sit(level - 1, Math.floor(k / 3))
      put(b, c, seat.x, seat.y, seat.z, 0)
      add(a.x, a.y, a.z, (a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2, b.x, b.y, b.z, 0.3, 1, 1)
    }
  },
}

export const skills: Record<string, Scene> = { frontend, mobile, backend, databases, ai, rag, cloud, enterprise }
