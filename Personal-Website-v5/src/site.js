// Shared by every page: component library (defs, custom elements, frame corners).
// The site has no nav bar: the tabs (partials/tabs.html) sit at the top of each page's main content.
import './components/index.js'

// Inner pages stay hidden until their content is in and the fonts are loaded, then fade in once.
// The frame's wait lets the page script, which runs after this import, finish building.
requestAnimationFrame(() => document.fonts.ready.then(() => requestAnimationFrame(() => document.documentElement.classList.add('ready'))))
