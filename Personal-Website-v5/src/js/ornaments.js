// Static ornaments built once at startup.
import { el } from './util.js'

/** Inject the four Leiwen key corners into every .framed element (spec §5). */
export function injectCorners(root = document) {
  for (const host of root.querySelectorAll('.framed')) {
    for (const pos of ['tl', 'tr', 'bl', 'br']) {
      const svg = el(host, 'svg', { class: `corner ${pos}`, 'aria-hidden': 'true', focusable: 'false' })
      el(svg, 'use', { href: '#corner', width: '100%', height: '100%' })
    }
  }
}

/**
 * Fill the seigaiha <pattern> (spec §4.6). Tile is 2R × R; rows sit R/2 apart and
 * alternate by R horizontally. Rows are painted top to bottom and rings large to
 * small, each filled with the surface colour so lower rows cover the ones above.
 * Geometry only: fill and stroke colours are set in CSS (ad-seigaiha circle).
 */
export function buildSeigaiha(pattern, R = 16) {
  const rings = [R, R * 0.75, R * 0.5, R * 0.25]
  for (let cy = -R / 2; cy <= R * 1.5; cy += R / 2) {
    const off = Math.abs(Math.round(cy / (R / 2))) % 2 ? R : 0
    for (let cx = off - 2 * R; cx <= 2 * R + off; cx += 2 * R) {
      for (const r of rings) el(pattern, 'circle', { cx, cy, r })
    }
  }
}
