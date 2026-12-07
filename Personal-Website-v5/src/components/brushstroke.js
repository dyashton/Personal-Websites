// <ad-brushstroke>: a single gold-leaf brush / palette-knife stroke, ragged at its
// trailing end where the bristles split. Static (it carries the gold-leaf filter).
//   direction  ltr | rtl   (default ltr)
import { el, r1 } from '../js/util.js'
import { defineDrawn } from './base.js'

function drawBrushstroke(svg, W, H, stream, host) {
  const R = stream(1)
  const rtl = host.getAttribute('direction') === 'rtl'
  const X = (x) => (rtl ? W - x : x)
  const x0 = W * 0.02
  const x1 = W * 0.84
  const mid = H / 2
  const half = H * 0.36
  const phase = [R() * 6, R() * 6, R() * 6]
  const bow = R.range(-0.12, 0.12) * H
  const centre = (t) => mid + Math.sin(t * Math.PI) * bow
  // Loaded at the start, full through the body, thinning towards the split
  const width = (t) => half * Math.min(1, 0.35 + t * 7) * (1 - Math.max(0, t - 0.8) * 1.4)
  const edge = (t, k) => 1 + 0.07 * Math.sin(phase[k] + t * 23) + 0.05 * Math.sin(phase[k] * 2 + t * 61)

  const N = 60
  const top = []
  const bottom = []
  for (let i = 0; i <= N; i++) {
    const t = i / N
    const x = x0 + (x1 - x0) * t
    top.push(`${r1(X(x))},${r1(centre(t) - width(t) * edge(t, 0))}`)
    bottom.push(`${r1(X(x))},${r1(centre(t) + width(t) * edge(t, 1))}`)
  }

  const g = el(svg, 'g', { filter: 'url(#leaf)' })
  // Rounded loading blob at the start of the stroke
  const r0 = width(0) * 1.05
  el(g, 'ellipse', { cx: r1(X(x0 + r0 * 0.4)), cy: r1(centre(0)), rx: r1(r0 * 0.9), ry: r1(r0), fill: 'url(#g-metal)' })
  el(g, 'polygon', { points: [...top, ...bottom.reverse()].join(' '), fill: 'url(#g-metal)' })

  // Bristle tails splitting off the trailing end
  const tails = 7
  for (let k = 0; k < tails; k++) {
    const off = (k / (tails - 1) - 0.5) * 2 * width(0.86) * 0.9
    const y = centre(0.86) + off
    const len = (W - x1) * R.range(0.4, 1)
    const w = H * R.range(0.025, 0.06)
    el(g, 'polygon', {
      points: `${r1(X(x1 - W * 0.06))},${r1(y - w)} ${r1(X(x1 + len))},${r1(y + R.range(-0.04, 0.04) * H)} ${r1(X(x1 - W * 0.06))},${r1(y + w)}`,
      fill: 'url(#g-metal)',
      'fill-opacity': r1(R.range(0.6, 1) * 100) / 100,
    })
  }

  // Dark drag lines left by the knife/bristles
  for (let k = 0; k < 6; k++) {
    const y = centre(0.5) + R.range(-0.7, 0.7) * half
    const a = R.range(0.05, 0.3)
    const b = R.range(0.6, 0.92)
    el(g, 'path', {
      d: `M${r1(X(x0 + (x1 - x0) * a))} ${r1(y)}Q${r1(X(x0 + (x1 - x0) * ((a + b) / 2)))} ${r1(y + R.range(-3, 3))} ${r1(X(x0 + (x1 - x0) * b))} ${r1(y + R.range(-2, 2))}`,
      fill: 'none',
      stroke: '#5a4116',
      'stroke-width': r1(R.range(0.5, 1.1) * 10) / 10,
      'stroke-opacity': 0.4,
    })
  }
}

defineDrawn('ad-brushstroke', drawBrushstroke, { animate: 'none' })
