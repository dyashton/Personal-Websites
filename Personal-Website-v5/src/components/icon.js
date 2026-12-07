// <ad-icon name="ruyi">: outline icons from src/defs.svg (symbols named i-<name>).
// Colour follows `color` (default gold); size follows --icon-size (default 48px).
// Decorative unless given a label, which makes it role="img".
import { el } from '../js/util.js'

export const ICONS = ['ruyi', 'cloud-collar', 'endless-knot', 'armillary', 'dougong', 'gongshi', 'inkstone', 'brush-rest', 'glory', 'mail', 'camera', 'in', 'code']

customElements.define(
  'ad-icon',
  class extends HTMLElement {
    static observedAttributes = ['name', 'label']

    attributeChangedCallback() {
      if (this.isConnected) this.render()
    }

    connectedCallback() {
      this.render()
    }

    render() {
      const label = this.getAttribute('label')
      const svg = el(null, 'svg', { viewBox: '0 0 48 48', focusable: 'false' })
      if (label) {
        svg.setAttribute('role', 'img')
        svg.setAttribute('aria-label', label)
      } else svg.setAttribute('aria-hidden', 'true')
      el(svg, 'use', { href: `#i-${this.getAttribute('name')}` })
      this.replaceChildren(svg)
    }
  },
)
