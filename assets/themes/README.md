# Homepage themes

The [gallery](https://caimingshuo.github.io/#themes) has 100 themes. All use the same research, publications, project links and contact details in `index.html`.

| Collection | Count | Examples |
| --- | ---: | --- |
| Featured | 13 | [Archify](https://caimingshuo.github.io/#theme=archify), [Scatter](https://caimingshuo.github.io/#theme=scatter), [Orrery](https://caimingshuo.github.io/#theme=orrery), [Bloom](https://caimingshuo.github.io/#theme=bloom), [Assembly](https://caimingshuo.github.io/#theme=assembly) |
| Print | 3 | Editorial, Swiss, Dark Academia |
| Play | 3 | Chalkboard, Terminal, Pixel |
| Forms | 21 | [Armillary](https://caimingshuo.github.io/#theme=form-orbits), [Facets](https://caimingshuo.github.io/#theme=form-gyro), [Pleats](https://caimingshuo.github.io/#theme=form-pleat) |
| Objects | 20 | [Teletext](https://caimingshuo.github.io/#theme=obj-monitor), [Vinyl](https://caimingshuo.github.io/#theme=obj-vinyl) |
| Worlds | 20 | [Alpine](https://caimingshuo.github.io/#theme=world-alpine), [Shinjuku](https://caimingshuo.github.io/#theme=world-tokyo) |
| Nature | 20 | [Morpho](https://caimingshuo.github.io/#theme=nat-morpho), [Koi](https://caimingshuo.github.io/#theme=nat-koi) |

Open the [interaction guide](https://caimingshuo.github.io/#themes=guide) for larger previews and a gesture or control to try in every scene. Up to 510px wide the guide shows a portrait preview of the mobile layout. Use the view button next to “Surprise me” to return to the compact grid.

Unpinned homepage visits and unfiltered “Surprise me” picks share one shuffled round of all 100 themes per tab. Each theme appears once per round, and a new round avoids repeating the previous draw. With session storage disabled, the round lasts until the page reloads. A filter with multiple matches limits “Surprise me” to those matches without using up the full round. The gallery link opens at the first design. The bottom-right arrows and the `[` and `]` keys step through all 100. The palette opens a searchable grid with group filters and keyboard navigation. Search by theme, number, typeface or keyword. “Copy link” shares the active style. “Remember my theme” stores the preference in this browser. An explicit link such as [Contour](https://caimingshuo.github.io/#theme=contour) takes priority. With JavaScript disabled the page uses Contour.

[Series 1](https://caimingshuo.github.io/#themes=series-1) and [Series 2](https://caimingshuo.github.io/#themes=series-2) preserve the two earlier selections of 20 themes each. When the search field contains just `series-1` or `series-2`, the step buttons and bracket keys cycle within the active series. Clear the search field to restore the full collection.

## How a theme is put together

1. The catalog in `index.html` and `assets/catalog.js` gives each theme an ID, group, display name, search terms and fonts.
2. `assets/styles/base.css` provides the common layout and theme switcher. `details.css` and `details.js` handle links and on-demand media previews.
3. The first visit loads the chosen theme. The switcher requests previews close to the visible rows after it opens. A deliberate hover prepares the next theme’s stylesheet and fonts.
4. `assets/app.js` handles theme changes with the View Transitions API, a fallback fade or an immediate switch when motion is reduced.
5. `assets/mesh.js` projects either a trefoil or a cinquefoil onto the Mesh canvas when visible. The Slice control intersects the projected tube with a plane. Wide views include two orthographic projections. Drag or use the arrow keys to rotate, choose Spin for a complete turn and press Home to reset. Reduced motion disables the opening turn and hides Spin.
6. Themes with an `art` key load `assets/themes/<id>.js` on demand. The named initializer receives a host element inside `.hero` and its catalog record. A standalone host uses `.<id>-art`. Provide a `label` if the host includes controls. Return a cleanup function to release observers, animation frames, event listeners and GPU resources.
7. Each collection shares a scoped `assets/themes/<collection>/index.css` and an on-demand `index.js`. A collection's initializer receives `.<collection>-art` and the selected record. The root attributes `data-theme`, `data-collection` and `data-layout` select the design and its layout. Changing the theme replaces the active scene even within one collection.

8. For a collection entry, `assets/catalog.js` maps the theme ID to a pair of files in `assets/themes/folio/`. The first 19 designs use the standalone loader. Module 04 adds Pinwheel, then modules 05 through 20 each handle five related designs. The opening page preloads only the active module and stylesheet. Subsequent visits reuse the imported module.
9. Scope styles to the chosen `data-theme` and `data-folio`. Export `mount(host, spec, start)` to draw a scene from scratch or call `start(settings)` once to use the collection renderer with a custom model, camera or interaction. Return a cleanup function for any extra listeners, observers or animation frames. The app separately releases the collection renderer when switching, including switches within one module. A failed module import falls back to the collection initializer.

### Artwork and local data

- Scatter samples the Stanford Bunny mesh. The data comes from the [Stanford University Computer Graphics Laboratory](https://graphics.stanford.edu/data/3Dscanrep/#bunny) via [mikolalysenko/bunny](https://github.com/mikolalysenko/bunny). The local mesh has been centred and quantized. The [Stanford repository terms](https://graphics.stanford.edu/data/3Dscanrep/) cover free redistribution with attribution and require permission for commercial use.
- Newsprint projects a globe from the public domain [Natural Earth land boundaries](https://github.com/nvkelso/natural-earth-vector/blob/master/geojson/ne_110m_land.geojson). The routes illustrate the globe controls.
- Archify illustrates image processing stages on a local illustration. Its five prints are independent of the published research. Editorial uses the actual titles and links from the eight publications and projects. Chalkboard evaluates sketches on the device.
- Iris, several Forms, the Objects and many Nature pieces use WebGL. They can fall back to local stills or composite specimen renders with drawn environments. Some controls require a live renderer. Other designs project geometry in JavaScript and draw directly on canvas. The musical instruments are silent.
- For pointer parallax, use `var(--motion-x, 0)` and `var(--motion-y, 0)` on decorative layers. Both range from -1 to 1 across the viewport. Enable themes in `syncParallax` in `assets/app.js`. Respect reduced motion, stop idle work offscreen and allow the page to scroll on touch screens.

### References for the interactive layouts

These projects informed the visuals, camera movement and controls. The scenes run locally without fetching scripts or artwork from GitHub. Each theme name links to a live example. The [previous design notes](https://github.com/caimingshuo/caimingshuo.github.io/blob/acf8cabd800a6f2262711061a8fcedcaf0e8e738/assets/themes/README.md#interactive-artwork) include additional sources for the underlying models.

| No. | Theme | Try this | GitHub reference |
| ---: | --- | --- | --- |
| 01 | [Scatter](https://caimingshuo.github.io/#theme=scatter) | Weave 36,000 points into a trefoil or scatter them by hand | [potree/potree](https://github.com/potree/potree) |
| 02 | [Orrery](https://caimingshuo.github.io/#theme=orrery) | Move the sun across a ringed planet and watch the shadows shift | [cosmonium/cosmonium](https://github.com/cosmonium/cosmonium) |
| 03 | [Bloom](https://caimingshuo.github.io/#theme=bloom) | Unfold a coral peony or twist its petals into a violet bloom | [jasonwebb/morphogenesis-resources](https://github.com/jasonwebb/morphogenesis-resources) |
| 04 | [Assembly](https://caimingshuo.github.io/#theme=assembly) | Eject an instant print and unscrew the camera lens in stages | [mrdoob/three.js](https://github.com/mrdoob/three.js) |
| 05 | [Iris](https://caimingshuo.github.io/#theme=iris) | Pull a glass pearl through a ring of liquid lenses | [evanw/webgl-water](https://github.com/evanw/webgl-water) |
| 06 | [Tides](https://caimingshuo.github.io/#theme=tides) | Drag the moon across a rippling sea and change the tide | [evanw/webgl-water](https://github.com/evanw/webgl-water) |
| 07 | [Riso](https://caimingshuo.github.io/#theme=riso) | Fold a triptych and roll a second ink across the prints | [amandaghassaei/OrigamiSimulator](https://github.com/amandaghassaei/OrigamiSimulator) |
| 08 | [Mesh](https://caimingshuo.github.io/#theme=mesh) | Braid a knot in three metals and slice through the strands | [mrdoob/three.js](https://github.com/mrdoob/three.js/blob/dev/examples/webgl_geometry_extrude_splines.html) |
| 09 | [Linear](https://caimingshuo.github.io/#theme=linear) | Turn three views of a portrait and wind its contours into rings | [mrdoob/three.js](https://github.com/mrdoob/three.js/blob/dev/examples/webgl_multiple_views.html) |
| 10 | [Archify](https://caimingshuo.github.io/#theme=archify) | Turn a five-print gallery and compare each process with the original | [mrdoob/three.js](https://github.com/mrdoob/three.js/blob/dev/examples/css3d_periodictable.html) |
| 11 | [Contour](https://caimingshuo.github.io/#theme=contour) | Ride the cable cars through ink mountains and switch to moonlight | [mrdoob/three.js](https://github.com/mrdoob/three.js/blob/dev/examples/webgl_geometry_terrain.html) |
| 12 | [Newsprint](https://caimingshuo.github.io/#theme=hallmark) | Trace four air routes from Nanjing on an engraved globe | [vasturiano/three-globe](https://github.com/vasturiano/three-globe) |
| 13 | [Scroll World](https://caimingshuo.github.io/#theme=scrollworld) | Steer through a neon sunset and collect five blue diamonds | [jakesgordon/javascript-racer](https://github.com/jakesgordon/javascript-racer) |
| 14 | [Editorial](https://caimingshuo.github.io/#theme=editorial) | Fan through eight illustrated volumes and open the featured work | [Nodlik/StPageFlip](https://github.com/Nodlik/StPageFlip) |
| 15 | [Swiss](https://caimingshuo.github.io/#theme=swiss) | Turn a wave of type blocks or draw a custom relief tile by tile | [mrdoob/three.js](https://github.com/mrdoob/three.js/blob/dev/examples/webgl_interactive_voxelpainter.html) |
| 16 | [Dark Academia](https://caimingshuo.github.io/#theme=promax) | Wind the orrery or unfold it into a star chart | [mrdoob/three.js](https://github.com/mrdoob/three.js) |
| 17 | [Chalkboard](https://caimingshuo.github.io/#theme=chalkboard) | Draw a shape and rotate its extruded outline | [mrdoob/three.js](https://github.com/mrdoob/three.js) |
| 18 | [Terminal](https://caimingshuo.github.io/#theme=terminal) | Rotate ASCII models and inspect depth or slices | [xtermjs/xterm.js](https://github.com/xtermjs/xterm.js) |
| 19 | [Pixel](https://caimingshuo.github.io/#theme=pixel) | Collect five stars and warp into a neon tunnel | [mrdoob/three.js](https://github.com/mrdoob/three.js) |
| 20 | [Pinwheel](https://caimingshuo.github.io/#theme=form-pinwheel) | Change the blade count and spin folded paper wheels | [mrdoob/three.js](https://github.com/mrdoob/three.js) |
| 21 | [Armillary](https://caimingshuo.github.io/#theme=form-orbits) | Rotate a brass armillary sphere and set five satellites in motion | [d3/d3-geo](https://github.com/d3/d3-geo) |
| 22 | [Pleats](https://caimingshuo.github.io/#theme=form-pleat) | Unfold three gilded fans and choose a paper color | [rabbit-ear/rabbit-ear](https://github.com/rabbit-ear/rabbit-ear) |
| 23 | [Helix](https://caimingshuo.github.io/#theme=form-helix) | Split the double helix and switch between rungs, wires and fins | [mrdoob/three.js](https://github.com/mrdoob/three.js) |
| 24 | [Loom](https://caimingshuo.github.io/#theme=form-loom) | Roll a wave through a woven textile and change its dyes | [thi-ng/umbrella](https://github.com/thi-ng/umbrella) |
| 25 | [Quicksilver](https://caimingshuo.github.io/#theme=form-mirror) | Refract a chrome knot through four, six or eight mirrors | [pmndrs/drei](https://github.com/pmndrs/drei) |
| 26 | [Cadence](https://caimingshuo.github.io/#theme=form-cadence) | Sweep a neon mountain range and switch between three wave patterns | [mrdoob/three.js](https://github.com/mrdoob/three.js/blob/dev/examples/webgl_points_waves.html) |
| 27 | [Fourth Axis](https://caimingshuo.github.io/#theme=form-frame) | Turn a tesseract through three planes and watch its projection change | [mrdoob/three.js](https://github.com/mrdoob/three.js) |
| 28 | [Möbius](https://caimingshuo.github.io/#theme=form-mobius) | Race two beads around a ribbon with one, three or five half twists | [mrdoob/three.js](https://github.com/mrdoob/three.js) |
| 29 | [Porcelain](https://caimingshuo.github.io/#theme=form-porcelain) | Rotate three painted vessels and bring a favorite glaze to the center | [mrdoob/three.js](https://github.com/mrdoob/three.js/blob/dev/examples/webgl_geometry_shapes.html) |
| 30 | [Pendulum](https://caimingshuo.github.io/#theme=form-pulse) | Draw rosettes in sand with a pendulum and change its frequency ratio | [processing/p5.js](https://github.com/processing/p5.js) |
| 31 | [Dispersion](https://caimingshuo.github.io/#theme=form-prism) | Aim a beam through a glass prism and switch between three light sources | [ricktu288/ray-optics](https://github.com/ricktu288/ray-optics) |
| 32 | [Facets](https://caimingshuo.github.io/#theme=form-gyro) | Turn three gemstones and change the cut of the central emerald | [pmndrs/drei](https://github.com/pmndrs/drei) |
| 33 | [Air Mail](https://caimingshuo.github.io/#theme=form-glider) | Bank a folded plane over the coast, snowy peaks or sunset hills | [nagyf/aviator](https://github.com/nagyf/aviator) |
| 34 | [Advection](https://caimingshuo.github.io/#theme=form-stream) | Pull a luminous current into a vortex or twin loops | [PavelDoGreat/WebGL-Fluid-Simulation](https://github.com/PavelDoGreat/WebGL-Fluid-Simulation) |
| 35 | [Menger](https://caimingshuo.github.io/#theme=form-sponge) | Steer through three views of a rotating fractal tunnel | [paulrobello/fractals](https://github.com/paulrobello/fractals) |
| 36 | [Tension](https://caimingshuo.github.io/#theme=form-chord) | Pluck a silk strand and weave it into a braid or spiral | [zz85/threejs-path-flow](https://github.com/zz85/threejs-path-flow) |
| 37 | [Sunburst](https://caimingshuo.github.io/#theme=form-halo) | Draw two gravitational lenses together and switch the spiral pattern | [rossning92/Blackhole](https://github.com/rossning92/Blackhole) |
| 38 | [Louvre](https://caimingshuo.github.io/#theme=form-fin) | Turn the wooden fins and open an arch through the pavilion | [mrdoob/three.js](https://github.com/mrdoob/three.js) |
| 39 | [Interference](https://caimingshuo.github.io/#theme=form-wave) | Tap the water to send ripples toward a paper boat | [evanw/webgl-water](https://github.com/evanw/webgl-water) |
| 40 | [Kaleido](https://caimingshuo.github.io/#theme=form-kite) | Twist an origami rosette and change its radial folds | [rabbit-ear/rabbit-ear](https://github.com/rabbit-ear/rabbit-ear) |
| 41 | [Tape Deck](https://caimingshuo.github.io/#theme=obj-tape) | Separate the shell, screws and spinning reels of a cassette | [pmndrs/drei](https://github.com/pmndrs/drei) |
| 42 | [Vinyl](https://caimingshuo.github.io/#theme=obj-vinyl) | Scratch a spinning record, lift the tonearm and switch speeds | [mrdoob/three.js](https://github.com/mrdoob/three.js) |
| 43 | [Keycaps](https://caimingshuo.github.io/#theme=obj-keys) | Draw a raised pixel pattern on 42 mechanical keycaps | [pmndrs/drei](https://github.com/pmndrs/drei) |
| 44 | [Modular](https://caimingshuo.github.io/#theme=obj-synth) | Sculpt and freeze a moving field of 207 spectrum bars | [oframe/ogl](https://github.com/oframe/ogl) |
| 45 | [Submersible](https://caimingshuo.github.io/#theme=obj-beacon) | Dive through shoals of fish and send out a sonar pulse | [mrdoob/three.js](https://github.com/mrdoob/three.js) |
| 46 | [Airshow](https://caimingshuo.github.io/#theme=obj-jet) | Bank three jets and switch smoke formations | [pmndrs/drei](https://github.com/pmndrs/drei) |
| 47 | [Orbiter](https://caimingshuo.github.io/#theme=obj-orbiter) | Dock the satellite and fold its solar arrays | [mrdoob/three.js](https://github.com/mrdoob/three.js) |
| 48 | [Observatory](https://caimingshuo.github.io/#theme=obj-observatory) | Aim the telescope and explore three celestial targets | [Stellarium/stellarium](https://github.com/Stellarium/stellarium) |
| 49 | [Grand Prix](https://caimingshuo.github.io/#theme=obj-circuit) | Scrub a lap and change the replay speed | [jakesgordon/javascript-racer](https://github.com/jakesgordon/javascript-racer) |
| 50 | [Teletext](https://caimingshuo.github.io/#theme=obj-monitor) | Spin the television carousel to tune five channels | [pmndrs/postprocessing](https://github.com/pmndrs/postprocessing) |
| 51 | [Lantern](https://caimingshuo.github.io/#theme=obj-lantern) | Steer a festival boat and launch lanterns over the river | [pmndrs/drei](https://github.com/pmndrs/drei) |
| 52 | [Noodle Bar](https://caimingshuo.github.io/#theme=obj-ramen) | Toss in fish cakes and chilli oil, then lift the noodles | [mrdoob/three.js](https://github.com/mrdoob/three.js/blob/dev/examples/webgl_geometry_extrude_splines.html) |
| 53 | [Habitat](https://caimingshuo.github.io/#theme=obj-habitat) | Slice away the facade and inspect a furnished floor | [pmndrs/drei](https://github.com/pmndrs/drei) |
| 54 | [Espresso](https://caimingshuo.github.io/#theme=obj-espresso) | Pour a dahlia, adjust the milk or draw your own latte art | [pmndrs/react-three-fiber](https://github.com/pmndrs/react-three-fiber) |
| 55 | [Chronograph](https://caimingshuo.github.io/#theme=obj-watch) | Separate the dial and case, then wind the exposed gears | [lo-th/phy](https://github.com/lo-th/phy) |
| 56 | [Balance](https://caimingshuo.github.io/#theme=obj-mobile) | Slide a brass counterweight and rebalance a hanging sculpture | [pmndrs/react-three-rapier](https://github.com/pmndrs/react-three-rapier) |
| 57 | [Task Light](https://caimingshuo.github.io/#theme=obj-lamp) | Aim a reading lamp and project constellations above a stack of books | [mrdoob/three.js](https://github.com/mrdoob/three.js) |
| 58 | [Interlock](https://caimingshuo.github.io/#theme=obj-puzzle) | Twist three separate rows of a floating puzzle | [cubing/cubing.js](https://github.com/cubing/cubing.js) |
| 59 | [Wind Farm](https://caimingshuo.github.io/#theme=obj-wind) | Bend the air currents and reverse a pair of wind turbines | [mapbox/webgl-wind](https://github.com/mapbox/webgl-wind) |
| 60 | [Harbour](https://caimingshuo.github.io/#theme=obj-harbour) | Operate a harbour crane to move a container between ship and quay | [mrdoob/three.js](https://github.com/mrdoob/three.js) |
| 61 | [Alpine](https://caimingshuo.github.io/#theme=world-alpine) | Carve through the slalom gates and steer across the snow | [mrdoob/three.js](https://github.com/mrdoob/three.js) |
| 62 | [Cape Light](https://caimingshuo.github.io/#theme=world-marina) | Guide a sailing boat home in the lighthouse beam | [metafizzy/zdog](https://github.com/metafizzy/zdog) |
| 63 | [Shinjuku](https://caimingshuo.github.io/#theme=world-tokyo) | Send the night train down a neon railway and call it back | [mrdoob/three.js](https://github.com/mrdoob/three.js) |
| 64 | [Atelier](https://caimingshuo.github.io/#theme=world-atelier) | Turn the gallery and rearrange the kinetic sculpture | [metafizzy/zdog](https://github.com/metafizzy/zdog) |
| 65 | [Sirocco](https://caimingshuo.github.io/#theme=world-dunes) | Fire the burners to lift a fleet of striped balloons | [pmndrs/drei](https://github.com/pmndrs/drei) |
| 66 | [Borealis](https://caimingshuo.github.io/#theme=world-boreal) | Bend curtains of aurora over a lighthouse and call down meteors | [josephg/noisejs](https://github.com/josephg/noisejs) |
| 67 | [Hanami](https://caimingshuo.github.io/#theme=world-sakura) | Fan cherry petals across a lacquered bridge and its reflection | [pmndrs/drei](https://github.com/pmndrs/drei) |
| 68 | [Hyperlane](https://caimingshuo.github.io/#theme=world-orbit) | Steer a jump gate and twist its concentric rings | [mrdoob/three.js](https://github.com/mrdoob/three.js) |
| 69 | [Caldera](https://caimingshuo.github.io/#theme=world-volcano) | Split the crater to expose a glowing magma chamber | [mrdoob/three.js](https://github.com/mrdoob/three.js) |
| 70 | [Ice Shelf](https://caimingshuo.github.io/#theme=world-fjord) | Steer a sailboat through a channel of drifting ice | [pmndrs/drei](https://github.com/pmndrs/drei) |
| 71 | [Polder](https://caimingshuo.github.io/#theme=world-windmill) | Set the tulip bloom and send a gust through the sails | [mrdoob/three.js](https://github.com/mrdoob/three.js) |
| 72 | [Arcadia](https://caimingshuo.github.io/#theme=world-vault) | Cast a rose window across the floor and switch to twilight | [tsherif/webgl2examples](https://github.com/tsherif/webgl2examples) |
| 73 | [Parallax](https://caimingshuo.github.io/#theme=world-galaxy) | Tilt the spiral and fly through its stars | [oframe/ogl](https://github.com/oframe/ogl) |
| 74 | [Balloon Day](https://caimingshuo.github.io/#theme=world-parade) | Tune the lead balloon burner and rise above the hills | [mrdoob/three.js](https://github.com/mrdoob/three.js) |
| 75 | [Redwood](https://caimingshuo.github.io/#theme=world-redwood) | Gather fireflies into a figure eight above the brook | [pmndrs/drei](https://github.com/pmndrs/drei) |
| 76 | [Lagoon](https://caimingshuo.github.io/#theme=world-delta) | Choose a buoy and steer a sampan through a floating market | [metafizzy/zdog](https://github.com/metafizzy/zdog) |
| 77 | [Outrun](https://caimingshuo.github.io/#theme=world-circuit) | Fold a hovering raceway into a figure eight | [BKcore/HexGL](https://github.com/BKcore/HexGL) |
| 78 | [Citadel](https://caimingshuo.github.io/#theme=world-fort) | Lift the drawbridge and orbit a lakeside citadel | [brunosimon/folio-2019](https://github.com/brunosimon/folio-2019) |
| 79 | [Pelagic](https://caimingshuo.github.io/#theme=world-abyss) | Descend past spotted manta rays into a garden of luminous jellies | [mrdoob/three.js](https://github.com/mrdoob/three.js) |
| 80 | [Relay](https://caimingshuo.github.io/#theme=world-tundra) | Aim a polar antenna array and follow its signal trace | [metafizzy/zdog](https://github.com/metafizzy/zdog) |
| 81 | [Morpho](https://caimingshuo.github.io/#theme=nat-morpho) | Move a firefly to gather the blue morphos, then release them | [mrdoob/three.js](https://github.com/mrdoob/three.js/blob/dev/examples/webgl_gpgpu_birds.html) |
| 82 | [Koi](https://caimingshuo.github.io/#theme=nat-koi) | Drop food among the lotus pads and watch four koi turn toward it | [evanw/webgl-water](https://github.com/evanw/webgl-water) |
| 83 | [Nautilus](https://caimingshuo.github.io/#theme=nat-nautilus) | Pull apart the spiral shell to reveal its inner chambers | [paperjs/paper.js](https://github.com/paperjs/paper.js) |
| 84 | [Medusa](https://caimingshuo.github.io/#theme=nat-jelly) | Paint travelling waves of colour through a school of moon jellies | [anvaka/fieldplay](https://github.com/anvaka/fieldplay) |
| 85 | [Crane](https://caimingshuo.github.io/#theme=nat-crane) | Unfold a flying crane into a sheet of paper and fold it again | [amandaghassaei/OrigamiSimulator](https://github.com/amandaghassaei/OrigamiSimulator) |
| 86 | [Fern](https://caimingshuo.github.io/#theme=nat-fern) | Drag a dewdrop over the fronds and switch from rain to sunlight | [dgreenheck/ez-tree](https://github.com/dgreenheck/ez-tree) |
| 87 | [Hummingbird](https://caimingshuo.github.io/#theme=nat-hummer) | Draw a flight path through the flowers and replay it at sunset | [pmndrs/drei](https://github.com/pmndrs/drei) |
| 88 | [Fly Agaric](https://caimingshuo.github.io/#theme=nat-fungi) | Turn the mushroom grove and release glowing spores in two kinds of light | [pmndrs/postprocessing](https://github.com/pmndrs/postprocessing) |
| 89 | [Coral](https://caimingshuo.github.io/#theme=nat-coral) | Grow a sea fan branch by branch and turn it in its pearl bed | [dgreenheck/ez-tree](https://github.com/dgreenheck/ez-tree) |
| 90 | [Scarab](https://caimingshuo.github.io/#theme=nat-beetle) | Choose a gemstone inlay and unfold the golden wings of a scarab | [pmndrs/drei](https://github.com/pmndrs/drei) |
| 91 | [Plume](https://caimingshuo.github.io/#theme=nat-feather) | Twist two iridescent peacock fans into spirals | [metafizzy/zdog](https://github.com/metafizzy/zdog) |
| 92 | [Amethyst](https://caimingshuo.github.io/#theme=nat-prism) | Grow an amethyst seam and sweep light across its facets | [mrdoob/three.js](https://github.com/mrdoob/three.js) |
| 93 | [Ginkgo](https://caimingshuo.github.io/#theme=nat-ginkgo) | Trace an autumn vortex through a drift of golden ginkgo leaves | [jasonwebb/2d-space-colonization-experiments](https://github.com/jasonwebb/2d-space-colonization-experiments) |
| 94 | [Reef](https://caimingshuo.github.io/#theme=nat-reef) | Guide a shoal through sunlit coral and coax it into a ring | [evanw/webgl-water](https://github.com/evanw/webgl-water) |
| 95 | [Bonsai](https://caimingshuo.github.io/#theme=nat-bonsai) | Turn a moonlit kumquat bonsai, harvest the fruit and water it | [metafizzy/zdog](https://github.com/metafizzy/zdog) |
| 96 | [Pearl](https://caimingshuo.github.io/#theme=nat-shell) | Tilt the hinged scallop and swap rose, lagoon and lilac pearls | [metafizzy/zdog](https://github.com/metafizzy/zdog) |
| 97 | [Dragonfly](https://caimingshuo.github.io/#theme=nat-dragonfly) | Lead a dragonfly to pools of light and change its colors | [processing/p5.js](https://github.com/processing/p5.js) |
| 98 | [Agave](https://caimingshuo.github.io/#theme=nat-agave) | Turn the agave rosette, open its flowers and bring up the moon | [metafizzy/zdog](https://github.com/metafizzy/zdog) |
| 99 | [Dandelion](https://caimingshuo.github.io/#theme=nat-achene) | Steer a breeze through the dandelions and gather the seeds again | [processing/p5.js](https://github.com/processing/p5.js) |
| 100 | [Radiolaria](https://caimingshuo.github.io/#theme=nat-urchin) | Rotate a radiolarian and section its lattice to inspect the nucleus | [mrdoob/three.js](https://github.com/mrdoob/three.js) |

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
2. Add its record to `window.HOMEPAGE_THEMES` in `index.html`. All groups participate in the opening shuffle. Featured is a gallery filter.
3. Include any new fonts and their licenses in `assets/fonts/`, declare the family in `assets/fonts.css` and add its key to `window.HOMEPAGE_FONT_FILES`.
4. Capture `index.html#theme=<id>` at 1280 × 960 with the switcher hidden and reduced motion enabled. Save a 368 × 276 WebP in `images/themes/<id>.webp`.
5. Check the opening theme, switching, contact links and all eight project and publication titles at mobile and desktop widths.
