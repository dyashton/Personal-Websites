# Personal Website v5

The design spec in `docs/design-spec.md` is the source of truth. Read it before changing anything visual.

- Static multi-page site mirroring v4's pages (`/`, `/projects/`, `/experience/`, `/credentials/`, `/contact/`): one
  `index.html` per route, vanilla ES modules in `src/`, built with Vite. No framework, no CSS framework. Shared
  head, skip link and tabs live in `partials/` (`<!-- @include x.html -->`); content lives in `src/data/*.js`. New routes go
  in `pages` in `vite.config.js`.
- Page headings are centred (Ashton, 2026-12-07).
- No footer on any page (Ashton removed it on 2026-12-04, overriding the spec). No nav bar either (Ashton, 2026-12-05): the
  only navigation is the row of tabs, centred (Ashton, 2026-12-07) (`partials/tabs.html`, `<!-- @include tabs.html -->`) at the top of each page's
  `<main>`; on the home page it floats over the hero, inside the frame, on desktop. Keep it on one row from 360px.
- The home page is exactly one viewport (no scrolling, `body.home`); keep it hero-only, with the name block centred (Ashton, 2026-12-07), with no fret band
  along its bottom (Ashton, 2026-12-07). Every page, home included, has
  the `<ad-seigaiha variant="backdrop">` wave background (Ashton's choice, 2026-12-04).
- Hero kintsugi (Ashton, 2026-12-04): gold-mended cracks break out from the hero's top-left corner and all down its left edge (Ashton, 2026-12-07), spreading through
  its left half (Ashton, 2026-12-05; about two-thirds on phones), giving out raggedly toward the middle, behind the rays (`cornerCracks` in `src/js/hero.js`). They are part of the ground, not a feature: thin dull gold
  in a dark groove, lit only near the fan's glow, so keep them dim. Their layout is pinned: a fixed step count and one RNG per crack, so a resize only
  scales them; keep it that way. Cracks never cross: one that meets another stops square against it (`crackNetwork`), so they read as broken glaze, not hair. Each crack is one tapered filled shape (never overlapping stroked pieces: they bead into dots), coloured by its own dark-to-pale gold gradient. On load they are uncovered by a composited left-to-right sweep (`.ground-wipe`; never animate the cracks
  themselves: it stutters). The home intro is held (`body.loading`) until the art is built. Order (Ashton, 2026-12-07):
  sun (grows in from its corner), rays and cracks begin first; the frame draws from 1.5s over 2s (`frame.js`: transform-only,
  never animate SVG strokes there; no CSS borders on home).
  and run behind the hero text (no cut-out around the text: Ashton wants them visible there; behind the name they only ease down to about half
  strength through a soft CSS mask set in `src/pages/home.js`, Ashton 2026-12-07). The gold-leaf strip at the top of the ray fan was removed; don't bring it back.
- Library pieces in use: section icons on Experience, the observatory relic beside Research, the maki-e writing-box
  relic on Contact, a kintsugi seam through the typed address on the 404 page (`404.html`, served via `not_found_handling` in
  wrangler.jsonc; its guesses live in `ALIASES` in `src/pages/not-found.js`, so add an alias when a route is added).
  Place a piece only where its meaning fits the page; don't scatter them.
- Every generated SVG is drawn from its real pixel size (W, H) inside a `draw(svg, W, H, stream)` function and
  mounted with `mount()` from `src/js/mount.js`. Never hard-code coordinates; use the seeded `stream(k)` RNGs so
  redraws are repeatable.
- Elements with an SVG filter (`#leaf`) must stay static. Only rays, drips, droplets and flecks animate. Exceptions
  (Ashton, 2026-12-05), both in `src/js/wing.js`: each wing leaf is its own small `<svg>` that "breathes" via CSS
  transform/opacity only (composited, so the filter isn't re-run; never animate inside a leaf), and the gold dust
  falls slowly in its own `<svg id="hero-dust">` layer. The sun's face (`sun()` in wing.js) is two filtered discs
  that turn slowly in opposite directions plus a CSS glint sweep, all rotated as whole layers (never animate inside them). On desktop the rays are a layered sunburst from the sun's centre across the feathers' arc (faint long rays at the
  back that stop just above the frame's inner line, never through it; short bright ones in front). The rays live in
  `RAY_LAYERS` separate svgs that breathe and enter by composited scale/opacity only, faded under the sun by one CSS
  mask: never animate individual rays on the home hero or put SVG masks on those layers (both dropped frames).
  All four sides of the frame carry thin-line fretwork (`src/js/frame.js`, Ashton 2026-12-07), kept within 66px of the edge so it
  never meets the tabs or text. The frame lines fade out towards the sun from the midpoints of the top and right edges.
- Gradients/filters/symbols/icons live once in `src/defs.svg`, injected by `src/components/index.js` (import it first on every page).
- Reusable pieces are light-DOM custom elements in `src/components/` (no shadow DOM, or url(#…) refs break). Drawn ones use
  `defineDrawn()` from `base.js`; demo every component on `components.html`.
- Only add museum images that are CC0/public domain (see `docs/assets.md`), credited in a `.relic` caption.
- Horizontal/vertical lines can't use objectBoundingBox gradients: use `url(#g-metal)` (userSpaceOnUse) or solid gold.
- Lacquer red only on the seal and the blossom dot. Thin gold outlines only; no filled clip-art ornament.
- No molecule artwork (marble spheres, molecules, bilayer, lattice): Ashton removed it on 2026-12-04, overriding the spec. The TAMALE and "Structure at scale" cards have no figure.
- Content: never invent publications, credentials, results or links. Keep placeholder notes until real content exists.
- Check from 360px wide up with no horizontal scroll, and with `prefers-reduced-motion`.
- Latest direction (Ashton, 2026-12-07), overriding the left-half rule and "keep them dim near the glow" above: the cracks
  cover the whole hero as a faint background (group opacity 0.5) that breathes (`ground-breathe`). A second sun with
  its rays sits bottom left on desktop: the first sun's layers rotated 180 degrees (`.sun-two`), pointing to the middle.

