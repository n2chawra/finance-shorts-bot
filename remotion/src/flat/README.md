# The flat kit (`remotion/src/flat/`)

How every video is drawn since 2026-11-13 (owner: "I absolutely loved this… now new videos are made
like this"). A **directed** beat is one SVG per frame: a place built for the line, the cast acting in
it, the figure written on a thing in that place, a camera that moves, every change on a spoken word.
House style: an ink outline on every shape, one painted shadow tone per shape, gradient glows for
light, Poppins for words. The director's rules are in `generator/prompts/director.md`; each channel's
reference videos (its approved samples) are its bar.

## `kit.tsx`

| Piece | What it draws |
|---|---|
| `motion(p)` | timing on the story clock: `t`, `end`, `at(word, fallback)`, `lerp`, `pop`, `pulse`, `wave`, `after` |
| `Stage` | the frame: an SVG the size of the video (`p.tl.width × p.tl.height`), a background, a lens vignette, `defs` for gradients |
| `View` | the camera: `zoom`, `cx`, `cy` (the point looked at), `rot`; zoom stops at `MAX_ZOOM` 1.3 for videos from 2026-11-17 (`camera.ts`; owner: keep all things in the picture) |
| `Layer` | parallax: moves `depth` times the camera's pan |
| `Flash` | a flash across the frame inside an SVG (a cut on a word) |
| `Glow` | a soft screen-blended light: lamps, screens, windows, spotlights |
| `Block` | a rectangle with ink and a shadow strip (walls, furniture, signs, boxes, buildings) |
| `Ball` | a round thing with a shadow crescent (heads, hands, coins, plants, wheels) |
| `Limb` | a thick inked line (poles, rails, cables, arms of things) |
| `Txt` | words in the scene; `deco` for fine print the probe skips |
| `Tag` | a stamped label (a price tag, "$139 / YEAR"); `k` stamps it in |
| `Coin`, `Cash` | money as things; `Coin spin` turns it |
| `Card` | a phone notification / receipt line |
| `Display` | an LED counter / billboard / scoreboard with a label and a big figure |
| `CityWindow` | a window onto a city, night or day |
| `isoProjector`, `IsoBlock`, `pts` | isometric buildings (a city from above, a warehouse), windows that switch on |
| `countText(final, k)` | a code-computed figure counted up on screen ("$11B" at 0.5 → "$6B") |
| `rng(seed)` | seeded randomness (scatter, windows, stars); never `Math.random` |
| `SourceLine` | the "Data: … · month" line, once a video, on the beat `showsSource` picks |
| `shade(hex, amt)` | darker / lighter tones of a colour |

## `india.tsx` (India's official map, 2026-11-24, the India Maps channel)

India with its 28 states and 8 UTs on **India's official outline** (`data/india.json`, built by
`scripts/build_india_map.py` from Natural Earth's public-domain India's-view outline and admin-1 states; the parts
Natural Earth leaves out are assigned as the Survey of India map shows them), over a shaded-relief base
(`public/maps/south-asia-relief.jpg`, Natural Earth, public domain). The India Maps channel never draws another
India outline. Inside a `Stage`/`View` (or a bare SVG):

| Piece | What it draws |
|---|---|
| `IndiaMap` | the map: `focus` (state names or "India") framed with `pad`; the world outside India dimmed (`dim`), India a paper sheet (`sheet`) with white state lines; `states` ({ Telangana: { fill, k, draw, paint, from, lift, trace } }) makes a state on screen like `WorldMap`'s colours; painted states stay painted (an every-state fill-up); `names` writes unpainted states' Devanagari names faintly; `neighbourNames` the neighbours' |
| `StateTag` | a pill pinned to a state (its Devanagari name by default, or `text`), popping in with `k`; kept inside the frame, its stem pointing at the state |
| `frameOf(focus, w, h, pad)`, `lerpFrame(a, b, k)` | a framing as `{center, scale}` and the camera move between two; pass it as `IndiaMap frame` |
| `Plate` | an Indian number plate (white, ink border, blue IND strip, the state's letters) pinned to a state, dropping in with `k`, ringed by `glow`; letters only; `maxY` fades one that would fall in the captions' band |
| `StateUnion` | several states drawn as one, the map before a split (`names`, one `fill`, no line inside, an ink outline round the outside; `k`, `lift`, `trace`); a child of `IndiaMap` (v-20261125-61) |
| `CutLine` | the border a split draws: only the stretch `state` shares with `parent`, a dashed red line running on as `k` goes 0 → 1 (v-20261125-61) |
| `Neighbour` | a neighbouring country (China, Pakistan, Nepal, Bhutan, Bangladesh, Myanmar…) filled outside India's official outline, its whole `flag` fitted and clipped inside it (`k`, `flagK`, `lift`) (v-20261125-62) |
| `BorderLine` | India's land border with a neighbour, a bright line drawn on as `k` goes 0 → 1, only where it runs along India's outline (v-20261125-62) |
| `CoastLine` | a state's (or all of `"India"`'s) sea coast: the part of its border on India's official outline that touches no land neighbour, a bright line drawn on as `k` goes 0 → 1, or swept round a `pivot` from angle `a0` to `a1` (Gujarat to Bengal: 190 → -15) (v-20261126-61) |
| `CoastSurf` | rings of foam rolling in onto India's sea coast from the sea side only (`t` = `m.t`, `k`, `period`, `reach`) (v-20261126-61) |
| `SeaRipples` | small wave crests drifting on the open sea round India (outside the official outline and the land neighbours), so the sea never reads as a flat sheet (`t`, `k`, `gap`, `top`) (v-20261126-61) |
| `IndiaOutline` | India's official outline (paper sheet, white state lines, ink border) on any map with the map context, e.g. a `WorldMap` with `hide={["India"]}` or an `only` list without India, so an ocean-wide map shows India only as the Survey of India map does; `fill` paints states, `k` fades it in (v-20261128-61) |
| `IndiaLift` | India's official outline (or one `state`) lifted and laid at true scale (equal-area) with its middle at `to` [lon, lat], sliding from home as `k` goes 0 → 1, on any map (`WorldMap`, `IndiaMap`); `fill`, `o`, `rot`, `lines` (state lines inside); for tiling India over a continent in a size battle (v-20261209-63) |
| `IndiaShift`, `indiaShiftPoint` | India's official outline (with state lines) carried over the globe by one rotation taking `from` (e.g. Delhi) along the great circle to `to` as `k` goes 0 → 1, redrawn by the map's own projection so every point lands on its true new latitude (a what-if slide north: Delhi on Moscow's latitude); `ghost` leaves a dashed home outline, `lift`, `edge`; `indiaShiftPoint(p, from, to, k)` is where a home point (a city, the tip) rides to (v-20261217-61) |
| `IndiaGrow` (`indiagrow.tsx`) | today's India growing to show how big something was: India's official outline `size` px wide at screen (`x`, `y`), a second copy behind it swelling until its area is `ratio` × India's as `grow` goes 0 → 1 (a faint ghost of the target first, a pulse when it lands; `fill`, `today`, `t`); `ratio` is computed by code (an @result), the figure goes on a sign. Use it instead of bars for an empire, kingdom or old map against today's India (owner, 2026-12-12, v-20261212-62) |
| `StateTiles`, `tilesIn`, `northRot` | one state's official shape (`state`) laid again and again at true scale (equal-area, like `IndiaLift`) at points `at` [lon, lat], each copy dropping in with `k(i)`; `north` turns each copy toward the pole on a polar/arctic map; the path is computed once, so hundreds stay cheap. `tilesIn(name, [km, km], lon, lat)` gives a staggered grid of equal-area cells inside a country ("India" = the official outline) for them, west to east; `northRot(proj, at)` the angle north points there. "How many Keralams fit in Russia" (v-20261212-61). `WorldMap` also takes `clip` (degrees from the pole on "arctic"/"polar", default 75; 86 keeps India's southern tip) |
| `statePoints` | points [lon, lat] inside one state of India's official map (or "India") on a staggered grid of `[km, km]` cells, where many small things stand on a state (crowns on the princely states); the count pictures "many", never a figure (v-20261221-62) |
| `IndiaFill`, `indiaLevelY`, `indiaLevelLat` (`indiafill.tsx`) | India's official outline filling up like a tank inside `IndiaMap`: `bands` ({ to, fill, k }) stacked from the south coast, each one country's running share of India's area (`to` from code), `k` 0 → 1 raising it with a rolling wave on top; the level is placed by area (each state's area spread over its latitude span), so 10% of the area is about 10% of the land; `indiaLevelY(proj, frac)` is the screen y of a level for a tag. "Southeast Asia ke aath desh India mein samayenge?" (v-20261218-61) |
| `CountryDots`, `IndiaDots` (`people.tsx`) | people as small round dots scattered inside a country (`name`, `n`, `k`; `from` [lon, lat] flies them out from one point, people pouring in) or inside India's official outline lifted to `to` exactly where `IndiaLift` draws it (`lift`, `pour` 0 → 1 sends them to `toward` points); dot counts picture a ratio, never a figure; `indiaOutline()` (india.tsx) gives the outline as GeoJSON (v-20261210-61) |
| `stateColours(palette, names?, offset?)` | a colour per state, never the same as a state it touches |
| `INDIA_STATES`, `stateHi(name)`, `stateNow(name)` | the 36 names (English, the data keys) and each one's Devanagari name; Kerala shows as केरलम / Keralam, its official name since 25 Aug 2026 ("Keralam" also works as a key) |

