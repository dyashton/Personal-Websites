const NS = 'http://www.w3.org/2000/svg'

/** Create an SVG element, set attributes, append to parent (if given). */
export function el(parent, tag, attrs = {}) {
  const node = document.createElementNS(NS, tag)
  for (const k in attrs) node.setAttribute(k, attrs[k])
  if (parent) parent.appendChild(node)
  return node
}

/** Round to one decimal: keeps generated markup small. */
export const r1 = (v) => Math.round(v * 10) / 10

export const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v))
export const lerp = (a, b, t) => a + (b - a) * t
export const rad = (deg) => (deg * Math.PI) / 180

/**
 * Seeded RNG (mulberry32) so every redraw of a scene looks the same.
 * Returns a function () => [0, 1) with helpers attached.
 */
export function rng(seed) {
  let a = seed >>> 0
  const next = () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  next.range = (lo, hi) => lo + (hi - lo) * next()
  next.chance = (p) => next() < p
  /** Approximately normal, mean 0, sd 1. */
  next.gauss = () => (next() + next() + next() + next() - 2) * 1.732
  return next
}

/** Independent RNG streams per layer, so layers stay stable when others change. */
export const streams = (seed) => (k) => rng(seed * 7919 + k * 104729)
