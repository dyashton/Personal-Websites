// Contact: gold rays hanging from the fret band (spec §4.8) above the v4 link list.
import '../site.js'
import { drawContactRays } from '../js/figures.js'
import { mount } from '../js/mount.js'

mount(document.getElementById('contact-rays'), drawContactRays, { seed: 7, animate: 'load' })
