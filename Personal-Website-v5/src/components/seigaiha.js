// <ad-seigaiha>: the seigaiha wave pattern (spec §4.6), as a strip or a page backdrop. Static.
//
//   <ad-seigaiha></ad-seigaiha>                    64px strip, faded at both ends (place in a positioned parent)
//   <ad-seigaiha variant="backdrop"></ad-seigaiha> fixed full-viewport layer behind the page content
//
// Attributes: scale = ring radius in px (default 16; 22 for the backdrop).
// Colours come from CSS: --sgh-fill (must match the surface behind it) and --sgh-alpha (stroke opacity).
import { buildSeigaiha } from '../js/ornaments.js'
import { el } from '../js/util.js'
import { num } from './base.js'

let uid = 0

customElements.define(
  'ad-seigaiha',
  class extends HTMLElement {
    connectedCallback() {
      if (this.firstChild) return
      this.setAttribute('aria-hidden', 'true')
      const R = num(this, 'scale', this.getAttribute('variant') === 'backdrop' ? 22 : 16)
      const id = `sgh-${++uid}`
      const svg = el(this, 'svg', { focusable: 'false' })
      const pattern = el(el(svg, 'defs'), 'pattern', { id, width: 2 * R, height: R, patternUnits: 'userSpaceOnUse' })
      buildSeigaiha(pattern, R)
      el(svg, 'rect', { width: '100%', height: '100%', fill: `url(#${id})` })
    }
  },
)
