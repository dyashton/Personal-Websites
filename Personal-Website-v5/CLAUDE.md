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
- Hero kintsugi (Ashton, 2026-12-07, from a reference photo; replaces all the earlier branching-crack rules): the whole
  ground is a broken dark glaze mended with gold (`src/js/kintsugi.js`): closed plates, seams of varying width that pool
  where they meet, some dark gaps, gold specks, mottled glaze. Pinned by seed; painted once (never animate inside it).
  Suns, cracks and frame are one object (Ashton, 2026-12-07): main breaks run out from each sun, the gold is a little
  brighter beside them (about 35%, under 10% far away) over stone at 11%. The cracks are a background feature and must
  not draw the eye (Ashton), and no repeated cross-shaped junctions. and on desktop the frame's inner line is
  the rim: nothing outside it, gold pooled where a seam meets it. On load it just fades in (`.ground-wipe`; the old sweep was dropped for smoothness).
  The home intro is held (`body.loading`) until the art is built. Order (Ashton, 2026-12-07):
  sun (grows in from its corner), rays and cracks begin first; the frame draws from 1.5s over 2.8s (`frame.js`: one canvas, two pens from the
  top-left and bottom-right corners running towards the suns; never animate SVG strokes; no CSS borders on home).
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
  back that stop just above the frame's inner line, never through it; short bright ones in front). The home rays are painted on a canvas
  (`src/js/rayCanvas.js`; `drawRays` only lays them out), each extending and retracting on its own rhythm (Ashton wants
  that, smoothly): don't move them back to animated SVG or scaled layers (stutter, shimmer).
  All four sides of the frame carry thin-line fretwork (`src/js/frame.js`, Ashton 2026-12-07), kept within 66px of the edge so it
  never meets the tabs or text. The frame fades out towards both suns (gradients on the lines, no mask).
- Gradients/filters/symbols/icons live once in `src/defs.svg`, injected by `src/components/index.js` (import it first on every page).
- Reusable pieces are light-DOM custom elements in `src/components/` (no shadow DOM, or url(#…) refs break). Drawn ones use
  `defineDrawn()` from `base.js`; demo every component on `components.html`.
- Only add museum images that are CC0/public domain (see `docs/assets.md`), credited in a `.relic` caption.
- Horizontal/vertical lines can't use objectBoundingBox gradients: use `url(#g-metal)` (userSpaceOnUse) or solid gold.
- Lacquer red only on the seal and the blossom dot. Thin gold outlines only; no filled clip-art ornament.
- Page loads (Ashton, 2026-12-07: pages flickered): inner pages fade in under the tabs once built (`html.ready`, set in
  `src/site.js`), with a cross-page view transition. The tabs sit at the same spot on every page (`--tabs-top`).
- No molecule artwork (marble spheres, molecules, bilayer, lattice): Ashton removed it on 2026-12-04, overriding the spec. The TAMALE and "Structure at scale" cards have no figure.
- Content: never invent publications, credentials, results or links. Keep placeholder notes until real content exists.
- Check from 360px wide up with no horizontal scroll, and with `prefers-reduced-motion`.
- A second sun with its rays sits bottom left on desktop (the first turned 180 degrees, `.sun-two`), pointing to the middle.
- The cracks breathe by opacity only (Ashton, 2026-12-07: things looked wobbly): never scale or move layers of thin lines in a loop.
- Performance budget (Ashton saw bad stutter, 2026-12-07): the home hero once had 220 animations and 240 layers. Anything
  that moves per item (rays, dust) is painted on the one canvas (`src/js/stage.js`); never give items their own CSS
  animation or layer, and keep no masks or blend modes over anything that animates. The sun is three feather rows plus
  one turning disc (the old per-leaf layers, cells and glints are gone).

