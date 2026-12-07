// Component library entry: inject the shared SVG defs, register every custom element,
// and add Leiwen corners to every .framed element. Import this first on every page.
import defs from '../defs.svg?raw'
import { injectCorners } from '../js/ornaments.js'
import './glory.js'
import './kintsugi.js'
import './makie.js'
import './cloisonne.js'
import './brushstroke.js'
import './icon.js'
import './rule.js'
import './seigaiha.js'

if (!document.getElementById('g-metal')) document.body.insertAdjacentHTML('afterbegin', defs)
injectCorners()
