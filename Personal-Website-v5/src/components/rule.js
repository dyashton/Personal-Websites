// <ad-rule>: the arrow-tipped ornament rule with the diamond and plum blossom (spec §4.4).
// Decorative. Size it with CSS (width / max-width); it is always 24px tall.
customElements.define(
  'ad-rule',
  class extends HTMLElement {
    connectedCallback() {
      if (this.firstChild) return
      this.setAttribute('aria-hidden', 'true')
      this.innerHTML =
        '<svg class="orn-a" viewBox="0 0 30 12"><use href="#ornA"/></svg>' +
        '<span class="orn-ln"></span>' +
        '<svg class="orn-c" viewBox="0 0 120 24"><use href="#ornC"/></svg>' +
        '<span class="orn-ln"></span>' +
        '<svg class="orn-a flip" viewBox="0 0 30 12"><use href="#ornA"/></svg>'
    }
  },
)
