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
        {"id": "form-pinwheel", "name": "Pinwheel", "note": "Send a gust across a hill of pinwheels", "layout": "install", "fonts": ["Bricolage Grotesque", "Public Sans", "Name Sans 500"]},
        {"id": "form-orbits", "name": "Armillary", "note": "Spin brushed gold gimbals around a pearl", "layout": "altar", "fonts": ["Cormorant Garamond", "Cormorant Garamond i", "Outfit", "Name Serif 600"]},
        {"id": "form-pleat", "name": "Pleats", "note": "Open a radial fan of folded paper", "layout": "fold", "fonts": ["Gloock", "Instrument Sans", "Name Brush"]},
        {"id": "form-helix", "name": "Helix", "note": "Unzip a luminous helix in a field of particles", "layout": "spine", "fonts": ["Sora", "Manrope", "Name Sans 500"]},
        {"id": "form-loom", "name": "Loom", "note": "Pick a yarn and pass a shuttle through a loom", "layout": "sample", "fonts": ["Zilla Slab 700", "DM Sans", "Name Serif 600"]},
        {"id": "form-mirror", "name": "Quicksilver", "note": "Fuse a swarm of liquid chrome droplets", "layout": "cover", "fonts": ["Syne", "Onest", "Name Square"]},
        {"id": "form-cadence", "name": "Cadence", "note": "Phase shift a kinetic spectrum of equalizer bars", "layout": "stage", "fonts": ["Unbounded", "Hanken Grotesk", "Name Sans 500"]},
        {"id": "form-frame", "name": "Fourth Axis", "note": "Compare three views of a rotating tesseract", "layout": "diagram", "fonts": ["Space Grotesk", "IBM Plex Mono", "Name Square"]},
        {"id": "form-mobius", "name": "Möbius", "note": "Walk both laps of a continuous Möbius ribbon", "layout": "spine", "fonts": ["Instrument Serif i", "Manrope", "Name Serif 600"]},
        {"id": "form-porcelain", "name": "Porcelain", "note": "Shape a porcelain vessel and change its painted glaze", "layout": "museum", "fonts": ["DM Serif Display", "Lato", "Lato 700", "Name Brush"]},
        {"id": "form-pulse", "name": "Pendulum", "note": "Release a wave of jewel pendulums", "layout": "score", "fonts": ["Bebas Neue", "DM Sans", "Name Square"]},
        {"id": "form-prism", "name": "Dispersion", "note": "Bend a spectral beam through a triangular prism", "layout": "stage", "fonts": ["Archivo Black", "Geist", "Name Sans 500"]},
        {"id": "form-gyro", "name": "Gyroid", "note": "Separate a crystalline gyroid into gilded slices", "layout": "folio", "fonts": ["Fraunces", "Inter", "Name Serif 600"]},
        {"id": "form-glider", "name": "Air Mail", "note": "Bank a folded paper glider over a dotted flight path", "layout": "post", "fonts": ["Caveat", "Public Sans", "Name Brush"]},
        {"id": "form-stream", "name": "Advection", "note": "Release luminous streamlines into a curling vortex", "layout": "cover", "fonts": ["Instrument Serif", "Instrument Serif i", "Instrument Sans", "Name Serif 600"]},
        {"id": "form-sponge", "name": "Menger", "note": "Travel through a corridor of nested Menger cubes", "layout": "sample", "fonts": ["Archivo", "Outfit", "Name Square"]},
        {"id": "form-chord", "name": "Tension", "note": "Wind a pavilion of architectural string art", "layout": "install", "fonts": ["Newsreader", "Newsreader i", "Hanken Grotesk", "Name Serif 600"]},
        {"id": "form-halo", "name": "Sunburst", "note": "Merge two orbiting clouds of golden beads", "layout": "altar", "fonts": ["Abril Fatface", "Onest", "Name Serif 600"]},
        {"id": "form-fin", "name": "Louvre", "note": "Study a twisting skyline in plan and elevation", "layout": "folio", "fonts": ["Geist", "Geist Mono", "Name Sans 500"]},
        {"id": "form-wave", "name": "Interference", "note": "Shift a landscape of crossing sine waves", "layout": "score", "fonts": ["Space Mono 700", "Space Grotesk", "Name Square"]},
        {"id": "form-kite", "name": "Kaleido", "note": "Fold and scatter two wings of coloured paper", "layout": "diagram", "fonts": ["Outfit", "Manrope", "Name Sans 500"]}
    ]);

    register("objects", [
        {"id": "obj-tape", "name": "Tape Deck", "note": "Wind a cassette between two reels with analogue meters", "layout": "liner", "fonts": ["Rajdhani 700", "Onest", "IBM Plex Mono", "Name Square"]},
        {"id": "obj-vinyl", "name": "Vinyl", "note": "Browse five original sleeves and slide out a vinyl record", "layout": "sleeve", "fonts": ["DM Serif Display", "DM Serif Display i", "Outfit", "Name Serif 600"]},
        {"id": "obj-keys", "name": "Keycaps", "note": "Type on the 3D keyboard and lift its keycaps", "layout": "float", "fonts": ["Bricolage Grotesque", "DM Sans", "Space Mono", "Name Sans 500"]},
        {"id": "obj-synth", "name": "Modular", "note": "Shape a luminous waveform with two dials and ten faders", "layout": "panel", "fonts": ["Unbounded", "Inter", "JetBrains Mono", "Name Square"]},
        {"id": "obj-beacon", "name": "Submersible", "note": "Extend the periscope of a yellow submarine", "layout": "poster", "fonts": ["Gloock", "Lora", "Geist Mono", "Name Serif 600"]},
        {"id": "obj-jet", "name": "Airshow", "note": "Bank and roll a swept-wing aerobatic jet", "layout": "runway", "fonts": ["Archivo Black", "Hanken Grotesk", "Space Mono", "Name Sans 500"]},
        {"id": "obj-orbiter", "name": "Orbiter", "note": "Deploy a satellite’s twin solar arrays in orbit", "layout": "float", "fonts": ["Orbitron", "Space Grotesk", "IBM Plex Mono", "Name Square"]},
        {"id": "obj-observatory", "name": "Observatory", "note": "Aim a brass telescope under a violet dusk sky", "layout": "folio", "fonts": ["Fraunces", "Fraunces i", "Lato", "Geist Mono", "Name Serif 600"]},
        {"id": "obj-circuit", "name": "Grand Prix", "note": "Steer a race car along the waterfront and brake into bends", "layout": "runway", "fonts": ["Bebas Neue", "Archivo", "IBM Plex Mono", "Name Square"]},
        {"id": "obj-monitor", "name": "Teletext", "note": "Tune a wall of CRTs to five original pixel channels", "layout": "panel", "fonts": ["Pixelify Sans", "Public Sans", "Space Mono", "Name Pixel"]},
        {"id": "obj-lantern", "name": "Lantern", "note": "Release sky lanterns and guide the breeze over a moonlit river", "layout": "poster", "fonts": ["EB Garamond", "EB Garamond i", "Lato", "Name Brush"]},
        {"id": "obj-ramen", "name": "Noodle Bar", "note": "Lift noodles from a hand-painted ramen bowl", "layout": "sleeve", "fonts": ["Abril Fatface", "Outfit", "Space Mono", "Name Brush"]},
        {"id": "obj-habitat", "name": "Habitat", "note": "Pull apart a three-storey house and inspect each floor", "layout": "folio", "fonts": ["Manrope", "Source Serif 4", "Geist Mono", "Name Sans 500"]},
        {"id": "obj-espresso", "name": "Espresso", "note": "Choose a latte pattern or draw your own in the foam", "layout": "liner", "fonts": ["Cormorant Garamond", "Cormorant Garamond i", "DM Sans", "Name Serif 600"]},
        {"id": "obj-watch", "name": "Chronograph", "note": "Wind a mechanical wristwatch with a midnight dial", "layout": "dial", "fonts": ["Newsreader", "Newsreader i", "Instrument Sans", "Name Serif 600"]},
        {"id": "obj-mobile", "name": "Balance", "note": "Spin a hanging mobile made of primary shapes", "layout": "dial", "fonts": ["Syne", "Onest", "Geist Mono", "Name Sans 500"]},
        {"id": "obj-lamp", "name": "Task Light", "note": "Aim and dim a reading lamp over a walnut writing desk", "layout": "panel", "fonts": ["Space Grotesk", "IBM Plex Sans", "IBM Plex Mono", "Name Sans 500"]},
        {"id": "obj-puzzle", "name": "Interlock", "note": "Rearrange a three-dimensional puzzle of colourful blocks", "layout": "float", "fonts": ["Archivo Black", "Outfit", "Space Mono", "Name Square"]},
        {"id": "obj-wind", "name": "Wind Farm", "note": "Catch a breeze on a miniature hillside", "layout": "liner", "fonts": ["Sora", "Lora", "Geist Mono", "Name Sans 500"]},
        {"id": "obj-harbour", "name": "Harbour", "note": "Unload a miniature container ship in port", "layout": "runway", "fonts": ["Rajdhani 700", "Instrument Sans", "JetBrains Mono", "Name Square"]}
    ]);

    register("worlds", [
        {"id": "world-alpine", "name": "Alpine", "note": "Snow peaks and a moving cable car", "layout": "horizon", "fonts": ["Archivo Black", "DM Sans", "Name Sans 500"]},
        {"id": "world-marina", "name": "Cape Light", "note": "A lighthouse above a rocky cove", "layout": "foil", "fonts": ["Gloock", "Hanken Grotesk", "Name Serif 600"]},
        {"id": "world-tokyo", "name": "Shinjuku", "note": "Neon skyline and an elevated train", "layout": "poster", "fonts": ["Rajdhani 700", "Onest", "Name Square"]},
        {"id": "world-atelier", "name": "Atelier", "note": "Release a marble onto a three-tier switchback track", "layout": "kinetic", "fonts": ["Syne", "Instrument Sans", "Name Sans 500"]},
        {"id": "world-dunes", "name": "Sirocco", "note": "Golden pyramids and windblown sand", "layout": "sweep", "fonts": ["DM Serif Display", "Outfit", "Name Serif 600"]},
        {"id": "world-boreal", "name": "Borealis", "note": "Northern lights above a winter lake", "layout": "poster", "fonts": ["Lora i", "Manrope", "Name Brush"]},
        {"id": "world-sakura", "name": "Hanami", "note": "A pagoda under falling cherry blossoms", "layout": "foil", "fonts": ["EB Garamond", "Source Serif 4", "Name Brush"]},
        {"id": "world-orbit", "name": "Hyperlane", "note": "Steer a twisting tunnel and warp through the light trails", "layout": "flight", "fonts": ["Orbitron", "Space Grotesk", "Name Square"]},
        {"id": "world-volcano", "name": "Caldera", "note": "A volcanic island with a river of lava", "layout": "object", "fonts": ["Bebas Neue", "Archivo", "Name Square"]},
        {"id": "world-fjord", "name": "Ice Shelf", "note": "Drifting icebergs and glacial water", "layout": "sweep", "fonts": ["Unbounded", "Inter", "Name Sans 500"]},
        {"id": "world-windmill", "name": "Polder", "note": "Windmills above tulip fields", "layout": "horizon", "fonts": ["Fraunces", "Public Sans", "Name Serif 600"]},
        {"id": "world-vault", "name": "Arcadia", "note": "Sunlit coastal arches in warm stone", "layout": "deck", "fonts": ["Cormorant Garamond", "DM Sans", "Name Serif 600"]},
        {"id": "world-galaxy", "name": "Parallax", "note": "Orbit a spiral galaxy of individual stars", "layout": "dial", "fonts": ["Space Grotesk", "Geist", "Name Sans 500"]},
        {"id": "world-parade", "name": "Balloon Day", "note": "Fire the burner to rise above a patchwork valley", "layout": "flightdeck", "fonts": ["Bricolage Grotesque", "Outfit", "Name Brush"]},
        {"id": "world-redwood", "name": "Redwood", "note": "Sunbeams and sparks in a giant forest", "layout": "poster", "fonts": ["Zilla Slab 700", "Hanken Grotesk", "Name Serif 600"]},
        {"id": "world-delta", "name": "Lagoon", "note": "Plot a course between three island moorings", "layout": "charted", "fonts": ["Abril Fatface", "Lato", "Lato 700", "Name Brush"]},
        {"id": "world-circuit", "name": "Outrun", "note": "A drive through a synthwave valley", "layout": "race", "fonts": ["Rajdhani 700", "Space Grotesk", "Name Square"]},
        {"id": "world-fort", "name": "Citadel", "note": "A floating castle above the clouds", "layout": "object", "fonts": ["DM Serif Display i", "Manrope", "Name Serif 600"]},
        {"id": "world-abyss", "name": "Pelagic", "note": "Dive from a swimming whale to a luminous jellyfish garden", "layout": "dive", "fonts": ["Instrument Serif i", "Onest", "Name Brush"]},
        {"id": "world-tundra", "name": "Relay", "note": "Point three radio dishes towards a constellation", "layout": "observatory", "fonts": ["Space Mono 700", "IBM Plex Sans", "IBM Plex Sans 600", "Name Square"]}
    ]);

    register("nature", [
        {"id": "nat-morpho", "name": "Morpho", "note": "Gather a flock of blue morphos in a moonlit garden", "fonts": ["DM Serif Display i", "Manrope", "Name Serif 600"], "layout": "nocturne"},
        {"id": "nat-koi", "name": "Koi", "note": "A vermilion koi turns in a pool of ripples", "fonts": ["Newsreader", "Onest", "Name Brush"], "layout": "scroll"},
        {"id": "nat-nautilus", "name": "Nautilus", "note": "A striped spiral shell in a specimen cabinet", "fonts": ["EB Garamond", "Hanken Grotesk", "Name Serif 600"], "layout": "cabinet"},
        {"id": "nat-jelly", "name": "Medusa", "note": "Send a wave of coloured light through drifting jellyfish", "fonts": ["Space Grotesk", "Inter", "Name Square"], "layout": "abyss"},
        {"id": "nat-crane", "name": "Crane", "note": "Scrub through four stages of a paper crane", "fonts": ["Bebas Neue", "Geist", "Name Sans 500"], "layout": "paper"},
        {"id": "nat-fern", "name": "Fern", "note": "Turn the pages of a fern album and inspect its prints", "fonts": ["Cormorant Garamond i", "Instrument Sans", "Name Brush"], "layout": "field"},
        {"id": "nat-hummer", "name": "Hummingbird", "note": "Guide a hummingbird to three tropical flowers", "fonts": ["Fraunces", "DM Sans", "Name Serif 600"], "layout": "garden"},
        {"id": "nat-fungi", "name": "Fly Agaric", "note": "Spotted mushrooms on a tiny mossy island", "fonts": ["Abril Fatface", "Lato", "Lato 700", "Name Sans 500"], "layout": "diorama"},
        {"id": "nat-coral", "name": "Coral", "note": "The branching skeleton of a red sea fan", "fonts": ["Instrument Serif", "Geist", "Name Serif 600"], "layout": "fan"},
        {"id": "nat-beetle", "name": "Scarab", "note": "A metallic green jewel beetle with gold limbs", "fonts": ["Syne", "Public Sans", "Name Square"], "layout": "badge"},
        {"id": "nat-feather", "name": "Plume", "note": "Open a peacock’s iridescent train in a gilded theatre", "fonts": ["Gloock", "DM Sans", "Name Serif 600"], "layout": "scroll"},
        {"id": "nat-prism", "name": "Amethyst", "note": "Light refracts through a crown of amethyst crystals", "fonts": ["Sora", "Outfit", "Name Sans 500"], "layout": "abyss"},
        {"id": "nat-ginkgo", "name": "Ginkgo", "note": "A fan of pleated autumn leaves", "fonts": ["Lora i", "Manrope", "Name Brush"], "layout": "paper"},
        {"id": "nat-reef", "name": "Manta", "note": "Guide two manta rays through a coral lagoon", "fonts": ["Archivo Black", "Hanken Grotesk", "Name Sans 500"], "layout": "fan"},
        {"id": "nat-bonsai", "name": "Bonsai", "note": "Turn a bonsai through four seasons on a painted lake", "fonts": ["Source Serif 4", "Instrument Sans", "Name Brush"], "layout": "diorama"},
        {"id": "nat-shell", "name": "Pearl", "note": "An iridescent pearl in a fluted scallop shell", "fonts": ["Instrument Serif i", "DM Sans", "Name Serif 600"], "layout": "cabinet"},
        {"id": "nat-dragonfly", "name": "Dragonfly", "note": "A dragonfly with four finely traced wings", "fonts": ["Bricolage Grotesque", "Onest", "Name Square"], "layout": "nocturne"},
        {"id": "nat-agave", "name": "Agave", "note": "Plant a miniature glasshouse one agave at a time", "fonts": ["Archivo", "Inter", "Name Sans 500"], "layout": "field"},
        {"id": "nat-achene", "name": "Dandelion", "note": "A globe of silver seeds scattered by the wind", "fonts": ["Newsreader i", "Instrument Sans", "Name Serif 600"], "layout": "garden"},
        {"id": "nat-urchin", "name": "Radiolaria", "note": "Pan across a rotating golden lattice under three objectives", "fonts": ["Rajdhani 700", "Space Grotesk", "Name Square"], "layout": "badge"}
    ]);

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
