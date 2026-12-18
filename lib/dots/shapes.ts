// Pictures made of dots. Each one is a few SVG paths on a 100 × 100 board, filled
// with evenly spaced points at load time. Later parts sit on top.

import { N, hex, seed } from './util'
import type { RGB } from './gl'

// Every dot has a lit side and a shaded side.
const tone = (lit: string, shade: string): [RGB, RGB] => [hex(lit), hex(shade)]
export const tones = {
  pearl: tone('#FFFFFF', '#B4CBC6'),
  silver: tone('#F4F6F9', '#A9B2C1'),
  mint: tone('#DDF3EA', '#83BCA8'),
  teal: tone('#93CDB9', '#2F6B5B'),
  green: tone('#C6E78E', '#6A9C2F'),
  sky: tone('#D3EAF6', '#6E9FC2'),
  navy: tone('#7E8CC2', '#1B2450'),
  ink: tone('#667089', '#171C2B'),
  violet: tone('#C9A0FF', '#7429CF'),
  pink: tone('#FBC6F3', '#BC45D2'),
}
export type Tone = keyof typeof tones

export type Part = { d: string; stroke?: number; tone: Tone; cut?: boolean }

export type Picture = {
  count: number
  x: Float32Array // -1..1
  y: Float32Array // -1..1, up
  part: Uint8Array
  gap: number // distance between neighbours in the same units
  parts: Part[]
}

const SIZE = 250

export function picture(parts: Part[]): Picture {
  const ctx = new OffscreenCanvas(SIZE, SIZE).getContext('2d', { willReadFrequently: true })!
  const owner = new Uint8Array(SIZE * SIZE)
  parts.forEach((part, n) => {
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.clearRect(0, 0, SIZE, SIZE)
    ctx.scale(SIZE / 100, SIZE / 100)
    ctx.lineCap = ctx.lineJoin = 'round'
    const path = new Path2D(part.d)
    if (part.stroke) {
      ctx.lineWidth = part.stroke
      ctx.stroke(path)
    } else ctx.fill(path)
    const { data } = ctx.getImageData(0, 0, SIZE, SIZE)
    for (let i = 0; i < owner.length; i++) if (data[i * 4 + 3] > 127) owner[i] = part.cut ? 0 : n + 1
  })

  // Find the tightest triangular grid that still fits in N dots.
  const walk = (gap: number, visit: (x: number, y: number, o: number) => void) => {
    const row = gap * 0.866
    for (let y = row / 2, j = 0; y < 100; y += row, j++)
      for (let x = j % 2 ? gap / 2 : gap; x < 100; x += gap) {
        const o = owner[Math.floor((y / 100) * SIZE) * SIZE + Math.floor((x / 100) * SIZE)]
        if (o) visit(x, y, o - 1)
      }
  }
  let lo = 0.8
  let hi = 8
  for (let k = 0; k < 14; k++) {
    const mid = (lo + hi) / 2
    let count = 0
    walk(mid, () => count++)
    if (count > N) lo = mid
    else hi = mid
  }
  const out: Picture = { count: 0, x: new Float32Array(N), y: new Float32Array(N), part: new Uint8Array(N), gap: hi / 50, parts }
  const found: [number, number, number][] = []
  walk(hi, (x, y, o) => found.push([x, y, o]))
  // Shuffle, so neighbours in the picture arrive from different places.
  found
    .map((p, i) => [seed(i % N, 5), p] as const)
    .sort((a, b) => a[0] - b[0])
    .forEach(([, [x, y, o]], i) => {
      out.x[i] = x / 50 - 1
      out.y[i] = 1 - y / 50
      out.part[i] = o
      out.count = i + 1
    })
  return out
}

const ribs = [5, 23, 41, 59, 77]
const swatches: Tone[] = ['teal', 'mint', 'green', 'sky', 'violet', 'pink']

