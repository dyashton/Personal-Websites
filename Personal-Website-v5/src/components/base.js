// Base for generated-SVG components. Light DOM (no shadow root) so the shared
// gradients, filters and symbols in src/defs.svg resolve with url(#…) / <use>.
import { mount } from '../js/mount.js'
import { el } from '../js/util.js'

/**
 * Define <name> as a block that draws into an SVG sized to the element.
 *
 * Common attributes:
 *   seed     integer; same seed → same drawing
 *   animate  load | view | none (default per component)
 *   label    if set, the drawing is exposed as role="img" with this label
 *
 * draw(svg, W, H, stream, element) receives the element so it can read its own attributes.
 */
export function defineDrawn(name, draw, { animate = 'view' } = {}) {
  if (customElements.get(name)) return
  customElements.define(
    name,
    class extends HTMLElement {
      connectedCallback() {
        if (this._svg) return
        const label = this.getAttribute('label')
        const svg = el(this, 'svg', label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': 'true', focusable: 'false' })
        this._svg = svg
        mount(svg, (s, W, H, stream) => draw(s, W, H, stream, this), {
          seed: Number(this.getAttribute('seed') ?? 1),
          host: this,
          animate: this.getAttribute('animate') ?? animate,
        })
      }
    },
  )
}

/** Read a numeric attribute with a fallback. */
export const num = (elm, attr, fallback) => {
  const v = elm.getAttribute(attr)
  return v === null || v === '' || Number.isNaN(Number(v)) ? fallback : Number(v)
}
