/**
 * Build an HTML element: h('a', { href }, 'text', childNode, null, …).
 * Strings become text nodes (never parsed as HTML); null/false children are skipped.
 */
export function h(tag, attrs = {}, ...children) {
  const node = document.createElement(tag)
  for (const [k, v] of Object.entries(attrs)) {
    if (v !== null && v !== undefined && v !== false) node.setAttribute(k, v)
  }
  for (const c of children.flat()) {
    if (c === null || c === undefined || c === false) continue
    node.append(c instanceof Node ? c : String(c))
  }
  return node
}

/**
 * Scroll `child` into view inside its scrolling `box` only (never the page, so an
 * in-progress smooth page scroll is not interrupted).
 */
export function revealWithin(box, child) {
  if (!box || !child) return
  const b = box.getBoundingClientRect()
  const c = child.getBoundingClientRect()
  let left = 0
  let top = 0
  if (c.left < b.left) left = c.left - b.left - 8
  else if (c.right > b.right) left = c.right - b.right + 8
  if (c.top < b.top) top = c.top - b.top - 6
  else if (c.bottom > b.bottom) top = c.bottom - b.bottom + 6
  if (left || top) box.scrollBy({ left, top })
}
