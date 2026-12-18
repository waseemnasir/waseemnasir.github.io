import type { RGB } from './gl'

export const N = 1000
export const TAU = Math.PI * 2

export const clamp = (x: number, a = 0, b = 1) => (x < a ? a : x > b ? b : x)
export const mix = (a: number, b: number, t: number) => a + (b - a) * t
export const ramp = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a))
  return t * t * (3 - 2 * t)
}

export const hex = (h: string): RGB => {
  const n = parseInt(h.slice(1), 16)
  return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]
}

// Backdrops are mixed in OKLab, so one tint turns into another without going grey.
const toLinear = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
const toGamma = (c: number) => (c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055)
function lab([r, g, b]: RGB): RGB {
  const R = toLinear(r), G = toLinear(g), B = toLinear(b)
  const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B)
  const m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B)
  const s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B)
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7821055888 * m - 0.8077173769 * s,
  ]
}
export function mixColor(a: RGB, b: RGB, t: number): RGB {
  if (t <= 0) return a
  if (t >= 1) return b
  const p = lab(a), q = lab(b)
  const L = mix(p[0], q[0], t), A = mix(p[1], q[1], t), B = mix(p[2], q[2], t)
  const l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3
  const m = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3
  const s = (L - 0.0894841775 * A - 1.291485548 * B) ** 3
  return [
    clamp(toGamma(clamp(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s))),
    clamp(toGamma(clamp(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s))),
    clamp(toGamma(clamp(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s))),
  ]
}

// Eight fixed random numbers per dot, the same on every visit.
export const seeds = (() => {
  let a = 0x2f6b1c7
  const next = () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  return Float32Array.from({ length: N * 8 }, next)
})()
export const seed = (i: number, j: number) => seeds[i * 8 + j]

// Bell-shaped random numbers, also fixed and worked out once.
const bells = Float32Array.from({ length: N * 8 }, (_, n) => {
  const i = n >> 3
  const j = n & 7
  return Math.sqrt(-2 * Math.log(Math.max(1e-4, seed(i, j)))) * Math.cos(TAU * seed(i, (j + 1) % 8))
})
export const bell = (i: number, j: number) => bells[i * 8 + j]
