# Homepage themes

The [gallery](https://caimingshuo.github.io/#themes) has 100 themes. All use the same research, publications, project links and contact details in `index.html`.

| Collection | Count | Examples |
| --- | ---: | --- |
| Featured | 13 | [Archify](https://caimingshuo.github.io/#theme=archify), [Scatter](https://caimingshuo.github.io/#theme=scatter), [Orrery](https://caimingshuo.github.io/#theme=orrery), [Bloom](https://caimingshuo.github.io/#theme=bloom), [Assembly](https://caimingshuo.github.io/#theme=assembly) |
| Print | 3 | Editorial, Swiss, Dark Academia |
| Play | 3 | Chalkboard, Terminal, Pixel |
| Forms | 21 | [Armillary](https://caimingshuo.github.io/#theme=form-orbits), [Gyroid](https://caimingshuo.github.io/#theme=form-gyro), [Pleats](https://caimingshuo.github.io/#theme=form-pleat) |
| Objects | 20 | [Teletext](https://caimingshuo.github.io/#theme=obj-monitor), [Vinyl](https://caimingshuo.github.io/#theme=obj-vinyl) |
| Worlds | 20 | [Alpine](https://caimingshuo.github.io/#theme=world-alpine), [Shinjuku](https://caimingshuo.github.io/#theme=world-tokyo) |
| Nature | 20 | [Morpho](https://caimingshuo.github.io/#theme=nat-morpho), [Koi](https://caimingshuo.github.io/#theme=nat-koi) |

Unpinned visits draw each Featured theme once per round in the current tab. With session storage disabled each visit is independent. The gallery link opens at the first design. The bottom-right arrows and the `[` and `]` keys step through all 100. The palette opens a searchable grid with group filters and keyboard navigation. Search by theme, number, typeface or keyword. “Copy link” shares the active style. “Remember my theme” stores the preference in this browser. An explicit link such as [Contour](https://caimingshuo.github.io/#theme=contour) takes priority. With JavaScript disabled the page uses Contour.

[Series 1](https://caimingshuo.github.io/#themes=series-1) and [Series 2](https://caimingshuo.github.io/#themes=series-2) each open a selection of 20 redesigns. When the search field contains just `series-1` or `series-2`, the step buttons and bracket keys cycle within the active series. Clear the search field to restore the full collection.

## How a theme is put together

1. The catalog in `index.html` and `assets/catalog.js` gives each theme an ID, group, display name, search terms and fonts.
2. `assets/styles/base.css` provides the common layout and theme switcher. `details.css` and `details.js` handle links and on-demand media previews.
3. The first visit loads the chosen theme. The switcher requests previews close to the visible rows after it opens. A deliberate hover prepares the next theme’s stylesheet and fonts.
4. `assets/app.js` handles theme changes with the View Transitions API, a fallback fade or an immediate switch when motion is reduced.
5. `assets/mesh.js` projects either a trefoil or a cinquefoil onto the Mesh canvas when visible. The Slice control intersects the projected tube with a plane. Wide views include two orthographic projections. Drag or use the arrow keys to rotate, choose Spin for a complete turn and press Home to reset. Reduced motion disables the opening turn and hides Spin.
6. Themes with an `art` key load `assets/themes/<id>.js` on demand. The named initializer receives a host element inside `.hero` and its catalog record. A standalone host uses `.<id>-art`. Provide a `label` if the host includes controls. Return a cleanup function to release observers, animation frames, event listeners and GPU resources.
7. Each collection shares a scoped `assets/themes/<collection>/index.css` and an on-demand `index.js`. A collection's initializer receives `.<collection>-art` and the selected record. The root attributes `data-theme`, `data-collection` and `data-layout` select the design and its layout. Changing the theme replaces the active scene even within one collection.

### Interactive artwork

- Iris shades the normals of merging drops against a folded spectrum in WebGL. Drag the lens or use arrow keys, switch between three finishes and press Home to reset. Devices without WebGL and browsers requesting reduced data load a portrait or landscape still of the same scene.
- Tides draws the sky and sea on separate canvases. The pointer bends the waves. Switching lunar phase changes both the moon and the swell. The animation pauses offscreen and respects reduced motion. The wave studies were inspired by [Vanta](https://github.com/tengbao/vanta).
- Riso prints a triptych with a draggable ink roller. The paper curves around the cylinder between colour passes. The plates and their three palettes are drawn in the browser.

- Archify computes luminance, Sobel edges, a halftone pattern and a colour print from a local illustration. Select or enlarge each layer to inspect the transformation. The five-stage example is an interactive illustration independent of the published research.
- Scatter samples 36,000 points across a triangle mesh. A pointer brush displaces them in depth. The [Three.js dynamic points example](https://github.com/mrdoob/three.js/blob/dev/examples/webgl_points_dynamic.html) informed the particle interaction. The Stanford Bunny data comes from the [Stanford University Computer Graphics Laboratory](https://graphics.stanford.edu/data/3Dscanrep/#bunny) via [mikolalysenko/bunny](https://github.com/mikolalysenko/bunny). The local mesh has been centred and quantized. The [Stanford repository terms](https://graphics.stanford.edu/data/3Dscanrep/) cover free redistribution with attribution and require permission for commercial use.
- Orrery draws the sky, the planet and occluded rings on canvas. Its visual references include [Cosmos](https://github.com/Eluvade/cosmos) and [Solar System](https://github.com/alexnixon1228-dev/solar-system).
- Assembly opens the camera body and separates the optics. [Exploded Lens](https://github.com/wonjyou/exploded-lens) inspired the exploded view. Objects loads the shared WebGL 2 renderer and one family of mechanical models as needed. The keyboard, mixer, reading lamp, lantern, house, cassette, record sleeves, racetrack, television wall and coffee bar load individual scene modules. The mixer visualizes waveforms silently.
- Bloom uses a golden-angle spiral of petal surfaces. [Digital Peony](https://github.com/LewisOrton/digital-peony) inspired its interaction. The Nature specimens have individual gestures such as opening wings and unfolding leaves.
- Five Forms workshops project the pinwheels, loom, walkway, ceramics and gold particles into a 2D canvas. Other forms use the local WebGL mesh renderer with a draggable view and playback controls. Worlds projects each scene in camera space and draws it on a canvas. Drag or use the arrow keys to look around. Tap or press Enter to trigger each scene’s action, such as an eclipse or an eruption. Home resets both the camera and action.
- Linear reconstructs a face from 115 contour lines. Contour draws five mountain ranges in perspective and offers a moonlit version of the entire page.
- Newsprint uses a local orthographic globe. Its engraved dots use land boundaries from [Natural Earth, 1:110m](https://github.com/nvkelso/natural-earth-vector/blob/master/geojson/ne_110m_land.geojson) in the public domain. Scroll World combines a steerable highway with the existing scroll navigation.
- Editorial derives the covers and links from the actual publication and project entries. Swiss projects a 19 × 11 relief with three patterns. Dark Academia adds a brass armillary sphere with movable rings.
- Pixel has a small flight through a layered city skyline. Collect the five stars to launch fireworks.
- Terminal renders a knot, a planet and a shell in a 42 × 22 character grid. Chalkboard evaluates small sketches in the browser. Drawings stay on the device.

The artwork uses browser APIs and local assets. When a GPU context is unavailable, the six multi-view form studies have separate portrait and landscape stills. Nature composites live environments with local specimen renders when the GPU is unavailable. Crane projects its folds into a 2D canvas.

For pointer parallax, use `var(--motion-x, 0)` and `var(--motion-y, 0)` on decorative layers. Both range from -1 to 1 across the viewport. Use CSS transitions to smooth the motion and respect reduced motion. Enable new themes in `syncParallax` in `assets/app.js`.

### References for the interactive layouts

The implementations run locally. These GitHub projects informed the visual design and interaction choices. The homepage does not import code from their servers.

| Theme | Interaction | Reference |
| --- | --- | --- |
| [Mesh](https://caimingshuo.github.io/#theme=mesh) | Slice a torus knot on a live drafting table | [stewdio/cornell-torus](https://github.com/stewdio/cornell-torus) |
| [Helix](https://caimingshuo.github.io/#theme=form-helix) | Unzip a luminous helix in a field of particles | [albertoyanez96/threejs-dna-scroll-animation](https://github.com/albertoyanez96/threejs-dna-scroll-animation) |
| [Fourth Axis](https://caimingshuo.github.io/#theme=form-frame) | Compare three views of a rotating tesseract | [RorriMaesu/FourD](https://github.com/RorriMaesu/FourD) |
| [Gyroid](https://caimingshuo.github.io/#theme=form-gyro) | Separate a crystalline gyroid into gilded slices | [mrdoob/three.js](https://github.com/mrdoob/three.js/blob/dev/examples/webgl_clipping_stencil.html) |
| [Menger](https://caimingshuo.github.io/#theme=form-sponge) | Travel through a corridor of nested Menger cubes | [jacksoncougar/menger-sponge-demo](https://github.com/jacksoncougar/menger-sponge-demo) |
| [Louvre](https://caimingshuo.github.io/#theme=form-fin) | Study a twisting skyline in plan and elevation | [kurema/CellTower](https://github.com/kurema/CellTower) |
| [Kaleido](https://caimingshuo.github.io/#theme=form-kite) | Fold and scatter two wings of coloured paper | [amandaghassaei/OrigamiSimulator](https://github.com/amandaghassaei/OrigamiSimulator) |
| [Keycaps](https://caimingshuo.github.io/#theme=obj-keys) | Type on the 3D keyboard and lift its keycaps | [risterz/keythock](https://github.com/risterz/keythock) |
| [Modular](https://caimingshuo.github.io/#theme=obj-synth) | Shape a luminous waveform with two dials and ten faders | [Pranaya-sht/Spec3D](https://github.com/Pranaya-sht/Spec3D) |
| [Lantern](https://caimingshuo.github.io/#theme=obj-lantern) | Release sky lanterns and guide the breeze over a moonlit river | [Arnab27622/Lantern-And-Koi-Fish](https://github.com/Arnab27622/Lantern-And-Koi-Fish) |
| [Habitat](https://caimingshuo.github.io/#theme=obj-habitat) | Pull apart a three-storey house and inspect each floor | [kakao74/3D-blueprint3d-modern](https://github.com/kakao74/3D-blueprint3d-modern) |
| [Task Light](https://caimingshuo.github.io/#theme=obj-lamp) | Aim and dim a reading lamp over a walnut writing desk | [Kumar44developer/Illumination-project](https://github.com/Kumar44developer/Illumination-project) |
| [Hyperlane](https://caimingshuo.github.io/#theme=world-orbit) | Steer a twisting tunnel and warp through the light trails | [Mamboleoo/InfiniteTubes](https://github.com/Mamboleoo/InfiniteTubes) |
| [Pelagic](https://caimingshuo.github.io/#theme=world-abyss) | Dive from a swimming whale to a luminous jellyfish garden | [holtsetio/aurelia](https://github.com/holtsetio/aurelia) |
| [Relay](https://caimingshuo.github.io/#theme=world-tundra) | Point three radio dishes towards a constellation | [ofrohn/d3-celestial](https://github.com/ofrohn/d3-celestial) |
| [Morpho](https://caimingshuo.github.io/#theme=nat-morpho) | Gather a flock of blue morphos in a moonlit garden | [thebuggeddev/butterflies](https://github.com/thebuggeddev/butterflies) |
| [Medusa](https://caimingshuo.github.io/#theme=nat-jelly) | Send a wave of coloured light through drifting jellyfish | [arodic/jellyfish](https://github.com/arodic/jellyfish) |
| [Crane](https://caimingshuo.github.io/#theme=nat-crane) | Scrub through four stages of a paper crane | [amandaghassaei/OrigamiSimulator](https://github.com/amandaghassaei/OrigamiSimulator) |
| [Manta](https://caimingshuo.github.io/#theme=nat-reef) | Guide two manta rays through a coral lagoon | [MalikAhed/water-studio](https://github.com/MalikAhed/water-studio) |
| [Bonsai](https://caimingshuo.github.io/#theme=nat-bonsai) | Turn a bonsai through four seasons on a painted lake | [azidancorp/VoxelTreeMorph](https://github.com/azidancorp/VoxelTreeMorph) |
| [Iris](https://caimingshuo.github.io/#theme=iris) | Merge liquid glass lenses and switch the optical finish | [bkmashiro/liquid-glass-playground](https://github.com/bkmashiro/liquid-glass-playground) |
| [Riso](https://caimingshuo.github.io/#theme=riso) | Roll a second ink across three hand-drawn prints | [javocsoft/grabfold](https://github.com/javocsoft/grabfold) |
| [Pinwheel](https://caimingshuo.github.io/#theme=form-pinwheel) | Send a gust across a hill of pinwheels | [AtaGowani/wind-turbine-simulation](https://github.com/AtaGowani/wind-turbine-simulation) |
| [Loom](https://caimingshuo.github.io/#theme=form-loom) | Pick a yarn and pass a shuttle through a loom | [wixette/jacquard-loom-simulator](https://github.com/wixette/jacquard-loom-simulator) |
| [Möbius](https://caimingshuo.github.io/#theme=form-mobius) | Walk both laps of a continuous Möbius ribbon | [SaolGhra/Mobius-Strip](https://github.com/SaolGhra/Mobius-Strip) |
| [Porcelain](https://caimingshuo.github.io/#theme=form-porcelain) | Shape a porcelain vessel and change its painted glaze | [victimofleisure/PotterDraw](https://github.com/victimofleisure/PotterDraw) |
| [Sunburst](https://caimingshuo.github.io/#theme=form-halo) | Merge two orbiting clouds of golden beads | [lemmingapex/n-body-gravity](https://github.com/lemmingapex/n-body-gravity) |
| [Tape Deck](https://caimingshuo.github.io/#theme=obj-tape) | Wind a cassette between two reels with analogue meters | [iverene/the-cassette-player](https://github.com/iverene/the-cassette-player) |
| [Vinyl](https://caimingshuo.github.io/#theme=obj-vinyl) | Browse five original sleeves and slide out a vinyl record | [mintdotgg/bookshelf](https://github.com/mintdotgg/bookshelf) |
| [Grand Prix](https://caimingshuo.github.io/#theme=obj-circuit) | Steer a race car along the waterfront and brake into bends | [AgentiLoop/F1](https://github.com/AgentiLoop/F1) |
| [Teletext](https://caimingshuo.github.io/#theme=obj-monitor) | Tune a wall of CRTs to five original pixel channels | [SawyerHood/html-in-canvas-room](https://github.com/SawyerHood/html-in-canvas-room) |
| [Espresso](https://caimingshuo.github.io/#theme=obj-espresso) | Choose a latte pattern or draw your own in the foam | [p-sun/typescript-fluid-simulator](https://github.com/p-sun/typescript-fluid-simulator) |
| [Atelier](https://caimingshuo.github.io/#theme=world-atelier) | Release a marble onto a three-tier switchback track | [dvdjrnx/marble-race](https://github.com/dvdjrnx/marble-race) |
| [Balloon Day](https://caimingshuo.github.io/#theme=world-parade) | Fire the burner to rise above a patchwork valley | [joaquimorg/lowpoly-fly](https://github.com/joaquimorg/lowpoly-fly) |
| [Lagoon](https://caimingshuo.github.io/#theme=world-delta) | Plot a course between three island moorings | [markldn/sail-simulator](https://github.com/markldn/sail-simulator) |
| [Fern](https://caimingshuo.github.io/#theme=nat-fern) | Turn the pages of a fern album and inspect its prints | [JunyaUkyou/3D-book](https://github.com/JunyaUkyou/3D-book) |
| [Hummingbird](https://caimingshuo.github.io/#theme=nat-hummer) | Guide a hummingbird to three tropical flowers | [RajKandane/fleur-3d](https://github.com/RajKandane/fleur-3d) |
| [Plume](https://caimingshuo.github.io/#theme=nat-feather) | Open a peacock’s iridescent train in a gilded theatre | [merrypranxter/structural_color](https://github.com/merrypranxter/structural_color) |
| [Agave](https://caimingshuo.github.io/#theme=nat-agave) | Plant a miniature glasshouse one agave at a time | [ramnosan/little-worlds](https://github.com/ramnosan/little-worlds) |
| [Radiolaria](https://caimingshuo.github.io/#theme=nat-urchin) | Pan across a rotating golden lattice under three objectives | [iamtechartist/human-cell-visualizer](https://github.com/iamtechartist/human-cell-visualizer) |

## Structure of the content

```
body
├─ a.skip-link
├─ svg.sprite                      icon symbols: #i-mail #i-github #i-scholar #i-rss #i-chat
│                                  #i-terminal #i-award #i-folder #i-grid #i-globe #i-play
│                                  #i-code #i-file #i-palette #i-shuffle #i-check
├─ div.backdrop                    hidden; switch it on for full-screen decoration
│  └─ i.shape.shape-1 … i.shape.shape-3
└─ div.page#main
   ├─ header.hero
   │  ├─ div.hero-text
   │  │  ├─ h1.name                "Mingshuo" + span.surname + span.name-cn
   │  │  ├─ p.role                 span.study-year + " Master's Student @ Nanjing University"
   │  │  ├─ div.bio                two p (strong, a, span.mark)
   │  │  ├─ figure.work-sample      interactive trefoil in Mesh
   │  │  └─ ul.contact             li > a.contact-link > svg.icon + span
   │  └─ div.<id>-art              optional, mounted on demand
   ├─ nav.section-nav              hidden; four links to #news #honors #publications #projects
   ├─ main.content
   │  ├─ div.col.col-side
   │  │  ├─ section.block[data-block="news"]#news
   │  │  │    h2.block-title + ol.news-list > li.news-item > time.news-date + span.news-text
   │  │  └─ section.block[data-block="honors"]
   │  │       h2.block-title + ul.honor-list > li
   │  └─ div.col.col-main
   │     ├─ section.block[data-block="publications"]
   │     └─ section.block[data-block="projects"]       both: h2.block-title + ol.entry-list
   └─ footer.site-footer            p
└─ div.theme-switcher              built by assets/app.js
```

An entry in `ol.entry-list` is `li.entry` containing `p.entry-badge` (add
`is-highlight` for the special one), `h3.entry-title`, an optional
`p.entry-authors`, an optional `p.entry-desc` and `ul.entry-links` whose items are
`a.link` or `span.link.is-disabled`. A `h2.block-title` holds an
`svg.icon.block-icon` and a `span` with the text.

`.page` is a one-column grid (intro, content, footer) and `.content` a grid whose
four sections are direct items, because `.col` is `display: contents`. Place them
with `grid-column`, `grid-row` and `order`, or turn `.col` into a flex column to
get two independently stacked columns. Most themes go further and make
`.hero-text`, `.content` and `.col` transparent as well (`display: contents`), so
that the name, the bio, the sections and so on become items of one grid on
`.page`. Note that a `display: contents` box has no margin of its own.

## Rules for a theme file

1. Tokens go in `[data-theme="<id>"] { … }`. Every other selector starts with
   `html[data-theme="<id>"] `. Never style `html`, `body` or a bare class.
2. Define the tokens: `--bg --fg --muted --accent --accent-2 --surface --border
   --radius --font-body --font-display --font-mono --page-width`, plus
   `color-scheme`. The switcher reads them and exposes `--switcher-*` overrides.
3. Use only fonts from the menu below and add their keys to the catalog line, so
   they are loaded before the theme appears. No `@import`, no external URLs.
4. Keep every piece of content visible and readable. Do not hide a section or
   shorten text to make room; lay the theme out for the content as it is.
5. Work from 360 px to 1920 px wide without horizontal overflow or overlap.
6. Never list `visibility`, `display` or layout properties (width, height, top,
   left, margin, padding) in a `transition`: a delayed `visibility` transition
   keeps a hidden element painted. Nothing animates into place when a theme
   first appears (transitions are held off until its stylesheet has settled),
   but a rule that animates on its own, such as a blinking cursor, should stop
   under `prefers-reduced-motion: reduce`.
7. Never set `transform` on an element that tilts (see "Depth"): the page script
   writes the transform there. Use the `translate` and `scale` properties for a
   hover lift; they compose with the tilt.
8. Under `prefers-reduced-motion: reduce`, stop your animations.
9. Leave `.theme-switcher` alone except for its `--switcher-*` tokens.
10. Reading text needs a contrast of at least 4.5:1 and labels are at least 12 px.
11. Work on narrow screens with the same care: a grid track of the wide layout
    must not survive in the one-column layout (say which column every block
    takes, with selectors at least as specific as the wide ones).
12. Each theme must be recognisable at one glance and clearly different from the
    others: give it a layout, a palette and interface elements of its own.

## Fonts

All fonts are self-hosted in `assets/fonts/` and declared in
`assets/fonts.css`. A weight range belongs to a variable font: one file, any
weight. A variable file carries every axis Google Fonts serves for that family
(for Bricolage Grotesque also `opsz` and `wdth`); weights need no
`font-variation-settings`. The key of a font in
`window.HOMEPAGE_FONT_FILES` is its family, plus the weight when the file covers
that weight only, plus ` i` for an italic file.

| Family | Weights |
| --- | --- |
| Abril Fatface | 400 |
| Archivo | 100–900 |
| Archivo Black | 400 |
| Bebas Neue | 400 |
| Bricolage Grotesque | 200–800 |
| Caveat | 400–700 |
| CMU Sans (Computer Modern) | 400, 700 |
| CMU Serif (Computer Modern) | 400, 700, italic 400 |
| CMU Typewriter | 400 |
| Cormorant Garamond | 300–700, italic 300–700 |
| DM Sans | 100–1000 |
| DM Serif Display | 400, italic 400 |
| EB Garamond | 400–800, italic 400–800 |
| Fraunces | 100–900, italic 100–900 |
| Geist | 100–900 |
| Geist Mono | 100–900 |
| Gloock | 400 |
| Hanken Grotesk | 100–900, italic 100–900 |
| IBM Plex Mono | 400, 600 |
| IBM Plex Sans | 400, 500, 600, italic 400 |
| Instrument Sans | 400–700, italic 400–700 |
| Instrument Serif | 400, italic 400 |
| Inter | 100–900 |
| JetBrains Mono | 100–800 |
| Lato | 400, 700 |
| Lora | 400–700, italic 400–700 |
| Manrope | 200–800 |
| Newsreader | 400–700, italic 400–700 |
| Onest | 100–900 |
| Open Sans | 300–800 |
| Orbitron | 400–900 |
| Outfit | 100–900 |
| Pixelify Sans | 400–700 |
| Press Start 2P | 400 |
| PT Sans | 400, 700 |
| Public Sans | 100–900 |
| Rajdhani | 500, 700 |
| Roboto | 100–900 |
| Sora | 100–800 |
| Source Serif 4 | 200–900, italic 200–900 |
| Space Grotesk | 300–700 |
| Space Mono | 400, 700, italic 400 |
| Spectral | 400, 500, 600, 700, italic 400 |
| Syne | 400–800 |
| Unbounded | 200–900 |
| VT323 | 400 |
| Zilla Slab | 500, 600, 700, italic 400 |

The signature 蔡明硕 uses small WOFF2 subsets, each limited to U+660E, U+7855 and U+8521. The page preloads one per theme. Other Chinese text uses the system fallback stack. Family names in CSS distinguish the subsets from the full fonts. The original licenses are in [assets/fonts/licenses](../fonts/licenses/).

| Catalog key | Original face |
| --- | --- |
| Name Brush | [Ma Shan Zheng](https://github.com/google/fonts/tree/main/ofl/mashanzheng) |
| Name Serif 600 | [Noto Serif SC](https://github.com/google/fonts/tree/main/ofl/notoserifsc) |
| Name Sans 500 | [Noto Sans SC](https://github.com/google/fonts/tree/main/ofl/notosanssc) |
| Name Square | [ZCOOL QingKe HuangYou](https://github.com/google/fonts/tree/main/ofl/zcoolqingkehuangyou) |
| Name Pixel | [Fusion Pixel 12px, Simplified Chinese](https://github.com/TakWolf/fusion-pixel-font/releases/tag/2026.11.10) |

## Depth: the 3D tilt

Some themes let cards turn towards the pointer. A theme opts in from its token
block:

```css
[data-theme="example"] { --tilt: '.hero, .entry'; --tilt-strength: 3.2; --tilt-perspective: 900px; }
```

`--tilt` is a quoted selector list; `--tilt-strength` is the largest rotation in
degrees (default 6) and may be set per element, e.g. a calmer value on a big
intro than on a small card; `--tilt-perspective` defaults to 1000px.

While the pointer is over one of those elements, `assets/app.js` eases the
rotation itself and writes the transform inline (so the theme's own
`transition` can never turn the smooth return into a jump), adds the class
`is-tilting` for the time of the hover, and updates four custom properties on
the element for the theme to use:

| Property | Meaning |
| --- | --- |
| `--rx`, `--ry` | current rotation around the x and y axis, in degrees |
| `--px`, `--py` | pointer position, in percent of the element's width and height |

The usual companion is a glare or a spotlight behind the text:

```css
html[data-theme="example"] .block::after {
    content: ""; position: absolute; inset: 0; z-index: -1; border-radius: inherit;
    background: radial-gradient(520px circle at var(--px, 50%) var(--py, 30%), rgba(255, 255, 255, 0.9), transparent 64%);
    opacity: 0; pointer-events: none; transition: opacity 0.6s ease;
}
html[data-theme="example"] .block.is-tilting::after { opacity: 1; }
```

`z-index: -1` puts the light above the card's background and below its text
(the tilting element is its own stacking context). Keep such layers inside the
element (`inset: 0`), or within the margin beside the page: anything that hangs
out of the viewport widens the page on a phone.

The tilt is off on touch screens and under reduced motion, so nothing may
depend on it: the page must be complete without it. A tilt element that is
scrolled stops tilting. Large angles on large panels blur text while they turn;
2–3 degrees is plenty there, 4–6 on a small card.

Add depth only where the theme gains from it (glass, a dark page, tiles, a
timeline, a slide deck, a HUD) and leave print-like themes flat.

## Features a theme switches on

Besides the tilt, a theme opts into these from its token block. All of them are
off under reduced motion where that means movement, and nothing may depend on
them: the page must be complete without them.

| Token | What it does |
| --- | --- |
| `--reveal: '.block, .entry'` | Elements of the list that start below the viewport get the class `will-reveal` at once and `is-seen` the first time they scroll into view (and keep it). Hide only what waits: `html.js[data-theme="<id>"] .block.will-reveal:not(.is-seen) { opacity: 0; translate: 0 24px; }`, with the `transition` on the element itself. Elements in view never get `will-reveal`, so switching themes mid-page hides nothing. |
| `--deck: '.hero, .block, .site-footer'` | Those elements become the slides of a deck: Arrow keys, Page Up and Down, Space (Shift+Space goes back), Home and End scroll from one to the next. Combine with `scroll-snap-type` on `html`. |
| `--scroll-track: on` | Keeps `--scroll` (0 to 1: how far down the page the viewport is) and `--scrolled` (px from the top) on `<html>`, once per frame, for `calc()`: `translateZ(calc(var(--scrolled, 0px) * 1.6))`. |
| `.section-nav` | `index.html` holds four links to the sections (`#news`, `#honors`, `#publications`, `#projects`), hidden until a theme styles them into a rail, a row of tabs or a table of contents. The link of the section in view carries `aria-current="true"` while the nav is displayed. |
| `--os-date`, `--os-weekday` | The current date (`December 3, 2026`) and weekday (`Thursday`) as quoted text for `content`. |

A theme that pins scenes with `position: sticky` and uses both the scroll position and deck keys is `scrollworld.css`.

## The entrance

When the page is first shown, `base.css` plays one entrance: `.page` fades in,
then `.hero` and each `.block` rise a few pixels, staggered by a quarter second
at most. `index.html` holds the class `theme-enter` for the first 2.4 seconds
only, so the entrance never replays on a theme switch, and it is skipped under
reduced motion. A theme may hang its own entrance on `html.js.theme-enter` as
well, within that time. If a theme keeps fixed or sticky elements inside
`.hero` or `.block`, or needs those containers free of an animation, opt out:

```css
html.js.theme-enter[data-theme="pixel"] .hero,
html.js.theme-enter[data-theme="pixel"] .block { animation: none; }
```

## Adding a theme

1. Create `assets/themes/<id>.css` following the rules above.
2. Add its record to `window.HOMEPAGE_THEMES` in `index.html`. Reserve Featured for themes suited to a first visit.
3. Include any new fonts and their licenses in `assets/fonts/`, declare the family in `assets/fonts.css` and add its key to `window.HOMEPAGE_FONT_FILES`.
4. Capture `index.html#theme=<id>` at 1280 × 960 with the switcher hidden and reduced motion enabled. Save a 368 × 276 WebP in `images/themes/<id>.webp`.
5. Check the opening theme, switching, contact links and all eight project and publication titles at mobile and desktop widths.
