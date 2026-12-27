// Galleries share rendering code, never the visitor's current scene state.
// This catalog contains only the type, palette and composition for each work.
(function () {
    function register(collection, items) {
        const group = collection[0].toUpperCase() + collection.slice(1);
        for (const item of items) {
            window.HOMEPAGE_THEMES.push({ ...item, collection, group, art: 'Homepage' + group });
        }
    }

    register("forms", [
        {"id": "form-pinwheel", "name": "Pinwheel", "note": "Change the blade count and spin folded paper wheels", "layout": "install", "fonts": ["Bricolage Grotesque", "Public Sans", "Name Sans 500"]},
        {"id": "form-orbits", "name": "Armillary", "note": "Rotate a brass armillary sphere and set five satellites in motion", "layout": "altar", "fonts": ["Cormorant Garamond", "Cormorant Garamond i", "Outfit", "Name Serif 600"]},
        {"id": "form-pleat", "name": "Pleats", "note": "Unfold three gilded fans and choose a paper color", "layout": "fold", "fonts": ["Gloock", "Instrument Sans", "Name Brush"]},
        {"id": "form-helix", "name": "Helix", "note": "Split the double helix and switch between rungs, wires and fins", "layout": "spine", "fonts": ["Sora", "Manrope", "Name Sans 500"]},
        {"id": "form-loom", "name": "Loom", "note": "Roll a wave through a woven textile and change its dyes", "layout": "sample", "fonts": ["Zilla Slab 700", "DM Sans", "Name Serif 600"]},
        {"id": "form-mirror", "name": "Quicksilver", "note": "Refract a chrome knot through four, six or eight mirrors", "layout": "cover", "fonts": ["Syne", "Onest", "Name Square"]},
        {"id": "form-cadence", "name": "Cadence", "note": "Sweep a neon mountain range and switch between three wave patterns", "layout": "stage", "fonts": ["Unbounded", "Hanken Grotesk", "Name Sans 500"]},
        {"id": "form-frame", "name": "Fourth Axis", "note": "Turn a tesseract through three planes and watch its projection change", "layout": "diagram", "fonts": ["Space Grotesk", "IBM Plex Mono", "Name Square"]},
        {"id": "form-mobius", "name": "Möbius", "note": "Race two beads around a ribbon with one, three or five half twists", "layout": "spine", "fonts": ["Instrument Serif i", "Manrope", "Name Serif 600"]},
        {"id": "form-porcelain", "name": "Porcelain", "note": "Rotate three painted vessels and bring a favorite glaze to the center", "layout": "museum", "fonts": ["DM Serif Display", "Lato", "Lato 700", "Name Brush"]},
        {"id": "form-pulse", "name": "Pendulum", "note": "Draw rosettes in sand with a pendulum and change its frequency ratio", "layout": "score", "fonts": ["Bebas Neue", "DM Sans", "Name Square"]},
        {"id": "form-prism", "name": "Dispersion", "note": "Aim a beam through a glass prism and switch between three light sources", "layout": "stage", "fonts": ["Archivo Black", "Geist", "Name Sans 500"]},
        {"id": "form-gyro", "name": "Facets", "alias": "Gyroid", "note": "Turn three gemstones and change the cut of the central emerald", "layout": "folio", "fonts": ["Fraunces", "Inter", "Name Serif 600"]},
        {"id": "form-glider", "name": "Air Mail", "note": "Bank a folded plane over the coast, snowy peaks or sunset hills", "layout": "post", "fonts": ["Caveat", "Public Sans", "Name Brush"]},
        {"id": "form-stream", "name": "Advection", "note": "Pull a luminous current into a vortex or twin loops", "layout": "cover", "fonts": ["Instrument Serif", "Instrument Serif i", "Instrument Sans", "Name Serif 600"]},
        {"id": "form-sponge", "name": "Menger", "note": "Steer through three views of a rotating fractal tunnel", "layout": "sample", "fonts": ["Archivo", "Outfit", "Name Square"]},
        {"id": "form-chord", "name": "Tension", "note": "Pluck a silk strand and weave it into a braid or spiral", "layout": "install", "fonts": ["Newsreader", "Newsreader i", "Hanken Grotesk", "Name Serif 600"]},
        {"id": "form-halo", "name": "Sunburst", "note": "Draw two gravitational lenses together and switch the spiral pattern", "layout": "altar", "fonts": ["Abril Fatface", "Onest", "Name Serif 600"]},
        {"id": "form-fin", "name": "Louvre", "note": "Turn the wooden fins and open an arch through the pavilion", "layout": "folio", "fonts": ["Geist", "Geist Mono", "Name Sans 500"]},
        {"id": "form-wave", "name": "Interference", "note": "Tap the water to send ripples toward a paper boat", "layout": "score", "fonts": ["Space Mono 700", "Space Grotesk", "Name Square"]},
        {"id": "form-kite", "name": "Kaleido", "note": "Twist an origami rosette and change its radial folds", "layout": "diagram", "fonts": ["Outfit", "Manrope", "Name Sans 500"]}
    ]);

    register("objects", [
        {"id": "obj-tape", "name": "Tape Deck", "note": "Separate the shell, screws and spinning reels of a cassette", "layout": "liner", "fonts": ["Rajdhani 700", "Onest", "IBM Plex Mono", "Name Square"]},
        {"id": "obj-vinyl", "name": "Vinyl", "note": "Scratch a spinning record, lift the tonearm and switch speeds", "layout": "sleeve", "fonts": ["DM Serif Display", "DM Serif Display i", "Outfit", "Name Serif 600"]},
        {"id": "obj-keys", "name": "Keycaps", "note": "Draw a raised pixel pattern on 42 mechanical keycaps", "layout": "float", "fonts": ["Bricolage Grotesque", "DM Sans", "Space Mono", "Name Sans 500"]},
        {"id": "obj-synth", "name": "Modular", "note": "Sculpt and freeze a moving field of 207 spectrum bars", "layout": "panel", "fonts": ["Unbounded", "Inter", "JetBrains Mono", "Name Square"]},
        {"id": "obj-beacon", "name": "Submersible", "note": "Dive through shoals of fish and send out a sonar pulse", "layout": "poster", "fonts": ["Gloock", "Lora", "Geist Mono", "Name Serif 600"]},
        {"id": "obj-jet", "name": "Airshow", "note": "Bank three jets and switch smoke formations", "layout": "runway", "fonts": ["Archivo Black", "Hanken Grotesk", "Space Mono", "Name Sans 500"]},
        {"id": "obj-orbiter", "name": "Orbiter", "note": "Dock the satellite and fold its solar arrays", "layout": "float", "fonts": ["Orbitron", "Space Grotesk", "IBM Plex Mono", "Name Square"]},
        {"id": "obj-observatory", "name": "Observatory", "note": "Aim the telescope and explore three celestial targets", "layout": "folio", "fonts": ["Fraunces", "Fraunces i", "Lato", "Geist Mono", "Name Serif 600"]},
        {"id": "obj-circuit", "name": "Grand Prix", "note": "Scrub a lap and change the replay speed", "layout": "runway", "fonts": ["Bebas Neue", "Archivo", "IBM Plex Mono", "Name Square"]},
        {"id": "obj-monitor", "name": "Teletext", "note": "Spin the television carousel to tune five channels", "layout": "panel", "fonts": ["Pixelify Sans", "Public Sans", "Space Mono", "Name Pixel"]},
        {"id": "obj-lantern", "name": "Lantern", "note": "Steer a festival boat and launch lanterns over the river", "layout": "poster", "fonts": ["EB Garamond", "EB Garamond i", "Lato", "Name Brush"]},
        {"id": "obj-ramen", "name": "Noodle Bar", "note": "Toss in fish cakes and chilli oil, then lift the noodles", "layout": "sleeve", "fonts": ["Abril Fatface", "Outfit", "Space Mono", "Name Brush"]},
        {"id": "obj-habitat", "name": "Habitat", "note": "Slice away the facade and inspect a furnished floor", "layout": "folio", "fonts": ["Manrope", "Source Serif 4", "Geist Mono", "Name Sans 500"]},
        {"id": "obj-espresso", "name": "Espresso", "note": "Pour a dahlia, adjust the milk or draw your own latte art", "layout": "liner", "fonts": ["Cormorant Garamond", "Cormorant Garamond i", "DM Sans", "Name Serif 600"]},
        {"id": "obj-watch", "name": "Chronograph", "note": "Separate the dial and case, then wind the exposed gears", "layout": "dial", "fonts": ["Newsreader", "Newsreader i", "Instrument Sans", "Name Serif 600"]},
        {"id": "obj-mobile", "name": "Balance", "note": "Slide a brass counterweight and rebalance a hanging sculpture", "layout": "dial", "fonts": ["Syne", "Onest", "Geist Mono", "Name Sans 500"]},
        {"id": "obj-lamp", "name": "Task Light", "note": "Aim a reading lamp and project constellations above a stack of books", "layout": "panel", "fonts": ["Space Grotesk", "IBM Plex Sans", "IBM Plex Mono", "Name Sans 500"]},
        {"id": "obj-puzzle", "name": "Interlock", "note": "Twist three separate rows of a floating puzzle", "layout": "float", "fonts": ["Archivo Black", "Outfit", "Space Mono", "Name Square"]},
        {"id": "obj-wind", "name": "Wind Farm", "note": "Bend the air currents and reverse a pair of wind turbines", "layout": "liner", "fonts": ["Sora", "Lora", "Geist Mono", "Name Sans 500"]},
        {"id": "obj-harbour", "name": "Harbour", "note": "Operate a harbour crane to move a container between ship and quay", "layout": "runway", "fonts": ["Rajdhani 700", "Instrument Sans", "JetBrains Mono", "Name Square"]}
    ]);

    register("worlds", [
        {"id": "world-alpine", "name": "Alpine", "note": "Carve through the slalom gates and steer across the snow", "layout": "horizon", "fonts": ["Archivo Black", "DM Sans", "Name Sans 500"]},
        {"id": "world-marina", "name": "Cape Light", "note": "Guide a sailing boat home in the lighthouse beam", "layout": "foil", "fonts": ["Gloock", "Hanken Grotesk", "Name Serif 600"]},
        {"id": "world-tokyo", "name": "Shinjuku", "note": "Send the night train down a neon railway and call it back", "layout": "poster", "fonts": ["Rajdhani 700", "Onest", "Name Square"]},
        {"id": "world-atelier", "name": "Atelier", "note": "Turn the gallery and rearrange the kinetic sculpture", "layout": "kinetic", "fonts": ["Syne", "Instrument Sans", "Name Sans 500"]},
        {"id": "world-dunes", "name": "Sirocco", "note": "Fire the burners to lift a fleet of striped balloons", "layout": "sweep", "fonts": ["DM Serif Display", "Outfit", "Name Serif 600"]},
        {"id": "world-boreal", "name": "Borealis", "note": "Bend curtains of aurora over a lighthouse and call down meteors", "layout": "poster", "fonts": ["Lora i", "Manrope", "Name Brush"]},
        {"id": "world-sakura", "name": "Hanami", "note": "Fan cherry petals across a lacquered bridge and its reflection", "layout": "foil", "fonts": ["EB Garamond", "Source Serif 4", "Name Brush"]},
        {"id": "world-orbit", "name": "Hyperlane", "note": "Steer a jump gate and twist its concentric rings", "layout": "flight", "fonts": ["Orbitron", "Space Grotesk", "Name Square"]},
        {"id": "world-volcano", "name": "Caldera", "note": "Split the crater to expose a glowing magma chamber", "layout": "object", "fonts": ["Bebas Neue", "Archivo", "Name Square"]},
        {"id": "world-fjord", "name": "Ice Shelf", "note": "Steer a sailboat through a channel of drifting ice", "layout": "sweep", "fonts": ["Unbounded", "Inter", "Name Sans 500"]},
        {"id": "world-windmill", "name": "Polder", "note": "Set the tulip bloom and send a gust through the sails", "layout": "horizon", "fonts": ["Fraunces", "Public Sans", "Name Serif 600"]},
        {"id": "world-vault", "name": "Arcadia", "note": "Cast a rose window across the floor and switch to twilight", "layout": "deck", "fonts": ["Cormorant Garamond", "DM Sans", "Name Serif 600"]},
        {"id": "world-galaxy", "name": "Parallax", "note": "Tilt the spiral and fly through its stars", "layout": "dial", "fonts": ["Space Grotesk", "Geist", "Name Sans 500"]},
        {"id": "world-parade", "name": "Balloon Day", "note": "Tune the lead balloon burner and rise above the hills", "layout": "flightdeck", "fonts": ["Bricolage Grotesque", "Outfit", "Name Brush"]},
        {"id": "world-redwood", "name": "Redwood", "note": "Gather fireflies into a figure eight above the brook", "layout": "poster", "fonts": ["Zilla Slab 700", "Hanken Grotesk", "Name Serif 600"]},
        {"id": "world-delta", "name": "Lagoon", "note": "Choose a buoy and steer a sampan through a floating market", "layout": "charted", "fonts": ["Abril Fatface", "Lato", "Lato 700", "Name Brush"]},
        {"id": "world-circuit", "name": "Outrun", "note": "Fold a hovering raceway into a figure eight", "layout": "race", "fonts": ["Rajdhani 700", "Space Grotesk", "Name Square"]},
        {"id": "world-fort", "name": "Citadel", "note": "Lift the drawbridge and orbit a lakeside citadel", "layout": "object", "fonts": ["DM Serif Display i", "Manrope", "EB Garamond i", "Name Serif 600"]},
        {"id": "world-abyss", "name": "Pelagic", "note": "Descend past spotted manta rays into a garden of luminous jellies", "layout": "dive", "fonts": ["Instrument Serif i", "Onest", "Name Brush"]},
        {"id": "world-tundra", "name": "Relay", "note": "Aim a polar antenna array and follow its signal trace", "layout": "observatory", "fonts": ["Space Mono 700", "IBM Plex Sans", "IBM Plex Sans 600", "Name Square"]}
    ]);

    register("nature", [
        {"id": "nat-morpho", "name": "Morpho", "note": "Move a firefly to gather the blue morphos, then release them", "fonts": ["DM Serif Display i", "Manrope", "Name Serif 600"], "layout": "nocturne"},
        {"id": "nat-koi", "name": "Koi", "note": "Drop food among the lotus pads and watch four koi turn toward it", "fonts": ["Newsreader", "Onest", "Name Brush"], "layout": "scroll"},
        {"id": "nat-nautilus", "name": "Nautilus", "note": "Pull apart the spiral shell to reveal its inner chambers", "fonts": ["EB Garamond", "Hanken Grotesk", "Name Serif 600"], "layout": "cabinet"},
        {"id": "nat-jelly", "name": "Medusa", "note": "Paint travelling waves of colour through a school of moon jellies", "fonts": ["Space Grotesk", "Inter", "Name Square"], "layout": "abyss"},
        {"id": "nat-crane", "name": "Crane", "note": "Unfold a flying crane into a sheet of paper and fold it again", "fonts": ["Bebas Neue", "Geist", "Name Sans 500"], "layout": "paper"},
        {"id": "nat-fern", "name": "Fern", "note": "Drag a dewdrop over the fronds and switch from rain to sunlight", "fonts": ["Cormorant Garamond i", "Instrument Sans", "Name Brush"], "layout": "field"},
        {"id": "nat-hummer", "name": "Hummingbird", "note": "Draw a flight path through the flowers and replay it at sunset", "fonts": ["Fraunces", "DM Sans", "Name Serif 600"], "layout": "garden"},
        {"id": "nat-fungi", "name": "Fly Agaric", "note": "Turn the mushroom grove and release glowing spores in two kinds of light", "fonts": ["Abril Fatface", "Lato", "Lato 700", "Lora i", "Name Sans 500"], "layout": "diorama"},
        {"id": "nat-coral", "name": "Coral", "note": "Grow a sea fan branch by branch and turn it in its pearl bed", "fonts": ["Instrument Serif", "Geist", "Name Serif 600"], "layout": "fan"},
        {"id": "nat-beetle", "name": "Scarab", "note": "Choose a gemstone inlay and unfold the golden wings of a scarab", "fonts": ["Syne", "Public Sans", "Name Square"], "layout": "badge"},
        {"id": "nat-feather", "name": "Plume", "note": "Twist two iridescent peacock fans into spirals", "fonts": ["Gloock", "DM Sans", "Name Serif 600"], "layout": "scroll"},
        {"id": "nat-prism", "name": "Amethyst", "note": "Grow an amethyst seam and sweep light across its facets", "fonts": ["Sora", "Outfit", "Name Sans 500"], "layout": "abyss"},
        {"id": "nat-ginkgo", "name": "Ginkgo", "note": "Trace an autumn vortex through a drift of golden ginkgo leaves", "fonts": ["Lora i", "Manrope", "Name Brush"], "layout": "paper"},
        {"id": "nat-reef", "name": "Reef", "alias": "Manta", "note": "Guide a shoal through sunlit coral and coax it into a ring", "fonts": ["Archivo Black", "Hanken Grotesk", "Name Sans 500"], "layout": "fan"},
        {"id": "nat-bonsai", "name": "Bonsai", "note": "Turn a moonlit kumquat bonsai, harvest the fruit and water it", "fonts": ["Source Serif 4", "Instrument Sans", "Name Brush"], "layout": "diorama"},
        {"id": "nat-shell", "name": "Pearl", "note": "Tilt the hinged scallop and swap rose, lagoon and lilac pearls", "fonts": ["Instrument Serif i", "DM Sans", "Name Serif 600"], "layout": "cabinet"},
        {"id": "nat-dragonfly", "name": "Dragonfly", "note": "Lead a dragonfly to pools of light and change its colors", "fonts": ["Bricolage Grotesque", "Onest", "Name Square"], "layout": "nocturne"},
        {"id": "nat-agave", "name": "Agave", "note": "Turn the agave rosette, open its flowers and bring up the moon", "fonts": ["Archivo", "Inter", "Name Sans 500"], "layout": "field"},
        {"id": "nat-achene", "name": "Dandelion", "note": "Steer a breeze through the dandelions and gather the seeds again", "fonts": ["Newsreader i", "Instrument Sans", "Name Serif 600"], "layout": "garden"},
        {"id": "nat-urchin", "name": "Radiolaria", "note": "Rotate a radiolarian and section its lattice to inspect the nucleus", "fonts": ["Rajdhani 700", "Space Grotesk", "Name Square"], "layout": "badge"}
    ]);

    // Five studies per module. Keep asset requests local to the active design.
    const folios = {
        4: ['form-pinwheel'],
        5: ['form-orbits', 'form-pleat', 'form-helix', 'form-loom', 'form-mirror'],
        6: ['form-cadence', 'form-frame', 'form-mobius', 'form-porcelain', 'form-pulse'],
        7: ['form-prism', 'form-gyro', 'form-glider', 'form-stream', 'form-sponge'],
        8: ['form-chord', 'form-halo', 'form-fin', 'form-wave', 'form-kite'],
        9: ['obj-tape', 'obj-vinyl', 'obj-keys', 'obj-synth', 'obj-beacon'],
        10: ['obj-jet', 'obj-orbiter', 'obj-observatory', 'obj-circuit', 'obj-monitor'],
        11: ['obj-lantern', 'obj-ramen', 'obj-habitat', 'obj-espresso', 'obj-watch'],
        12: ['obj-mobile', 'obj-lamp', 'obj-puzzle', 'obj-wind', 'obj-harbour'],
        13: ['world-alpine', 'world-marina', 'world-tokyo', 'world-atelier', 'world-dunes'],
        14: ['world-boreal', 'world-sakura', 'world-orbit', 'world-volcano', 'world-fjord'],
        15: ['world-windmill', 'world-vault', 'world-galaxy', 'world-parade', 'world-redwood'],
        16: ['world-delta', 'world-circuit', 'world-fort', 'world-abyss', 'world-tundra'],
        17: ['nat-morpho', 'nat-koi', 'nat-nautilus', 'nat-jelly', 'nat-crane'],
        18: ['nat-fern', 'nat-hummer', 'nat-fungi', 'nat-coral', 'nat-beetle'],
        19: ['nat-feather', 'nat-prism', 'nat-ginkgo', 'nat-reef', 'nat-bonsai'],
        20: ['nat-shell', 'nat-dragonfly', 'nat-agave', 'nat-achene', 'nat-urchin'],
    };
    for (const item of window.HOMEPAGE_THEMES) {
        if (!item.collection) continue;
        const key = Object.keys(folios).find(n => folios[n].includes(item.id));
        if (key) item.folio = key.padStart(2, '0');
    }

    // Series shortcuts do not change theme order, numbers or categories.
    const series = [
        [
            'mesh',
            'form-helix', 'form-frame', 'form-gyro', 'form-sponge', 'form-fin', 'form-kite',
            'obj-keys', 'obj-synth', 'obj-lantern', 'obj-habitat', 'obj-lamp',
            'world-orbit', 'world-abyss', 'world-tundra',
            'nat-morpho', 'nat-jelly', 'nat-crane', 'nat-reef', 'nat-bonsai'
        ],
        [
            'iris', 'riso',
            'form-pinwheel', 'form-loom', 'form-mobius', 'form-porcelain', 'form-halo',
            'obj-tape', 'obj-vinyl', 'obj-circuit', 'obj-monitor', 'obj-espresso',
            'world-atelier', 'world-parade', 'world-delta',
            'nat-fern', 'nat-hummer', 'nat-feather', 'nat-agave', 'nat-urchin'
        ]
    ];
    for (const item of window.HOMEPAGE_THEMES) {
        const index = series.findIndex(ids => ids.includes(item.id));
        if (index >= 0) item.series = 'series-' + (index + 1);
    }
})();