export const drawings: Record<string, Part[]> = {
  ess: [
    { d: 'M50 5 A45 45 0 1 1 49.9 5 Z', tone: 'green' },
    { d: 'M29 52 L44 67 L72 36', stroke: 10, tone: 'pearl' },
  ],
  smarthire: [
    { d: 'M41 5 A36 36 0 1 1 40.9 5 Z', tone: 'navy' },
    { d: 'M41 13 A28 28 0 1 1 40.9 13 Z', tone: 'pearl' },
    { d: 'M41 24 A8.5 8.5 0 1 1 40.9 24 Z', tone: 'teal' },
    { d: 'M24 61 Q24 45 41 45 Q58 45 58 61 Q50 69 41 69 Q32 69 24 61 Z', tone: 'teal' },
    { d: 'M70 70 L91 91', stroke: 12, tone: 'navy' },
  ],
  upcover: [
    { d: 'M50 46 L50 84 Q50 93 58 93 Q66 93 66 85', stroke: 4.6, tone: 'ink' },
    { d: 'M50 4 L50 12', stroke: 3.5, tone: 'ink' },
    ...ribs.map((x, i) => ({
      d: `M50 9 Q${x} 10 ${x} 53 Q${x + 9} 44 ${x + 18} 53 Q${x + 18} 10 50 9 Z`,
      tone: (i % 2 ? 'pearl' : 'sky') as Tone,
    })),
  ],
  corckcrm: [
    { d: 'M84 24 L94 24 L94 47 L49 47 L49 58', stroke: 4.6, tone: 'ink' },
    { d: 'M42 57 L56 57 L58 95 L40 95 Z', tone: 'navy' },
    ...swatches.map((s, i) => ({ d: `M${5 + i * 13} 9 h13 v29 h-13 Z`, tone: s })),
  ],
  'hm-motors': [
    { d: 'M3 69 Q2 55 13 52 L25 49 Q35 30 46 29 L63 29 Q74 30 84 48 L93 51 Q98 54 97 69 Z', tone: 'teal' },
    { d: 'M31 48 Q39 35 46 34.5 L52 34.5 L52 48 Z', tone: 'pearl' },
    { d: 'M56.5 34.5 L62 34.5 Q70 35 77 48 L56.5 48 Z', tone: 'pearl' },
    { d: 'M25 57 A11.5 11.5 0 1 1 24.9 57 Z M76 57 A11.5 11.5 0 1 1 75.9 57 Z', tone: 'ink' },
    { d: 'M25 64 A4.5 4.5 0 1 1 24.9 64 Z M76 64 A4.5 4.5 0 1 1 75.9 64 Z', tone: 'silver' },
  ],
  dipidi: [
    { d: 'M16 8 H62 Q72 8 72 18 V42 Q72 52 62 52 H30 L14 66 L16 52 Q6 52 6 42 V18 Q6 8 16 8 Z', tone: 'ink' },
    { d: 'M40 36 H92 V84 H40 Z', cut: true, tone: 'ink' },
    { d: 'M50 41 H86 Q95 41 95 50 V72 Q95 81 86 81 L88 95 L72 81 H50 Q41 81 41 72 V50 Q41 41 50 41 Z', tone: 'violet' },
    { d: 'M55 57 A4.2 4.2 0 1 1 54.9 57 Z M68 57 A4.2 4.2 0 1 1 67.9 57 Z M81 57 A4.2 4.2 0 1 1 80.9 57 Z', tone: 'pearl' },
  ],
  taql: [
    { d: 'M20 4 H64 L82 22 V96 H20 Z', tone: 'pearl' },
    { d: 'M64 4 L82 22 H64 Z', tone: 'navy' },
    { d: 'M29 33 h9 v9 h-9 Z M29 51 h9 v9 h-9 Z', tone: 'green' },
    { d: 'M29 69 h9 v9 h-9 Z', tone: 'violet' },
    { d: 'M44 37.5 H73 M44 55.5 H73 M44 73.5 H65', stroke: 4.4, tone: 'navy' },
  ],
  'spring-store': [
    { d: 'M33 46 V24 Q33 7 50 7 Q67 7 67 24 V46', stroke: 5.4, tone: 'ink' },
    { d: 'M17 32 H83 L90 96 H10 Z', tone: 'green' },
    { d: 'M15 50 H85 L86.6 64 H13.4 Z', tone: 'pearl' },
  ],
}