`MapLabel`, `MapPin` and `MapRoute` work inside `IndiaMap` too. `IndiaSheet` (Root) is a test reel:
`npx remotion still src/index.ts IndiaSheet out.png --frame=100`.

## `map.tsx` (maps, 2026-11-17)

Natural Earth country outlines (public domain, `world-atlas`) drawn in the house style. Inside a `Stage`/`View`:

| Piece | What it draws |
|---|---|
| `WorldMap` | the map: `fit` (country names to frame) or `center` + `scale`; `kind` "world" (Natural Earth projection), "flat" (Mercator, a region) or "globe" (the Earth as a lit ball in space; the face toward the camera is `center` [lon, lat] plus `lon0`, `scale` its radius: **the Earth spinning, slowing or stopping is this globe turned by moving `lon0` with `m.t`**, never a flat map panned sideways; owner, 2026-12-06); `colors` ({ Chile: { fill, k } }, `k` fades a recolour in on a word; `draw` outlines it, `paint` brushes the colour in, `lift` raises it; `trace` (0 → 1) runs a bright line with a glowing head round its border until it closes, `traceColor` sets it; `flag: "<name>"` puts the whole flag, true to its 3:2 shape, inside the country as big as fits, over its colour, kept in frame; a flag the table lacks: just `fill`); `hide` (a disputed region a video can't show); `lon0` the central meridian (a map centred across the date line keeps Russia and Alaska whole; v-20261127-12) |
| `FlagArt` (`flags.tsx`) | a country's flag in a box (Qatar, Albania, Tonga, Palau and Ghana added for L-20261228-11, Vatican added for v-20261218-12, Singapore added for v-20261217-12, Guinea-Bissau and Eq. Guinea added for v-20261217-11, Cameroon, Croatia, Greece, Jordan, Djibouti and Bosnia and Herz. added for v-20261211-11, Guatemala, Honduras, El Salvador, Nicaragua, Costa Rica and Belize added for v-20261210-62, DR Congo added for v-20261209-63, North Korea added for v-20261208-12, Kiribati added for v-20261203-12, Papua New Guinea and Morocco added for v-20261202-12, Kuwait added for v-20261201-11, Libya and Algeria for v-20261203-14, Liechtenstein, Uzbekistan, Kazakhstan, Kyrgyzstan, Tajikistan and Mongolia added for v-20261129-11, Laos and Cambodia for v-20261129-12, Slovenia for v-20261129-13, South Africa and Lesotho added for v-20261124-11, Panama for v-20261124-12, Ethiopia, Somalia, Kenya and Tanzania for v-20261125-12, Nepal, Bhutan and Myanmar for v-20261125-62; Seychelles, Maldives, Nauru, St. Kitts and Nevis and Suriname added for v-20261221-11) (`name`, `x`, `y`, `w`, `h`): stripes, crosses, discs, stars, simplified; `cover` fills a country's box at 3:2; `hasFlag(name)`, `FLAG_NAMES` (a planted flag, a sign; `FlagSheet` in Root shows them all) |
| `WorldMap kind="arctic"` | the north-pole twin of `kind="polar"`: azimuthal equal-area looking down on the North Pole, `lon0` pointing down; Canada and Europe on one true-area map (v-20261207-12; the `European Union` flag was added for it too) |
| `CoastZone` (`seazones.tsx`) | each country in `names` grows a band of its own colour (`colors`) out from its coast over the water as `k` goes 0 → 1 (or each on its own frame, `at`), up to `width` px, with a dashed sheen; only on water (every country's land masked out) and only inside `area` ([lon, lat] ring: one sea or lake, or one slice of it); a huge `width` fills a slice of water from its shore. "A zone from the coast" as a picture, never a measured distance (v-20261214-11, the Caspian; Iran, Azerbaijan and Turkmenistan flags added for it) |
| `MapLabel` | a place name at [lon, lat] with an ink halo; from 25 Dec 2026 it (and a `Realm`'s `label`) slides in when the camera cuts it at a side or the top |
| `MapPin` | a pin that drops onto [lon, lat] |
| `MapRoute` | a great-circle route through stops, drawn as `k` goes 0 → 1; `mover` rides its tip (a ship, a plane) |
| `Lift` | a country's own shape laid over another place at true scale (Chile over India), sliding as `k` goes 0 → 1; `flag` (+ `flagK`) fills it with its whole flag clipped to its outline, `sx` stretches it east-west to match the map's projection (on `IndiaMap`, equirectangular: `1 / cos(lat)`) (v-20261126-62) |
| `Slide` | a country turned over the globe so its middle runs from home to `to` as `k` goes 0 → 1, redrawn by the map's own projection at every step: on a Mercator map (`kind="flat"`) it shrinks or swells with latitude and lands at its true size (Greenland dragged to the equator); `ghost` leaves its home outline dashed, `flag`, `label`, `opacity` (v-20261204-11) |
| `Graticule` | the map's meridians and parallels every `step` degrees, drawn on with `k`; `equator` draws the equator thick in `equatorColor`; `stretch` tints each band by how much the projection stretches it (1 / cos lat), the Mercator stretch made visible (v-20261204-11) |
| `Drift`, `countriesIn`, `driftPoint` | a plate: several countries turned together over the globe by one shared rotation (`from` → `to` along a great circle as `k` goes 0 → 1), keeping their places on the plate, with shadow, ink coast and an optional glowing `edge`; hide the same names on the `WorldMap`. `countriesIn(lon, lat)` lists the countries whose middle lies in a box, for a plate's names; `driftPoint(p, from, to, k)` is where a point riding the plate ends up (a pin that moves with it) (v-20261204-12) |
| `REGIONS`, `region(name)` | a region Natural Earth keeps inside a country, cut out by where its polygons lie ("Alaska"); works wherever a country name does (`colors`, `only`, `Lift`, `Slide`) and is drawn over its whole country (v-20261206-11); "canadian arctic islands", "prince edward island" and "newfoundland island" for Canada growing piece by piece (v-20261222-11) |
| `useAt()` | [lon, lat] → [x, y] on the current map, to stand a character or a sign on a place |
| `MapWater` (`water.tsx`) | water that moves (owner, 2026-11-25): a sea, flood or lake spreading over `area` ([lon, lat] ring) or a country `name` from `from` as `k` goes 0 → 1: a wavy front with a rolling foam line and spray, a shallow band, ripples drifting on deep water, waves lapping the new shore once full; pass `t` (`m.t`). Works inside `WorldMap` and `IndiaMap` |
| `RisingWater` (`water.tsx`) | the water rising seen side on at a person's height (owner, 2026-12-06): houses, a tree, a lamp post and a tide post; as `k` goes 0 → 1 the water climbs the walls with a foaming, rolling surface, a crate and a ball float up and bob, bubbles rise from the doors, the lamp flickers out. The cut-in after a map line that says the sea rises or rolls over a place: the map says where, the street says how deep (`x`, `y`, `w`, `h`, `k`, `t`, `seed`; `WaterSheet` in Root shows it) |
| `TexturedTerritory` (`texture.tsx`) | a country or region when it is first named (study rule `textured-country-fill`): a semi-transparent coloured `pattern` ("hatch", "dots", "cross") inside its border over a faint tint, a glowing perimeter that draws round from frame `at` over `dur` and pulses once as it closes, then breathes; `hit` pulses again, `out` fades; `name` (inside the map; `detail` as the map's) or a path `d` |
| `CountPop` (`countpop.tsx`) | a spoken count (study rule `animated-country-counter`): a bold counter in the middle of the frame that steps to the next of `values` (params.fig) on each spoken word in `hits` and punches to 1.2x, settling in 8 frames; `label` under it, `from` before the first hit. Pair each step with the thing counted appearing on the map |
| `DateFlyIn` (`studied.tsx`) | a spoken year (study rule `kinetic-date-fly-in`): the year (params.fig) flies down from the top edge in oversized type over 10 frames, motion-blurred with two ghosts, lands with a squash on its word; `sub` a small line under it, `out` fades it |
| `IconPop` (`studied.tsx`) | a named thing appears on its word (study rule `word-triggered-icon-pop`): `children` (drawn round 0,0) pop 0 → 105% over 6 frames and settle to 100% with a ring flash at `x`,`y`; one per named thing |
| `Magnifier` (`studied.tsx`) | a small place made readable (study rule `magnifying-glass-callout`): wrap the map layer; a glass opens at `lens` on the word showing `focus` at `zoom` (1.5), the map outside blurs and dims; rim, glint, handle |
| `ShareBadge` (`studied.tsx`) | a share of land (study rule `percentage-stat-badge`): a dot on the territory at `at`, a leader line out to `to`, the share (params.fig) popping in bold white with a drop shadow, `label` under it |
| `ActionObject` (`studied.tsx`) | a political act done to the land (study rule `symbolic-metaphor-icon`): `kind` "knife" slides along `path` cutting a red-and-white line (a partition), "rifle" travels it with a dotted trail (an invasion); once, for the act the story turns on |
| `RegionFill` (`studied.tsx`) | who held or took a region (study rule `territory-fill-anim`): `name` (world), `state` (India) or `d` fills with `color` to 80% over 12 frames on its word while its border strokes and swells |
| `PortraitPop` (`studied2.tsx`) | a historical figure named in the line (study rule `leader-portrait-pop`): a round vignette frame slides in at a top corner (`side`) on their word with their `name` on a plaque; `children` is the figure (a cast head, a licensed photo head, a silhouette); two face each other for "X and Y"; a real person never speaks |
| `CageDrop` (`studied2.tsx`) | an arrest, imprisonment or overthrow (study rule `character-cage-drop`): a cage (or `kind` "bars") drops from above onto a character at `x`, feet at `y`, with an easing bounce, dust and a shake on impact; `out` lifts it |
| `FlagFill` (`studied2.tsx`) | who holds the land (study rule `flag-map-fill`): inside `WorldMap`, a country's border draws on in ~6 frames, then its flag (`flag`, default its own) pops in clipped to its shape with a drop shadow, lifting off the map |
| `Breakout` (`studied2.tsx`) | an empire or union breaking up (study rule `map-breakout-burst`): inside `WorldMap`, its parts (`names`) pop 10% bigger and fly outward from the group's middle with radial burst lines; pair with a camera pull-out |
| `IconGrid` (`studied2.tsx`) | a count pictured (study rule `multi-icon-fill`): `n` icons (`children`) spawn one a frame, row by row in `cols`, until the grid shows the comparison; `n` is computed by code, the figure on a sign; `highlight` rings one |
| `MapRoute` (`map.tsx`) | also the study rule `route-path-animation`: troops or a message travelling, a dashed or solid route drawn on with `mover` (an icon) riding its tip |
| `MapWhip`, `whip()` (`whip.tsx`) | the whip between distant places (study rule `map-whip-transition`): around frame `at` a high-speed horizontal pan blur, speed streaks and a quick ~15% zoom out and back in; `children` may be `(k, z) => …` to drive the camera with the whip's eased `k` (`zoomOn="map"` on a vintage map: multiply the map's `scale` by `z`); `cut` slides the old place out and the new one in |
| `CountUpBig` (`countup.tsx`) | a precise large quantity said aloud (study rule `rapid-number-countup`): the figure (params.fig, its unit kept) counts up fast from zero from `start` and lands exactly on its spoken word (`land`), punching to 1.15x with a glow; ghost copies trail it while it rolls; `label` under it; fits `maxW` (820). One per Short, for the story's one big quantity, paired with the thing counted |
| `Antipode`, `antipodeAt` (`antipode.tsx`) | a country flipped to the other side of the Earth: as `k` goes 0 → 1 every point of its outline turns 180° in longitude and folds through the equator, landing on its antipode (lon + 180, −lat) where the map draws it at its true place; `ghost` leaves the home outline dashed, `flag` fills it upright, `hit` flashes its edge, `out` fades it (v-20261212-12) |
| `MapMaker`, `Quill`, `sheetGrid`, `nibAt`, `reach` (`mapmaker.tsx`) | a map maker at work (owner, 2026-12-04, on v-20261204-11's crude sheet and triangle quill): a parchment sheet drops in rolled on frame `at` and unrolls from a travelling roll (shadow, ink border, settle), then a feather `Quill` inks each of `lines` (`d` or `pts`, each its own `at`/`dur`, so each lands on a word), the nib riding the stroke with an ink blot, lifting and gliding between lines; `sheetGrid` makes a timed grid; `children(nib)` draws a hand under the quill: `<Char armR={reach(x, y, s, nib.grip)} />`; `out` rolls it up |

Country names are Natural Earth's ("Chile", "Gambia", "Bosnia and Herz."). Borders are as controlled; a
video about a disputed border follows that country's official map or uses `hide`. `MapSheet` (Root) is a
test reel: `npx remotion still src/index.ts MapSheet out.png --frame=105` (`--frame=320` for `MapWater`, `--frame=400` for the globe).

## `cast.tsx`

`Char` is a person: feet at (`x`, `y`), `s` pixels per body unit (about 2.8 units tall). `who` picks a
cast member's colours (rohan, priya, sharma); `face` (neutral, happy, grin, smirk, shock, worried, sad,
angry), `look`, `armL`/`armR` as [upper, fore] degrees (0 down, 90 out, 180 up, negative across the
body), `sit`, `back`, `tilt`, `phone`, `holdR`/`holdL` (draw something in the hand), `talk` (mouth open
0..1; `talkAt` drives it from the words), `blink`, `sweat`, `glasses`, `moustache`, `light`, and `photo`
(a real person's cut-out head from `remotion/public/real`, bobblehead; they never speak).

## Contract

A directed beat's file default-exports `React.FC<SceneProps>`, imports only the kit (see
`generator/prompts/director.md`), types no figure (it reads `p.beat.params.fig`), and is a pure function
of `p.frame` and the beat (`renderer/remotion.py` `custom_problems` checks it).

## `tech/` (tech channel, dark look, 2026-11-18)

Dark interface pieces for `how-tech-and-ai-actually-work-chips-ai-p`: near-black base, one amber accent,
condensed numerals (`Num`; Poppins squeezed until an OFL condensed face is added, `theme.tsx`). Inside a
`Stage`, every piece takes `m` (`motion(p)`), its words and figures as props (figures from `params.fig`) and
its moments as frames (`m.at("word")`); sizes follow the frame (`useUnit`), so they work in 1080×1920 and 1920×1080.

| Piece | What it draws |
|---|---|
| `CardDeck` | interface cards built one per spoken item (`on`), the named one (`hi`, `hiAt`) in the accent, the rest dim |
| `ChapterCard` | a long video's chapter: outlined number, accent rule, title word by word |
| `LineChart` | a line from `series` (Python's numbers) that draws `from` → `to`, the `endLabel` figure landing on the end point |
| `EquivChain` | icon = figure → a line draws to a familiar thing (`links`, `on`), the camera trucking along |
| `LitDoc` | a page where only sentence `lit` is lit at `litAt`, an optional highlighter pass, a `SourceChip` |
| `Icon` | line icons: chip, gpu, server, bolt, home, car, phone, bulb, cloud, doc, water, plane, city, brain |

Test reel: `TechFlatDemo` / `TechFlatDemoLong` (`tech/Demo.tsx`).

## `polar.tsx` (the South Pole, 2026-11-28, v-20261128-11)

On `WorldMap kind="polar"` (azimuthal equal-area looking down on the South Pole; `lon0` is the meridian pointing up,
`center` + `scale` frame it, the sea fills the frame):

| Piece | What it draws |
|---|---|
| `ClaimSlice` | a claim wedge from the pole out to `edge` (60°S) between meridians `from` → `to` (east, may pass 180), swept open with `k`, clipped to Antarctica's ice (`land`), `stripes` (an angle) so overlapping claims show each other, `glow`, `lift` |
| `LatRing` | a ring along a latitude (the treaty's 60°S line), drawn on with `k`, dashed |
| `PlantedFlag` | a flag on its pole at [lon, lat], dropping in with `k`, the cloth fluttering with `t` |
| `Station` | a research station hut on stilts with a dish and a blinking lamp, popping in with `k` |

Flags added for it: New Zealand, Soviet Union (a 1959 signer).

## Nature and weather (`nature.tsx`, owner 2026-11-30)

A bird, a plant, a storm or a breaking wave is never a single stroke, a green ball or grey balls (owner, on
v-20261130-12: "it looks very basic"). Use `Seabird` / `Flock` (flap, glide, `land` 0..1 folds the wings and drops
the legs), `Sprout` (grows on `k`, leaves unfurl, optional `flower`), `Tuft` (grass), `StormCloud` (`rain`, `bolt`),
`Rain` (or `snow`), `Breaker` (`crash` 0..1: swell, curl, crash with spray and foam) and `Debris` (chunks off a
cliff, splashing). `NatureSheet` in `Root.tsx` shows them all for stills.

## Every thing has a whole life (owner, 2026-12-04)

"Some moments are animated fantastically but other are not." Every piece of the kit now enters with weight, acts on
its word, idles and leaves, by default, in every video old and new (`life.tsx`):

- `Stage` provides the story clock (`useClock()`), and `m.pop()` records each spring's age, so a plain
  `k={m.pop(f)}` already lands with a squash, a ring and a settle.
- Optional on the kit's pieces (`MapPin`, `MapLabel`, `Tag`, `Display`, and the new ones below): `hit={m.at("word")}`
  (a punch, a hop, a ring on the spoken word), `out={m.at("word")}` (an anticipation dip, then away), `idle`.
- `<Alive x y k hit out idle seed ring shadow>` gives the same life to your own shapes (x, y = where it rests).
- New pieces: `Stamp` (slams, squashes, shakes, dust), `Ring` (a pen-stroke circle that overshoots its start, then
  breathes), `FlowArrow` (grows, then chevrons flow along it; lunges on `hit`), `Sign` (drops, thuds, rocks on its
  post), `Ticker` (Display's layout; digits roll like an odometer from `from` to `value` at `at`). `FlagArt` waves and
  unfurls (`k`); `MapRoute` has a glowing head.
- `life(t, fps, {k, enter, hit, out, idle, seed})` returns the numbers (scale, squash, dy, rot, opacity, ring, shake)
  for anything else.

## The line's event is the picture (moments.tsx)

A map line that says what happens to land or sea draws that event: `Join`, `Collide`, `Squeeze`, `Rift`, `Flood`,
`Enclose`, `DropOn`, `RouteBreak` (`moments.tsx`, `momentsMore.tsx`, geometry in `momentsGeo.ts`). `MOMENT_VERBS`
lists the spoken stems each serves; `renderer/life.py` reads it, and `generator.run lint` fails a new map beat whose
line says one of them but draws a stand-in (a glow, a recolour, a label, a circle, a stamp). A piece you add to the
kit gets the same life: an entrance with weight, a reaction on `hit`, idle life, an exit on `out`.

## `balance.tsx` (a balance scale, 2026-12-16, v-20261216-62)

| Piece | What it draws |
|---|---|
| `Balance` | a brass balance: a beam tipped by `tilt` (degrees, + = right pan down) with a swing on `hit`, two pans on chains each holding a heap of people dots (`left`, `right` counts from params; `kl`/`kr` 0..1 pour them in; `rightColors` splits the right heap into coloured parts), `labelL`/`labelR` under the pans |
| `panAt(x, y, w, tilt, side)` | a pan's screen point, for things that fly into it |

## `space.tsx` (spacecraft, 2026-12-07, v-20261207-11)

| Piece | What it draws |
|---|---|
| `Spacecraft` | a cargo capsule (cone, heat shield, panel stub) nose along `angle`; `burn` 0..1 grows a flickering plasma trail (`trail` lengths) |
| `SpaceStation` | the space station from above: truss, four pairs of solar wings that glint, modules; `heat` 0..1 reddens it with a re-entry trail; `crew` two waving figures |
| `Wreck` | a sunken `capsule`, `module` or `panel` on the sea floor, tinted by `depth`, settling in as `k` goes 0 → 1 |
| `Bubbles` | bubbles rising from a point on the story clock |
| `Splash` | a splash crown and foam rings as `p` goes 0 → 1 |
| `Submarine` | a small submarine surfacing (`k`), its hatch opening (`hatch`) |
| `Moon` | the Moon full face (2026-12-16, v-20261216-61): grey disc of radius `r`, maria, seeded craters with rim light, limb darkening, a halo that breathes with `t` and flashes on `glow`; `k` fades it in |
| `Starfield` | seeded twinkling stars over a `w` x `h` box (`t` twinkles, `k` fades in) |

## `mechanism.tsx` (study rule, 2026-12-08)

`MechanismMacro` is an extreme close-up of a switch's insides in macro, with shallow depth of field: sharp metal
contacts, a soft housing edge in front and bokeh behind. On the click word (`click` 0 → 1) the metal rocker arm turns
on its pivot, the coil spring under it compresses and the contact snaps shut with a spark (`mechanismPose`, in
`mechanismGeo.ts`). Use it when a line explains how the inside of a switch, lock, relay or button works. Stills are in
the `MechanismSheet` composition.

## `physics.tsx` (map experiments, 2026-12-08; for map_experiment only)

Opt-in pieces for the geography channel's `map_experiment` Shorts ("Can countries roll down a hill?", "Are capitals
perfectly balanced?"); no other format imports them, and nothing else in the kit changed. Python simulates
(`renderer/physics/sim.py`, maths `kind: "physics"`): each country a rigid cut-out of its Natural Earth outline, a
fixed-step seeded solver; the beat's `params.sim` (`"@roll.track"`) carries the shapes and every frame's pose, and
`params.simAt` the story frame the experiment starts on (`params.simStart` names the event; it runs on across later
beats). Results reach the screen only as figures (`{roll_rank_1}`, `{roll_distance_chile}`, `{bal_dir_france}`) via
`params.fig`. Frame it close: the camera follows the leading countries (`followCam`), big shapes and labels; a wide
shot only briefly for the start line or the result.

| Piece | What it draws (for map_experiment only) |
|---|---|
| `simOf(p)`, `poseAt`, `tiltAt`, `crossFrame`, `progressAt`, `bodyOf` | the track and the experiment's frame now; a body's pose or tilt between samples; when it crosses the bottom; how far along its run it is |
| `rollLens(s, cx, cy, px, py)`, `followCam(track, f, {names, lag, minX, maxX})`, `groundY` | sim units to pixels; a camera that trails the leader |
| `Hill` | sky, sun, parallax far hills, the slope and flat in grass over soil, tufts, the start gate |
| `FinishLine` | a chequered banner on posts at the bottom (`label` a word), `flash` rings it as a country crosses |
| `Cutout` | a country's cut-out at a pose: shadow, fill, ink edge, its flag clipped inside, an upright name `Tag`; `ghost` |
| `RollRace` | every body on the hill: `focus` ones solid, the rest dashed ghosts (each rolled alone on the same hill) |
| `Leaderboard` | a hanging scoreboard: rows slide into the live order, each `figs` string (Python's) counting up as its country travels |
| `StopTag` | a tag stamped on a country that stops short of the bottom (`text`: a word or a figure) |
| `PinPlate`, `plateFrame` | a country as a plate on a pin at its capital, seen from above at `elev`°, camera turned `az`°: tips to the sim's tilt; the pin, edge, shadow, flag, a star on the capital, `com` its centre of mass; `plateFrame` frames it close |
| `TipArrow` | an arrow over the plate from the capital toward where it tips, `label` (e.g. `{bal_dir_france}`) on its head |

`PhysicsSheet` (Root) is a test reel (`python -m renderer.physics.demo` writes its data):
`npx remotion still src/index.ts PhysicsSheet out.png --frame=120` (`--frame=340` / `430` for the plates).

## New-format map pieces (2026-12-08): opt-in, one format each

Owner, 2026-12-08: these are used **only in the format each is marked for**, never change the existing look, and are
designed for **close shots** (the camera on a region, labels and flags big). A whole-world frame is only a brief
establishing or payoff moment. Nothing here changes `WorldMap` or any older piece. All inside a `WorldMap` unless noted.

| Piece | What it draws | For |
|---|---|---|
| `landNeighbours`, `colourMap`, `stuckAt` (`colouring.ts`) | map colouring from the Natural Earth topology: which countries share a land border (shared arcs, 50m), a colouring in at most `n` colours with no two neighbours alike (backtracking, deterministic; `fixed` pins colours), and the plain "next free crayon" run that returns where it jams and who blocks it; a beat paints the result with `WorldMap` `colors` (v-20261223-11) |
| `landCountries`, `colourMapDsatur` (`colouring.ts`) | every country with a land neighbour (minus `skip`, disputed areas left plain; a country's detached pieces are one name and share its colour), and a whole-world colouring in at most `n` colours found in DSatur order (fast where `colourMap`'s fixed order stalls; deterministic, `fixed` pins colours; null when none exists) (v-20261228-11) |
| `SlideRing`, `ringAt` (`slidering.tsx`) | a piece of land the country table lacks (a state or province: New South Wales, New Mexico) given as a simplified [lon, lat] `ring`, carried along the great circle to `to` as `k` goes 0 → 1 at true shape and size (like `Slide`), `lift`, `fill`, `flag` clipped inside, `label`, `ghost`; inside a `WorldMap`. Also REGIONS `western new guinea` (Indonesia's half of the island) and the Wales and Scotland flags (v-20261223-12) |
| `Choropleth` (`choropleth.tsx`) | every country of a table filled by its bin's colour, swept in on `k` (`sweep` west/east/north/south or a point), `focus` + `dim` to pick some out, `hit`, `out`; frame it on one region | your_country only |
| `Legend` | the table's bins (or categories) with Python's labels on a card, rows dropping in on `k`, `hi` a row | your_country only |
| `FindYours`, `findYoursCamera`, `REGION_TOUR`, `regionOf` | the find-yours map as close regional shots (North and South America, Europe, Africa, West and South Asia, East Asia, Oceania; `establish` adds a brief whole world at each end), each region's `callouts` popping up with flag, name and value while the camera holds | your_country only |
| `Callout` | a card on a stem: the country's flag, short name and value (`text` from the table) | your_country only |
| `ClaimZone`, `ClaimPill`, `DISPUTED` (`claims.tsx`) | a disputed area with every side's claim hatched in its colour at its own angle, dashed edges, "CLAIMED BY X" pills stacked above it; `area` = a Natural Earth disputed area (`data/disputed.json`, ids/names, `admin`, `claimedBy`) or a country, or a claim's own `poly` / `line` ([lon, lat] from the script: a sea claim, an EEZ edge); specks of islands get a ring (`halo`); frame it tight | war_contested only |
| `Base` (`military.tsx`) | a base: fenced pad, runway, hangar, turning radar dish, flag on a mast; `label`; no weapons | war_contested, war_map_decides, war_empires |
| `NoFlyZone` | a hatched red circle of `km` round `center` (or a `poly`), marching dashed rim, crossed-plane badge, `label` | war_contested, war_map_decides |
| `Fleet`, `Ship` | ships in line astern sailing a great-circle route (`MapRoute` under them), wakes, `label` | war_contested, war_map_decides, war_empires |
| `Front` | an alternate-history line moving from `from` to `to` ([lon, lat] lines), the ground it sweeps shaded, teeth pointing its way; no people | war_alt_history only |
| `Union` (`union.tsx`) | several modern countries as one empire: one fill, no inner borders, ink outside; grows name by name on `k` (or `at` frames), `label`, `trace`, `lift`, `pattern="hatch"` | war_empires, war_alt_history, maps_through_time, map_history (long) |
| `YearSlider`, `sliderAt` | a slider with a notch per stop and a knob that slides on each stop's frame, an odometer year counter (`Ticker`) over it; years from params; `sliderAt(stops, t)` drives a `Union` | maps_through_time, war_empires, war_alt_history, map_history (long) |
| `Cutout`, `shapeOf` (`shapes.tsx`) | a country's outline as a paper cut-out (shadow, paper edge, `flag`), lifted off its map (inside a `WorldMap`) or dropped in, flown to x, y, `size`, `rot` (`sx` -1 mirrors) | shape_play only |
| `Assemble` | cut-outs flying in one by one into a figure (`pieces` from params), `hi` glows one | shape_play only |
| `OutlineTrace` | a country alone on a ruled page, outline traced on, then filled, name under it (no map needed) | shape_play only |
| `CircleFit` | a country with its equal-area circle drawn round (land outside glowing), roundness `text` from params on a tag (no map needed) | shape_play only |
| `FlagPair` (`flagplay.tsx`) | two flags big, stacked (or side by side), swinging in, each difference ringed on its word (`diffs`, frame-relative) (no map needed) | flag_lookalikes only |
| `ContinentPodium` | each continent's winner filled, its flag on it, a badge (continent, name, value from params) on a stem, on its word; move the camera continent to continent | every_continent only |

**Per-country data** comes from the script, never a .tsx: a script's `tables` (`[{name, label, unit, as_of, source, url,
values: {country: number | word}, bins?}]`, Natural Earth names) is pulled into a beat with `"@table.<name>"`;
`renderer/timeline/tables.py` adds each country's shown `text`, quantile `bins` with code-made labels, `cats` and `rank`,
and the table's source joins the "Data: …" line. Test reels (Root): `ChoroplethSheet` (`--frame=60`, `125`, `220`, `405`),
`ClaimsSheet` (`60`, `170`, `260`), `MilitarySheet` (`100`, `230`), `UnionSheet` (`40`, `100`, `175`), `ShapesSheet`
(`58`, `115`, `150`, `178`, `235`), `FlagPlaySheet` (`80`, `170`). Disputed areas: Natural Earth (public domain),
`scripts/build_disputed_areas.py`; the Israeli-Palestinian areas are left out (the channel never draws religious or ethnic
conflict maps).

## Long-video map pieces (2026-12-08): the geography channel's long formats, 1920 × 1080

Owner, 2026-12-08: the geography channel starts **long videos** (4-6 min) in three formats. Same look as the Shorts (the
camera close on the place, big labels, flags); a whole-world frame only briefly, to establish or for the payoff. Each
piece below is opt-in for the format it is marked for; nothing in `WorldMap` or a Short piece changed its look.

**The older pieces in the long frame.** Every 2026-12-08 piece above was checked at 1920 × 1080 (`LongKitSheet` in
Root: `--frame=60`, `250`, `400`, `500`, `590`, `680`, `770`, `860`). Fixed additively, Short numbers unchanged: where a
card, pill or badge may sit now comes from `labelZone(w, h)` (`zone.ts`: a Short keeps 50 px left, 110 px right for the
buttons, 140 px top and above its captions at 340 px from the bottom, exactly as before; a long frame keeps 50 px each
side and stays above its captions at `LONG_CAPTION_TOP`). `ClaimZone`/`ClaimPill`, `ContinentPodium` and the military
boards read the frame from the `Stage` when `frame` isn't passed (outside a Stage: 1080 × 1920, as before); a long
frame also keeps military boards above the captions. `Callout` takes `cardX` (a column of cards); `FindYours` in a long
frame puts the legend top left and the callouts in a column down the right, and `findYoursCamera(k, stops, establish,
w, h)` holds each region in the frame's height. `WorldMap names` in a long frame writes names anywhere above the
captions (a Short still keeps them out of its top bar, buttons and captions). `FrameSize` (kit) gives a test reel
outside a `Stage` its frame.

| Piece | What it draws | For |
|---|---|---|
| `Eliminate` (`eliminate.tsx`) | the game board inside a `WorldMap`: every country of `field` painted `fill` (or `fills[name]`); each of `rounds` (`{ at, out, dur, order }`) takes its losers on its frame, rippling across the map in `order` ("west" first by default) over `dur` frames: `style` "crack" (cracks run out from the middle with a flash, then it drops away tipping and shrinking, an impact ring where it stood), "drop" or "fade"; where a loser was the map shows `sea` with a dashed `ghost` of its outline (it is gone from the map); `hi` (the last survivors) glows them; `hit` flashes every survivor once | elimination_round (long) |
| `RoundSign` | the round's rule on a sign hanging on two chains in the scene: a coloured tab (`round`, "ROUND 3") over a cream board (`rule`, from the script; a figure in it only from params.fig); swings down on `k`, rocks to a stop; on `hit` (the rule's word) a highlighter sweeps under the rule and the board jolts; `out`. At least 44 px | elimination_round (long) |
| `SurvivorBoard` | the survivors counter: a scoreboard on chains, `label` over an odometer (`Ticker`) that rolls through `steps` (`{ at, value }`, each value a string from params.fig) and jolts on each change | elimination_round (long) |
| `SurvivorPlate` | a survivor's plate (flag, name, optional `text` from params) on a stem from its main piece's middle (Norway's mainland, not Svalbard), kept in the frame and above the captions | elimination_round (long) |
| `fitView(names, w, h, {pad, kind, main})`, `lerpView(a, b, k)`, `outFrames`, `mainPiece`, `mainCentroid` | the camera's last move onto the survivors: a `center` + `scale` that frames their main pieces clear of the captions, and an eased log-scale move between two framings; when each loser starts to go | elimination_round (long) |
| `SizedBy` (`sizedby.tsx`) | "the world sized by ___": each country of a table (`data` = `"@table.<name>"`) scaled about its own middle (a far island group about its own) so its map area follows its share of the table's total, as `k` goes 0 → 1 (biggest changes first, `stagger`); its true place emptied to `sea` under a dashed ghost; warm growers, cool shrinkers (`color` "change") or one `fill`; growers drawn over shrinkers; `only` limits it to a region; `labels` (names from params) get plates (flag, short name, ▲/▼ and the table's `text`), kept apart from each other, in the frame and above the captions, with a stem when moved off their country. A resize in place, not a contiguous cartogram: neighbours may overlap | world_rule (long) |
| `SizedWorld`, `borderFactors`, `mainPoint` (`bordersize.tsx`) | the whole map sized by a table in one pass, each country on its own clock: `k(name)` 0..1 true size → sized, `gone(name)` 0..1 a zero-value country trembling, spinning down and leaving a splash and a dashed hole, `hop`, `shake`, `flags`, `mood`. Use it instead of several `SizedBy` layers (a later layer paints sea over an earlier one) (L-20261225-11) | world_rule (long) |
| `LandBorder` (`bordersize.tsx`) | only the borders a country shares (never its coast) as a red rope laid along the line, from the 50m topology; `withName` for one neighbour. Never round a country whose border is disputed | world_rule (long) |
| `SeaMarks` (`bordersize.tsx`) | small waves fixed to the open sea and rolling, about one every `gap` px at any scale, so a wide sea is never a flat sheet; draw it first inside the `WorldMap` | any wide map |
| `sizeFactors(data, cap)`, `biggestMovers(factors, n, among)` | each country's linear scale (√(value share ÷ land share), land measured from the map's outlines; capped at 12× / ÷12, only microstates reach it) — geometry, never shown; `factors` from params replaces it when Python supplies them; the `n` biggest movers either way | world_rule (long) |
| `Realm` (`history.tsx`) | a state at a date: today's countries in `names` (or `REGIONS`) plus `add` rings minus `cut` rings ([lon, lat] from params), one fill (or `pattern` "hatch"), no line inside, an ink outline round the outside only (cut edges included); paints in from `from` on `k`; `shift` ([dx, dy] px) eases the halves of a split apart; `lift`, `label`/`labelAt`, `hit`, `out`; `within` (a [lon, lat] ring) keeps only the part inside it, so one purchase or cession is cut out of today's country (v-20261214-12) | map_history (long), maps_through_time |
| `BorderShift` | a border moving across the land from the `from` line to the `to` line ([lon, lat], same direction) as `k` goes 0 → 1; the ground it passes over takes `color` (the gaining side), on `land` only (never the sea); a map-border line (ink with a dashed light core); a `label` pill (a year or treaty from params) at its middle on the gaining side or at `labelAt` | map_history (long) |
| `SplitLine` | a new border cut across a state (a partition, a treaty line): `via` drawn on with a glowing tip, red dashes over ink, kept on `land` | map_history (long) |
| `ringFeature(ring)` | a [lon, lat] ring as a polygon the map draws, wound the way d3 expects whichever way it was given | map_history (long) |

`Union` and `YearSlider` (above) also serve map_history: a merge is a `Union` growing name by name, the year a
`YearSlider`.

**Where the numbers come from.** Who is in the game, who goes out in which round, how many are left, every value on a
plate and every year are params (Python's results from the script's sourced `tables` and facts, shown strings from
`params.fig`); the pieces only draw them. The rings and lines of a map-history beat come from the script's sources
through the director's params, never typed in a .tsx.

**Historical borders: no dataset (licence).** The free historical-borders dataset made for this,
aourednik/historical-basemaps, is **GPL-3.0** (its `LICENSE`, checked 2026-12-08) and its README says it was collected
from diverse sources, some only via the Wayback Machine, and is work in progress to be checked against other sources.
CLAUDE.md allows only public domain, CC0, CC BY or CC BY-SA assets, so it is not shipped. Borders are drawn from Natural
Earth's current countries (public domain) plus the director's per-video rings and lines (merges and splits of today's
states, a moving line, a region's fill), which covers most "how X got its shape" stories. A story that needs many
historical provinces would need Natural Earth's admin-1 states (public domain; not installed here) built like
`data/india.json`.

**Faces on places (`faces.tsx`, 2026-12-12; owner, from the long-video study).** A country gets a face that reacts to what
happens to it, our own drawing (the cast's ink, eyes and brows), never another channel's. `ShapeFace` (x, y, s, mood, look,
k, hit, out, seed) draws a face anywhere; `CountryFace` (name, mood, size, at, ...) puts one on a country's main piece inside a
`WorldMap` and draws nothing when the country is too small to carry it; `faceSpot` gives any feature's middle and size;
`moodAt(t, [{at, mood}])` picks a mood from spoken-word frames; `moodForFactor(f)` maps a size factor to a mood. Moods:
neutral, happy, grin, proud, worried, sad, cry, shock, angry, dizzy. Options on the long pieces: `<Eliminate faces />`
(losers sweat in the second before their round, shock as they crack, cry as they fall; survivors in `hi` are proud),
`<SizedBy faces />` (growers grin, shrinkers frown by `moodForFactor`), `<Realm face="shock" />` (the director sets the
mood on words with `moodAt`). A face is pure and has no text, so the layout probe skips it.

**Tiny places: `Magnifier` (`studied.tsx`).** A microstate or island too small to read at the shot's scale (Vatican, Fiji at
the date line) goes in a `Magnifier` inset on its word, with its name and a figure from `params.fig`. Long videos use it.

**The HUD is the platform's** (`structure.progress`, `params.hud`, `renderer/templates/long_story/README.md`): top-right
(x >= 1260, y <= 200) and the name card bottom-left (x <= 760, y 750-890) of a 1920 x 1080 beat are not yours; keep a beat's
own text and pieces out of them.

Test reels (Root, 1920 × 1080): `EliminationSheet` (`--frame=70`, `130`, `185`, `290`, `350`), `SizedBySheet` (`55`,
`115`, `220`), `HistorySheet` (`30`, `90`, `140`, `215`, `290`), `LongKitSheet` (above). Each draws a sample caption
band (`sheets/longBand.tsx`) so a still shows whether labels clear the captions.

## `house.tsx` (an American house cut open, 2026-12-26, v-20261226-91, How Your House Works)

| Piece | What it draws |
|---|---|
| `Pipe` | a pipe along a polyline (ink casing, wall, shine), the water inside filled from `k0` to `k` of its length, white dashes flowing while `flow` > 0, `glow` lights the water |
| `ToiletCut`, `toiletGeo` | a gravity toilet sliced in half, side view, one joined thing: the tank bolted on the bowl casting's rear deck (gasket between), a channel from the tank's hole through the deck to the rim that fills while `flap` is open, tank with fill valve, overflow tube, chain, lever and red flapper (`flap`, `handle`), the bowl's water (`bowl`, 0.55 at rest), the S-shaped trapway behind the bowl climbing to its crest and falling to the floor outlet (`trap`/`trapFrom` fill, `flow`, `air` bubbles, `glowBend`), rim jets (`rim`); `toiletGeo` gives the crest, sump, tank, flap, handle and outlet points |
| `HouseCut`, `houseGeo` | a two-story house cut open like a dollhouse: pitched roof, attic rafters, siding cut to the studs, a floor with joists (`floorOpen`), bathroom, bedroom, kitchen, living room, slab and footing; `hideToilet` leaves the bathroom's toilet and sink to the beat; `houseGeo` gives the floors, the stack's x, the drain, stack and vent polylines and `roofAt(x)` |
| `Soil` | the ground in section: dark topsoil with fine roots (`roots` false leaves them out), wavy clay and stony layers, specks, shaded stones, a grass edge with tufts, `wet` darkens it, `water` (a y) a water table with a wavy top and drifting glints |
| `Underground` | what is buried in a `Soil` of the same `x`, `y`, `w`, for a beat that is underground (since 2026-12-29 How Your House Works draws soil only in such a beat: no soil strip under a room, `home/README.md`); each optional, depths in px below the surface: `root` {`at` 0..1, `depth`, `spread`, `k` grown}, `main` {`depth`, `k`, `flow`} a level water main, `sewer` {`depth` at the high end, `to` "right" or "left" it falls toward, `joint` 0..1, `k`, `flow`}, `gas` {`depth`}, `gravel` {`depth`, `h`} (under the sewer when there is one) |
| `LevelGauge` | a vertical gauge standing at (`x`, `y`): level `k` 0..1 against a danger mark `limit`, red past it; `label` and `figure` from `params.fig`, `side` of the figure's plate, `size` (44). Older videos only: since 2026-12-29 How Your House Works shows what is at stake on a real thing in the scene (`home/stakes.tsx`: `Thermometer`, `WallClock`, `DialGauge` on a fitting), never a gauge floating in the picture |
| `StreetCut` | a street in section: asphalt, lane marks, curb, a manhole cover |
| `Clarifier` | a treatment plant's round settling tank seen at an angle, its bridge arm turning, rings drifting |
| `Bubbles`, `SoundRings`, `segDash`, `polyPath`, `specks` | rising air bubbles in an area; three arcs spreading (a gurgle); a dasharray for stretches of a path; a rounded polyline; a speck texture as one path |

## `pool.tsx` (an in-ground pool cut open, 2026-12-26, v-20261226-92, How Your House Works)

| Piece | What it draws |
|---|---|
| `poolGeo` | a concrete pool shell's outer and inner outline (shallow end, slope, deep end) from its lawn corner, length and depths, and the floor valve's point |
| `PoolHole` | the cavity in the soil the shell sits in, with groundwater in it from a y (`water`) |
| `PoolCut` | the shell cut open: concrete with its stones and rebar dots, shaded plaster, water that darkens with depth, `crack` 0..1 a crack from the deep-end floor up the slope, tile band, coping, a ladder, the water inside (`water` 0..1, rippling), the one-way relief valve in the deep-end floor (`valve` 0..1 open, `inflow` bubbles, `stuck` jammed, `glowValve`), lifted `lift` px and rocked `tilt` degrees |
| `Rowboat` | a rowboat bobbing on a strip of lake (the floating comparison) |

## `frame.tsx` (a wood-frame wall and house, 2026-12-29, v-20261229-91, How Your House Works)

| Piece | What it draws |
|---|---|
| `StudWall` | one stud wall in section from the room side: bottom plate, doubled top plate, `n` studs with grain; `rack` px racks it into a parallelogram (wind), `bend` 0..1 the corner nails bending; `sheath` 0..1 plywood sheets laid from the left (seams, grain, a maker stamp), `nails` 0..1 nail heads down each covered stud, `brace` 0..1 the sheet's two taut diagonals; `drywall` 0..1 the drywall on the room side, curling off from the top as it falls; `insul` 0..1 pink batts in the bays, `wire` 0..1 a cable through holes in the studs to an outlet box; `lit` 0..1 a light sweeping the studs |
| `FrameHouse` | a two-story house as its bare frame on slab and footing: stud walls with window and door openings (headers, sills), the second floor's joists, rafters to a ridge; `rise` 0..1 builds it from the slab up, `skin` 0..1 plywood sheathing from the bottom up, `finish` 0..1 siding and shingles, `rack` px the walls lean, `lit` a light sweep, `glow` the whole frame lit as one box |
| `WindStreaks` | wind streaks blowing in from the left over an area, `k` strength, moving with `t` |
| `SlantGauge` | a dial whose needle swings with `k` (-1..1), red past `limit`, its `label` on the plate |

## `power.tsx` (power from the pole to the lamp, 2026-12-29, v-20261229-92, How Your House Works)

| Piece | What it draws |
|---|---|
| `Wire`, `wirePoint`, `Pulse` | a sagging wire between two points (`glow` lights it with current moving along); a point at `p` along it; a glowing yellow pulse |
| `PowerPole`, `poleGeo` | a wooden distribution pole: grain, crossarm, insulators, three top wires off both sides (`live`), the transformer can on its bracket with its lead from a top wire and its bushing (`hum`); `poleGeo` gives the top, the wires, the can's box, its tap and the drop wire's start |
| `TransformerCut` | the can cut open, big: oil, the iron core as a square ring of stacked sheets, the big coil of many thin turns and the small coil of few thick ones on its two legs with a gap between (`gap` darkens it), `primary`/`secondary` current running round each, `magnet` the iron lit blue with rings throbbing out of it (`reach`) |
| `Meter` | the electric meter on the siding: dome, dials, its turning disc (`spin`) |
| `BreakerPanel` | a breaker panel, door open: two bus bars (`live`), rows of breakers and cables leaving the top that light as `fan` 0..1 goes up, `door` shuts it |
| `WallSwitch` | a wall switch, toggle `on` 0..1; `cut` shows the contact inside swinging shut with a spark |
| `CeilingLamp` | a ceiling lamp on its cord, `on` 0..1 lights the room |
| `WireCut`, `wireDot` | a copper wire cut open lengthwise: jacket, copper, a grid of round electrons each rocking `amp` px about its own spot, `wave` 0..1 the push's bright front along it (`waveK`), `ring` one dot ringed, `pin` a pin on its spot, `lit` the copper warmed; `wireDot` gives a dot's position |

## `home/` (the room first, then the wall opens, 2026-12-29, How Your House Works)

The channel's look since the owner's note "like technical visualization rather than interestingly visual": the place as
people know it, lit for its hour, a person acting in it, the cut-open as an event on a spoken word, the harm at the
room's size, no diagram symbols. Pieces, props and the conventions a new room follows: `home/README.md`. Lab pilot:
`channels/_labs/house-pilot/` (its beat code was not committed); a shipped Short on the kit: `remotion/src/videos/v-20261229-91/`.
