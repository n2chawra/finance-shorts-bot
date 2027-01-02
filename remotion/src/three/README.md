# The 3D kit (`remotion/src/three/`)

Real 3D for the tech channel (`channels/how-tech-and-ai-actually-work-chips-ai-p/`): Branch-Education-style
cutaways and dives, and 3D character skits. Built on `@remotion/three` (`ThreeCanvas`) + `three` 0.178 +
`@react-three/fiber` 8 + `@react-three/drei` 9 + `@react-three/postprocessing` 2 (the React 18 line;
Remotion 4.0.536).

Everything is a pure function of the frame: no clocks, no `useFrame` deltas, no `Math.random`
(seeded `random()` only), no network (no HDRI, fonts or models fetched), effects without history
between frames. The same frame renders the same pixels in any order (checked: 7 frames of
`Tech3DDemo2` rendered in two orders and sessions are pixel-identical).

Demos: `Tech3DDemo` (12 s: zoom, explode, cutaway, signals, character) and `Tech3DDemo2` (15 s:
the sample-1 kit: look pass, hero models, word-timed camera, places, figures, overlays, scale tools,
look morph). Stills in `channels/how-tech-and-ai-actually-work-chips-ai-p/samples/3d-demo/`.

## Render

WebGL needs a GL backend in headless Chrome:

```bash
npx remotion still src/index.ts Tech3DDemo2 out.png --frame=100 --gl=angle
npx remotion render src/index.ts Tech3DDemo2 out.mp4 --gl=angle --concurrency=4
```

`--gl=angle` uses the GPU (Windows/macOS); on a Linux box with no GPU (the cloud routines) use
`--gl=swangle` (software, much slower with the look pass on).

Measured on the owner's PC (GPU, `--gl=angle`, 1080×1920):

| | full render (concurrency 4, bundle included) | per frame | one still |
|---|---|---|---|
| `Tech3DDemo` (look pass on) | 360 frames in 2 m 17 s (before the look pass) | ~0.4 s | 2–4 s |
| `Tech3DDemo2` | 450 frames in 3 m 52 s | ~0.45 s (≈1.8 s per tab) | 2–5 s (12 s for the first, compiling shaders) |

**Pipeline wiring** (done): `scripts/render.ts` passes `chromiumOptions: { gl }` from `--gl` or
`REMOTION_GL` (set by `renderer/remotion.py` for a video whose own code imports this kit), and
`HOOK_IMPORTS` allows `"../../three/"`. Its `HOOK_BANNED` list bans `useFrame` in beat files; that is
fine (beats never need it, the kit does it inside).

## Thumbnails (`Thumb3D.tsx`, `../compositions/LongThumb3D.tsx`; 2026-11-20)

A long video's thumbnail can be a 3D scene: the spec says `"layout": "custom", "engine": "3d"` and the
video's own `Thumb3D.tsx` default-exports the scene (no camera moves, frame 0). LongThumb3D (1280×720)
mounts it in one `<Stage3D look="thumb">` and lays the 2D parts over it from the spec (`words` in
`studio/thumbType.tsx` `StackWords`: Anton, stacked left, one `*starred*` word yellow, a soft shadow, caps
≥ 11% of the height; `arrow`, `ring`, `badge`, `loupe`). `scripts/render.ts thumbnail` picks LongThumb3D
for `engine: "3d"` and turns WebGL on by itself (`angle`, `swangle` on Linux).

- `look="thumb"` (`THUMB_LOOK`): warm key, a strong cool rim and a warm kicker from behind (the
  warm/cool split), no fill (the shadow side falls to black), a dim environment, the void backdrop,
  bloom 1.35 from luminance 0.62, depth of field 5, vignette 0.72, no motion blur. Explicit props win.
- `<ThumbCamera target dist yaw pitch fov shift range/>`: a close 3/4 view that puts the focus on the
  target; `shift` 0.3–0.4 pushes the subject centre-right so the words sit left.
- `<Loupe x y r from>`: a magnifier, a second small stage in a ringed circle with a leader (a second
  WebGL context; one per thumbnail).

Demos (one still each, `--gl=angle`, 30–90 s on the PC with a cold bundle): `Thumb3DDemoInside` (P1),
`Thumb3DDemoHero` (P2), `Thumb3DDemoScale` (P3 with a loupe). Stills in
`channels/how-tech-and-ai-actually-work-chips-ai-p/samples/thumb3d/`.

## The disaster kit (`disaster/`, disasters channel; 2026-11-20)

Made for Disaster Desk, deleted 2026-12-26 (build spec: its
`style-study/2026-11-20-references.md` §3, §8, §9). Import from `../three` like the rest.

- **Looks** (`look.tsx`): `<DisasterStage look="nightGrid | blueprint | clay | chalk | storm | crossSection">`
  wraps Stage3D with the look's backdrop, floor, fog, lights and look pass, and gives every piece a
  painter (`useDLook().paint(role, colour)`): Clay Studio / Engineer's Cross-Section turn every role into
  warm clay with one accent (`clayMat()`: matte, sheen, a cheap sky-facing AO term). `RAMP` /
  `rampColor()`: grey → amber → red; red always means the failure.
- **Vehicles** (`Vehicles.tsx`): `Jet` (length, sweep, `engines` underWing / rear / tri, `perWing`, `tail`
  conventional / T, windows, girth, `span`, livery, gear; nose +x; `jetTailplaneAt()` gives the hinge). One
  `jetDims()` holds every proportion: drooped nose and upswept tail cone, a swept tapered fin on the
  top centreline with a rudder line, the stabiliser at its foot or (T) on its tip, airfoil-section
  wings thinning to the tip, root and belly fairings, nacelles with intake lip, fan, spinner and
  exhaust cone, cockpit glazing and window rows laid on the skin, a painted cheat line. `Train`
  + `Track` (power car `nose` loco / highSpeed / cab, n carriages, bogies with turning wheels, pantograph,
  per-car `poses` for a derailment), `Ship` (`hull` ferry / cargo / liner, decks, funnels, seeded
  containers, `bowDoors` 0–1 as clamshell or visor; waterline y=0, bow +x): a flared bow with an upright
  door face, a sheer line, painted deck, boot top and band; rounded deck houses with window rows, bridge
  wings, mast, lifeboats, a capped funnel.
- **Motor** (`Motor.tsx`, 2026-12-01, for v-20261201-21): `BrushedMotor` (an old brushed DC motor cut open along x: red/blue field magnets, the armature's copper windings turning at `spin`, the copper commutator ring at `BRUSHED.commX`, carbon brushes on springs above and below; `coils`, `current`, `wear` shortens the brushes, `sparks` throws `Sparks3D` at the contacts, `hot`), `BrushlessMotor` (a ring of still copper coils on iron teeth, a two-pole magnet on the shaft whose north points at `angle` (the same measure as `coilAngle(i)`), a fan on the +x end, a round circuit board with its chip at the -x end wired to every coil; `coil(i)`, `wire(i)`, `chip`, `blur` spins magnet and fan to discs, `see`), `coilAhead`, `StickVac` (a generic cordless stick vacuum, the motor housing at the origin, `see` x-rays it; children ride inside), `MotorLine` (a conveyor of small motors gliding by `shift`), `LabScale`, `HairDryer`, `Toothbrush` (`open` splits them on a glowing line). Illustrations, not to scale.
- **Battery** (`Battery.tsx`, 2026-12-03, for v-20261203-24): `Cell` (a cylinder cell, axis up, base at y = 0, `CELL` proportions r 0.5 × h 1.74 like a 46 × 80 can: `open` cuts a quarter wedge out of the front so the rolled layers show as rings on the cut faces and the top, `lift` raises the cap, `tab` lights the single tab, `tabless` swaps it for a ring of folded foil flaps lit by `edge`, `hot` glows the roll orange, `band`), `JellyStrip` (the cell's strip unrolled `len` along +x from its roll, three thin layers, `tabless` bares a copper edge along the top lit by `edge`, `hot`), `EVChassis` (a skateboard EV: wheels turning at `spin`, frame rails, a `cols` × `rows` tray of cells lit by `lit(i)`, `lift` raises the pack, an x-ray body shell faded by `see`) and `HEAT`. Illustrations, not to scale.
- **Subsea** (`Subsea.tsx`, 2026-12-01, for v-20261201-22): `SeaFloor` (dark sand with seeded rocks), `SubseaCable` (a cable on the seabed along x with light pulses running in a seam on top; `pulse`, `speed`, `fade(x)` dims them along the run), `Repeater` (a steel seabed repeater spliced into the cable; `see` opens its side on the amplifier board, `boost` flashes it), `LaserBox` (a shore-station laser transmitter, `on`), `GlassFibre` (a bare fibre with `flashes` {x, k} travelling along it), `CallBoard` (a telephone exchange board of call lamps, `lit` share), `FibreBundle` (a modern cable cut open, `pairs` fibre pairs lit by `lit(i)`, `open` slides the layers back). Illustrations, not to scale.
- **Codes** (`Codes.tsx`, 2026-12-02, for v-20261202-22): `QRCode3D` (a QR-like plate of raised modules facing +z, `size` across: three finder squares, timing rows and seeded data, not a real encoding; `finders` glows the corner squares amber, `data` lights the data cyan, `reveal` draws the modules on, `explode` lifts finders, timing and data onto three layers toward the viewer, `damage` soils a patch up to `damageShare` of the area, `scan` sweeps a red line, `ratio` lights the row through the top-left finder's middle), `qrCells`, `qrFinderAt(k)`, `Barcode3D` (seeded bars on a white label, `lit`, `reveal`) and `GoBoard` (a 19×19 board in the x-z plane, `stones` 0..1 places a seeded game's stones in turn, `glowGrid`). Illustrations, not to scale.
- **Cargo** (`Cargo.tsx`, 2026-12-02, for v-20261202-21): `Container` (a 40-foot box on y = 0, length along x, `BOX` dims: corrugated sides, rails, doors with lock rods, eight `CornerCasting`s with oval holes; `lit`, `edge`, `corners`), `CornerCasting`, `Twistlock` (a flange with an elongated cone above and below and a handle; `turn` 0..1 turns the cones a quarter so they hook in the oval holes, `lit`), `CellGuides` (angle-bar rails at the corners of a `cols` × `rows` slot grid, `lit`, `slot` + `slotLit`), `HatchCover` (ribbed lid that slides shut on `close`), `LashingRod` (rod `a`→`b` drawing in on `k`, a turnbuckle near `b` turning on `spin`, `lit`), `ContainerShip` (the cargo `Ship` hull with tall instanced deck stacks from `shipBoxes(L, tiers, seed)`; `hot(b, i)` tints a box amber, `corners` lights a point at every box corner, `hideAbove`) and `QuayCrane` (legs, boom, trolley and spreader at `trolley`/`drop`). Illustrations, not to scale.
- **SensorShift** (`SensorShift.tsx`, 2026-12-20, for v-20261220-21): `IPhonePro` (an iPhone Pro upright, back and camera bump toward +z, `IP` proportions; `tilt` [rx, rz] shakes it, `see` x-rays the bump and shows the main sensor on its stage, `shift` slides that sensor, `sensorLit`, `screen`; `ipWideLens()`, `ipSensor()`), `PhoneHand` (a clay hand holding it from below, fingers round the right edge onto the back), `SensorChip` (ceramic carrier, gold frame, glowing pixel area, faces +z), `CameraModule` (a camera module cut open side-on, light from +y: lens barrel with four glass elements over a sensor on a floating stage; `kind` "sensor" slides the sensor by `shift`, "lens" swings the barrel on springs; `coils` glows the coil motors, `lit`, `dim`), `GyroChip` (a gyroscope package, `see` x-rays the lid, `rock` turns the tiny mass, `lit`), `NightStreet` (lamp posts and lit windows, `on`), `LightBeam`, `LightSpot` (a light spot with a smeared `trail`), `PhotoCard` (a night photo card, `blur` stretches its lights into streaks) and `Hair3D`. Illustrations, not to scale.
- **Litho** (`Litho.tsx`, 2026-12-20, for v-20261220-22): an EUV lithography scanner cut open side-on (`LITHO` layout: `maskY`, `waferY`, `track`, `euv` colour): `ReticleStage` (rails along x, a carriage at `x` with the mask; `lit` glows its pattern, `slit` narrows a slit of violet light across it so only that strip glows, `shake`, `blur`), `MirrorColumn` (`MIRRORS`, curved mirrors zig-zagging down; `lit(i)`, `beam` draws the light bouncing down, `narrow`), `WaferStage` (granite base, a table at `x` with a wafer; `printed` grows a stripe on the current chip, `chips` lights the share done, `shake`, `stop` red ring), `ChipGrid` (a wafer's chips from above, printed back and forth), `ScannerHousing` (white panels round the cut) and `GDial` (a dial gauge whose needle swings up on `k`). Illustrations, not to scale.
- **Frames** (`Frames.tsx`, 2026-12-01, for v-20261201-23): `PixelFrame` (a picture of `res` × `res` instanced pixel tiles painted by `paint(u, v)`, unlit true colours like a screen; `gen(i, j)` tints a tile cyan as AI-made, `gap`, `frame`), `raceScene` (the little racing picture: sky, hills, road, a red car at `car`), `MotionField` (motion arrows over a picture from `vec(u, v)`, drawing on with `k`) and `Monitor` (a gaming monitor; children on its screen). Illustrations, not to scale.
- **Rotorcraft** (`Rotorcraft.tsx`, 2026-11-23): `Helicopter` (an S-76-shaped twin: drooped nose, tall cabin with big windows, roof engine fairing, four-blade main rotor, slim boom, swept fin, stabiliser, tail rotor on the left; `length`, `rotor`/`tail` blade angles, `blur` 0..1 to a spinning disc, `livery` body/band/belly/glass/rotor, `lights`, `wrap.body|rotor|tail`; nose +x, origin at the mast foot) and `Hills` (seeded rolling hill country with dry-grass tops, green gullies and chaparral bushes; `size`, `height`, `scale`, `ridge` along x at z = 0, `colors`; `hillHeight(x, z, opts)` gives the same surface in JS).
- **Earth dam** (`Earth.tsx`, 2026-12-02, for v-20261202-42): `EarthDam` (an earth-fill embankment along z across a canyon, upstream face with rip-rap toward -x, downstream face toward +x, crest road with edge posts; built in slices so `breach` 0..1 sags the crest round `EARTH_DAM.BREACH_Z` and opens a widening gap; `hot` lights the leak), `EARTH_DAM` (its proportions), `earthFaceX` / `earthFacePt` / `EARTH_FACE_TILT` (put a hole, a jet or a bulldozer on the downstream face), `Canyon` (seeded canyon terrain: sandy river bed along x, rock walls past |z| > 6, sagebrush rims; `canyonHeight(x, z)`) and `CanyonBrush` (sagebrush clumps on the rims). Illustrations, not to scale.
- **Refuse dam** (`Refuse.tsx`, 2026-12-15, for v-20261215-41): `RefuseDam` (a black coal-waste embankment along z across a hollow, pond upstream -x, downstream face +x; slices so `breach` 0..1 sags and opens the crest round `REFUSE_DAM.BREACH_Z`, `slump` 0..1 pushes the lower downstream face out over the sludge, `hot` tints its foot amber, `fail` reds the crest), `REFUSE_DAM`, `refuseFaceX`, `HollowLand` (an Appalachian hollow: floor, steep walls past |z| > 7 with bare trees, the floor dropping from x = 16 to the creek valley at y = -6; `hollowHeight(x, z)`, `hollowFloor(x)`), `SludgeFlat` (glossy grey sludge at the foot, rippling, `heave` shoves a ridge out) and `OverflowPipe` (one thin steel pipe through the crest at `z`, `trickle`, `lit`), `FloodRibbon` (a smooth flood surface down the hollow). Illustrations, not to scale.
- **Structures** (`Structures.tsx`): `GirderBridge`, `TrussBridge` (spans, piers wall / columns),
  `Dam` (gravity / arch, `level` of the reservoir; a seeded valley terrain that frames a 9:16 shot
  from downstream; above 1 a streaming sheet pours over the crest and down the face, spray at the toe), `Building` (floors, bays,
  skin frame / glass / atrium, hung `walkways`), `Ride` (arm or coaster segment), `Member` (a strut a→b).
- **Coaster** (`Coaster.tsx`, 2026-12-07, for v-20261207-41): `CoasterTrack` (twin tubular rails, a spine, cross-ties and support columns along `points` in the x-y plane, z drift allowed so a loop exits beside its entry; `hot` {u, k} lights a stretch), `coasterCurve` / `coasterPose(curve, u)` (a car's position and quaternion: x along the track, y the track's up, inside a loop), `CoasterCar` (a moulded two-row car with lap bars, chassis and four wheel sets, each a plate with four bolts and a bracket carrying the road wheel on top of the rail, the upstop under it and the guide wheel at the side; `part` picks the story's set, `hot` ramps it, `loose` rattles it and backs its bolts out, `drop` lets it fall away), `COASTER` (gauge, rail, car size) and `MallAtrium` (a glass-roofed mall hall: tiled floor, two levels of lit shopfronts with a balcony rail, side walls, roof truss and glazing, round concrete `pillars`; `lights`). Illustrations, not to scale.
- **SuspensionBridge** (`Suspension.tsx`, 2026-11-24, for v-20261124-41 Tacoma Narrows): two lattice-braced steel towers, parabolic main cables, hangers per deck segment, anchorages and side spans; the main span is `segments` deck pieces whose height and roll follow `deckPose(s, {twist, bounce, waves, phase})` (the one-node torsional twist, the galloping wave), `girder` "plate" (solid side plates) or "truss" (open stiffening truss), `hot` paints the rolling parts along the ramp, `gap` + `fall` drop a stretch of deck (its hangers go), `sway` swings the stubs, `cars` puts cars on the deck. `DeckSection` is one slice of deck for close shots.
- **Every hero has `wrap` hooks** on the part that fails (`wrap.tailplane`, `wrapSpan[1]`,
  `wrapWalkway[4]`, `wrapArm`, `wrap[i]` per carriage…): put a `Failure3D` there.
- **Failure3D** (`Failure3D.tsx`): `stress` 0–1 recolours the part along the ramp (all of it, or a `hot`
  spot with `hotRadius`), glowing into bloom with a pulse near 1; `mode` + `progress`: `hinge` (pivot,
  axis, angle), `buckle` (sags and kinks between `span` x0..x1 in the vertex shader; plain boxes are
  re-tessellated automatically, other geometry needs its own segments), `shear` / `tear` (a `cut` plane
  splits the part with clipping planes; the far side slides and drops or peels about the cut; each cut
  face shows a solid cap a shade darker, lit as the cut plane). A buckled part's shadow bends with it.
  `debris`: seeded slow-motion pieces and amber sparks to a floor, `kind` metal (thin bent panels,
  metallic sheen) or concrete (sawn lumps with rebar stubs). Parts only, never people.
- **People** (`People.tsx`, owner 2026-11-22: "only showing death counts is not enough. Make that scenes. Don't
  make it very cruel or bloody"): `Crowd3D` (seeded clay figures without faces on an `area`; `mood` stand /
  dance / lookUp; `scatterAt` + `from`: everyone turns and hurries away from the failing part; `goneAt` fades
  them out for the empty floor after a cut) and `Rescuers` (hi-vis figures with head lamps that walk in on
  `enterAt` and bend over the debris). The failure never touches a figure on screen: dip to dust or black
  before contact, then show the aftermath with rescuers and lights.
- **Path3D** (`Path3D.tsx`): samples `{t, x,y,z}` or `{t, lat,lon,alt}` (+ `geo` projection) → a tube
  coloured by `v` on the ramp, a drop curtain to the ground, a dashed ground trace, `events` as Label3D
  callouts that write on as the head passes, a `marker` (a Jet) carried along with `bank`, and a `gap`
  so the tube doesn't run through it. `buildPath` + `pathPose(path, t)` put a camera or model on it.
- **Space** (`Space.tsx`, 2026-11-29, for v-20261129-41): `Planet` (a lit sphere with a seeded surface painted once per seed: rust plains, dark highlands, craters, a canyon, a polar cap; Mars by default, `colors` for another; `spin`, `tilt`), `Atmosphere` (a fresnel haze shell, additive; `thickness` share of the radius, `k` brightness), `Starfield` (seeded stars on a far sphere, a few twinkling with `t`) and `Orbiter` (a Mars-orbiter-shaped probe about 1 unit tall: gold-foil bus, one long solar wing along +x, high-gain dish, main engine bell under it; `fire[i]` puffs the four `ORBITER_THRUSTERS`, `engine` lights the bell, `heat` walks wing and bus along the ramp, `breakup` tears the wing off with foil and sparks); `TrackTube` / `TrackDots` / `trackCurve` (a glowing tube that draws on along points, `solid` for a flat unlit colour that keeps its hue; or glowing dashes for a planned path).
- **Shuttle** (`Shuttle.tsx`, 2026-12-08, for v-20261208-41): `ShuttleStack` (the launch stack along +y: `ShuttleTank` with its ogive nose, feed line and foam ramp `ramp`/`rampHot`, two `ShuttleBooster`s with plumes, the orbiter in front at `SHUTTLE_ORB_Z`, belly toward the tank, and a billowing exhaust trail), `ShuttleOrbiter` (nose +y, top +z, left wing -x: fuselage, black belly and chin, windows, `bay` opens the payload doors on a module, double-delta wings whose leading edge is 22 grey carbon panels per side, `panelHot(i)` / `panelOut(i)` light or slide one on the left wing, `heat`, fin, OMS pods, `engines` plumes), `shuttlePanelLocal(i)` / `shuttlePanelWorld(i)`, `FoamBlock`, `FoamBurst` (white foam powder and carbon chips), `AirStreaks`, `EarthGlobe` (a painted globe with clouds and an air rim), `ReentryPlasma` (glow sheets streaming back from the nose and edges, `leftHot`), `GunRange` (a test hall: floor, wall lights, a long gas gun on stands at `GUN_RANGE`, its breech and pressure tank, `puff`, the steel test frame at `GUN_PANEL_AT`) and `CarbonPanel` (a curved leading-edge panel facing the gun, `hole` opens a jagged hole, `hot`, `shake`). Illustrations, not to scale.
- **DeckTruss** (`DeckTruss.tsx`, 2026-12-08, for v-20261208-42): `DeckTrussBridge` (a steel deck-truss highway bridge along x over a river: two Warren trusses with verticals at z = ±`DECK_TRUSS.TZ`, a concrete deck with eight lanes, median and lane lines, gusset plates at every node; `hotNode` + `hot` light one node's plates on the ramp, `bow` bends them, `tear` cracks them red; cars moving in the lanes by `f`, `carsStop`; gravel heaps, a loader and cones in the two closed lanes at `pilesAt` with `piles`; `drop` lowers the main span between the piers at ±`DECK_TRUSS.PIER` into the river, `splash`), `DECK_LANES`, `RiverBanks` (river with ripples, banks, bluffs, trees, a far skyline) and `GussetJoint` (one joint close up: chord, diagonals and vertical between two riveted plates; `hot`, `bow`, `tear`, `load` arrows). Illustrations, not to scale.
- **Jackscrew** (`Jackscrew.tsx`, 2026-12-09, for v-20261209-41): `Jackscrew` (an MD-80-family stabiliser trim jackscrew close up: a vertical steel Acme screw from a gearbox and two motors up through a bronze nut in its gimbal to the stabiliser's front spar; `turn` spins it, `travel` moves it and tilts the stabiliser about its rear hinge, `grease` coats the threads amber, `wear` thins the nut's thread, `hot` walks the nut along the ramp, `strip` shears the last thread off as metal curls, `pull` lifts the screw out and swings the stabiliser leading-edge up, `cut` opens the nut's front quarter, `stab`) and `JACKSCREW` (its proportions). Illustration, not to scale.
- **Freight** (`Freight.tsx`, 2026-12-14, for v-20261214-42): `FreightTrain` (a North American freight train on the kit's `Track`, front at x = 0 toward +x: `kinds` from the front, "loco" road diesel, "hopper" covered hopper, "tank" tank car with a red placard, "box" boxcar; three-piece trucks; `poses` derail any vehicle; `travelled` turns the wheels; `hot` {car, k, drop} lights the bearing on that car's rear truck's leading axle amber → red with sparks and a glow, `drop` lets the axle fall), `HotBearing`, `HotboxDetector` (trackside scanners and a cabinet with a lamp; `scan` flashes the beams, `alarm` the lamp), `FREIGHT`, `freightCarX`, `freightHotX`. Illustrations, not to scale.
- **Falcon** (`Falcon.tsx`, 2026-12-14, for v-20261214-41): `FalconNine` (a two-stage Falcon 9 with a Dragon cargo capsule along +y, engines at y = 0: white first stage with nine bells, stowed legs and grid fins, black interstage, white second stage whose oxygen-tank band `hot` lights amber → red and `vent` jets vapour, the Dragon's trunk and capsule; `engines` plume and smoke trail; `burst` 0..1 bursts the upper stage into a white cloud and fragments, puts out the plume and splits the first stage, while the Dragon flies free, tumbling, `dragonFree` adds distance), `FALCON` (its proportions) and `falconTankTop()`. Illustration, not to scale.
- **CarCarrier** (`CarCarrier.tsx`, 2026-12-09, for v-20261209-42): `CarCarrier` (a pure car and truck carrier: tall slab-sided white hull with a bluff rounded bow, dark red bottom, plate seams, vent rows and side doors, bridge across the bow, funnel casing aft, stern ramp, a green weather deck; bow +x, waterline y = 0; `heel` rolls it (+ to starboard), `see` fades the starboard side to show ten car decks of seeded cars and the double-bottom ballast tanks, `ballast` fills them, `ballastHot` reds them, `hole` + `sparks` cut a ring in the bottom plating near the stern) and `CAR_CARRIER` (its proportions). Illustration, not to scale.
- **Lake** (`Lake.tsx`, 2026-12-10, for v-20261210-41): `Whirlpool` (a lake surface of radius `LAKE.R` in the x-z plane; `funnel` 0..1 sinks a vortex at the centre, `swirl` 0..1 draws spiral foam turning in faster near the middle with `frame`; `lakeSurface(r, funnel)` gives the same height in JS), `LakeBed` (the mud bowl, `crater` 0..1 opens a crater at the centre), `Shore` (a ring of low ground with seeded cypress and live oaks), `DrillRig` (a land-style rig on a barge: lattice derrick, drawworks house, mud tanks, drill string turning on `spin`, `tilt`, work `lights`), `Barge` (rake-ended deck barge, `load`), `CrewBoat` (open boat with hard-hatted figures, `crew`) and `Waterfall` (a falling sheet with scrolling streaks and spray, `at`, `height`, `width`, `rotY`). Illustrations, not to scale.
- **Tower** (`Tower.tsx`, 2026-12-10, for v-20261210-42): `SteelTower` (a steel-framed high-rise under construction on y = 0: columns, beams and concrete decks per storey, the lower `clad` storeys clad with windows, a tower crane; `hotFloor` + `hot` walk one floor's beams along the ramp, `collapse` 0..1 sags then pancakes every floor from `failFloor` up onto the floors below with debris and dust), `towerFloorY(f)` and `BoltedJoint` (a W column with a beam framing in through a shear tab and `bolts` bolts; `hot`, `shear` snaps the bolts and drops the beam, `load` arrows, `hit` punches the bolts on a word). Illustrations, not to scale.
- **Windscreen** (`Windscreen.tsx`, 2026-12-11, for v-20261211-41): `WindscreenFrame` (an airliner windscreen close up facing +z: a curved panel of nose skin round the opening, the frame lip, the glass laid over it from outside, a ring of `bolts` through its edge, the dark cockpit behind; `lit` lights that many bolts amber in order round the ring, `bulge` pushes the glass out as the shafts pull from their threads, `blow` throws the glass and bolts off, `hot` glows the frame, `push` cabin-pressure arrows), `windscreenBolts(n)`, `WINDSCREEN`, and `PaneBlowout` (on a whole `Jet`: the pane from `jetCockpitPane(props, side)` glows on `hot`, leaves and tumbles back on `blow`, papers stream from the dark hole). `jetCockpitPane` (in `Vehicles.tsx`) gives a Jet's windscreen pane position, orientation, normal and size. Illustrations, not to scale.
- **Skin** (`Skin.tsx`, 2026-12-06, for v-20261206-41): `SkinCut` (clips a box-shaped hole, x0..x1 above `yAbove`, optional z range, in world space out of every mesh inside, e.g. a `Jet`, inside faces drawn; `open` false keeps it whole; keep the hero unrotated at the origin) and `SkinPanel` (the strip of cylinder skin over the hole, `half` radians each side of the top: lifts about its rear edge on `peel`, tumbles back and up and is gone at `fly` 1, `stress` walks it along the ramp). Illustrations, not to scale.
- **Atmos3D** (`Atmos3D.tsx`): `CloudDeck` (noise sheet + soft sprite puffs lit from above, drifting), `Ocean` (faceted
  vertex-shader waves; `oceanHeight` / `oceanTilt` give the same surface in JS so a ship floats and
  rolls on it), `Smoke` (sprites on a fixed life cycle, optional fire-light `glow` at the base), `Rain`.

Demo: `Disaster3DDemo` (12 s, one look per scene: jet tailplane hinge on a path over clouds, a
girder bridge buckling, a ferry listing with bow doors open in rain, a dam filling).
- **HonestyTag** (`HonestyTag.tsx`): the channel's wording (`HONESTY_TAGS`, from channel.json
  `look.honestyTags`: "3D reconstruction · not actual footage" …), Courier Prime, top left; pass it in
  the stage's `overlay`. Quiet fine print: drawn at 65% of `size`, see-through plate, `data-probe="skip"`;
  a reconstruction tag fades after `hold` s (default 2.5) unless `until` is given.

Weak so far: the ocean is faceted (flat-shaded), labels don't follow a sag, the Label3D leader can
overshoot its box, cap shading assumes closed meshes.

## How a director codes a beat

One video = one `<Stage3D>`, one `<Sequence layout="none">` per beat inside it (one WebGL context;
only the live beat is mounted, so every beat can sit at the origin and keep crisp shadows).

1. **The stage** — `<Stage3D backdrop="void" floor="reflect" bloom dof blur fog overlay>`:
   - `backdrop`: `void` (near-black navy, the research's base), `dark`, `light`, or a gradient.
   - `floor`: `true` (shadows only), `"reflect"` (dark glossy blurred mirror + faint grid), or an object.
   - A place with parts below y = 0 (a lens focus, a detector, a sunken tank): the floor hides them, so
     lower it with `floor={{ y: -2, reflect: true, grid: true }}` (floor, shadows, grid and mirror all move to `y`),
     or `floor={false}` and the place's own floor plane (tech-long-3d-below-floor, L-20261201-21).
   - A dark place (night sky, space, a bare hall) reads as an empty frame to the craft gate: add
     `<Motes f={f} spec={{ c, r0, r1, size }}/>` (soft glowing specks round the place) and, for skies,
     `<StarDome/>` (`Atmos.tsx`, lifted from L-20261123-21, which passed the gate once every place had them),
     plus surface detail on walls and floors, and frame the camera on things, not sky.
   - the look pass (on by default): `bloom` (only parts brighter than white glow: emissive > ~1,
     `glow()` materials, LEDs, pulses), `dof` (bokeh size; put the focus with `<Focus at range/>` in
     the beat, no Focus = all sharp), `blur` (motion blur from the camera's own speed), `vignette`,
     ACES tone mapping. `fog: { near, far }` for places.
   - `overlay`: DOM over the 3D (tags, lower thirds, pills, badges; below).
2. **The camera on the words** — `direct(p.beat.events, shots)` → `<Camera3D keys/>`
   (`Director.ts`). Each shot starts on a word: `hold`, `cut`, `push` / `pullback`, `dive` (3–10×
   closer in ~1 s, hard ease, it streaks), `orbit`, `crane`, `fly` (a smooth path through points,
   looking ahead), and `cuts` (one hard cut per listed word: a list read out). A move without a
   start continues from where the camera is. Lower level: `moves.*` keyframe builders and
   `cameraPose`. Motion blur follows automatically (never across a cut).
   For a directed beat's `params.camera` (sizes on words, on named anchors) use `wordCamera(events, cams,
   anchors)`: it moves on each word, lands within `PARK_AFTER` frames and then **parks** until the next word (owner,
   2026-12-02: "too much screen is moving while explanation is going on"); never a camera that creeps under a line.
3. **Places** — `<Place3D kind="studio" | "serverHall" | "cleanRoom" | "desk"/>`: dark sets built
   around their origin, lit by glowing panels and a few lights; pair with `fog`.
4. **Things** — `Proc.tsx` (blocks, boards with routed traces/vias/pads and SMD parts, chip packages
   with brushed lids and caps, dies with a seeded floorplan that can glow, pins, FinFET, wires,
   glass, a phone and its parts) and `Hero.tsx` (`GPUCard` with spinning fans, fin stack, board,
   VRAM and an `open` explode; `Wafer` of iridescent dies with `pick` and `waferDieAt`;
   `ServerRack` with blinking LEDs; `LogicBoard` with stacked SoC, RF shields, connectors).
   Materials `mat(preset)`: `clay`, `glossy`, `brushed`, `silicon` (iridescent), `gold`, `copper`,
   `glass`…; `xray(color)` (fresnel see-through shell); `glow(color)` (blooms). Detail textures in
   `textures.ts` (`pcbTexture`, `dieTexture`), drawn from a seed.
5. **Moves of the things** — `ScaleZoom` (nested dive; streaks with blur), `Explode`, `Cutaway`,
   `SignalPath`, `LookMorph` (cues `textured → wire → clay → xray`, a glowing wipe between looks).
6. **Scale** — `InstancedField` (thousands of transistors / cells in one draw call: reveal from the
   centre, a travelling glow wave, `pick` cells; `fieldCellAt`), `ScaleCompare` (your thing beside a
   coin / card / hair / rice grain / person / blood cell at true relative size; `needsNotToScale`
   says when to add the tag), `<ScaleBadge>` overlay.
7. **Pointing at the answer** — `Pointer3D` (arrow lands, bobs, ring pulse), `Highlight` (wrap a
   thing: it tints and pulses amber), `ScanDome` (wire dome, sweeping band, radar rings).
8. **Words and figures** — `Label3D` (leader line + label, fixed screen size, kept inside the safe
   frame), `FigLabel3D` (a figure counting up on a thing; billboard or painted on a surface),
   `Bracket3D` (dimension bracket with its figure); overlays `LowerThird` (long videos),
   `TopPill` (Shorts), `Tag` (`recreation` "3D RECREATION", `illustration`, `notToScale`; `corner` bottomLeft, topLeft or topRight: a long video with chapter signs at the top left puts it top right, tech-long-badge-vs-sign).
   **Every figure is a string from `p.beat.params.fig`** (Python formats it); the kit only counts it
   up (`countText`). `renderer/remotion.py` fails a beat file with a typed figure.
8b. **Air** — `Aero.tsx` (2026-11-26): `Airfoil` (a NACA 4-digit wing section extruded along z, flow
   toward +x, `aoa` tilts it nose-up), `foilSurface`, `streamlines(ys, {aoa, lift})` (flow lines that follow the
   section, rise ahead and bend down behind it with the tilt; an illustration, tag it so), `alongLine`/`lineU`
   (a parcel riding a line), `GlowLine` (a polyline that draws on, dashed and flowing), `PaperPlane`.
8c. **Show it working** — `Operation.tsx` (2026-11-28, owner note on L-20261127-21: "I have to hear things
   properly to understand rather than seeing"; director.md rule 13): `Operation3D` (input → the part that acts
   → output in one frame: `from`, `at`, `to`, frames `inAt` / `actAt` / `outAt`; the input travels in and is
   swallowed, `machine(act)` draws the part with `act` 0→1→0 on the verb, the output springs out and stays, a
   faint `ghost` of the input stays where it began, a track joins them), `Press3D` (a ready `machine`), and
   `GearTrain` (gears that push each other in order: each `r` and the `angle` from the one before; the next
   turns the other way at the teeth ratio, tooth in gap, `gearPoses` gives the same in JS; `hot` glows the one
   the line names). Demo `Operation3DDemo`. Use them on every line that says something acts on something.
8d. **Faces** — `Face3D.tsx` (2026-11-29, owner note on v-20261129-22 Face ID: "the face animation is very
   bad"; director.md rule 14): `Bust3D` (a sculpted head and shoulders, face toward +z: eye sockets, brow, a
   nose with bridge, tip and nostrils, cheekbones, lips, chin, short hair, brows, ears; eyeballs with irises
   that `look`, lids that blink from a seed or close with `eyes`; `turn`, `nod`, breathing, `lit` tints the
   skin; children ride in the head's space), `bustSkin(u, v)` (the same skin in JS), `bustDots(step, seed)`
   (dots on the face with their depth, 0 = the nose tip), `FaceMap3D` (the face as a wire depth map drawing on
   from the forehead), `Dots3D` (round point clouds; a bare `pointsMaterial` draws squares) and `Marker3D`.
   Demo `Face3DDemo`.
8e. **Maglev** — `Maglev.tsx` (2026-11-30, for v-20261130-21): `MaglevTrain` (an SCMaglev-style train, nose tip at
   x = 0 toward +x: a long duck-bill nose, white body with a blue band and lit windows; `cars`, `lift` 0..1 floats it
   up by `MAGLEV.rise`, `gear` 1→0 folds the rubber tyres up into the body, `spin` turns them, `ghost` turns the body
   to an x-ray shell, `magnets` glows the superconducting magnet boxes on the bogie sides, `body={false}` draws only the bogies), `Guideway` (the U-shaped
   concrete trough: floor slab, two walls with figure-eight levitation loops and square propulsion coils on the inner
   faces as instanced rings; `lev(x)` glows a levitation coil, `pole(x)` lights a propulsion coil red north / blue
   south; `see` turns the wall faces to glass (the wall behind goes dark so the coils read), `open` leaves the near wall out for a side-on cutaway, `lamps`),
   `NightSky` (unfogged seeded stars and dark horizon hills around `cx`, twinkling with `f`), `MAGLEV` (the shared dimensions), `maglevBase(lift)`, `maglevBogies(cars)`. An illustration, not to scale.
8f. **Dynamo** — `Dynamo.tsx` (2026-11-30, for v-20261130-22): `HorseshoeMagnet` (flat U, pole tips at x = 0, `glow`
   lights north red / south blue), `FaradayDisc` (an upright copper disc on an axle between wooden posts, a crank, a
   brass contact on the rim and one on the axle; `angle`, `rim` glow, `contacts`), `Meter3D` (a brass needle meter,
   `needle` 0..1), `WallSocket` (plate, slots, plug and cord, `lit`), `GeneratorCut` (a power-station generator cut
   open, shaft along z: a ring of copper coils lit by `coil(i)`, a rotor with north/south poles at `angle`, `open`
   lifts the casing's top half), `PowerLine` (pylons and three sagging wires, `pulse(u)` runs current), `DYNAMO`
   colours. Illustrations, not to scale.
8i. **Study pieces** (2026-12-04, study rules): `Assembly.tsx`: `ExplodedView` (outer parts slide straight out along
   their axes over `dur` frames, linear; `core` parts stay; `explodedOffset`), `AssemblyFlyIn` (parts snap in one by one on a
   snappy back-out, squash and flash on landing; `flyInPose`), `HeapCollapse` (a stack falls, tumbles, bounces once and
   settles flat on a heap; closed form per frame, `heapPoses`), `RestockBox` (an open slotted box; parts levitate up into the
   slots, each slot lights when filled). `Metaphor.tsx`: `DataPlaque` (an embossed brushed-metal plaque, text from props,
   snaps onto a model with a sheen), `StringTie` (a twisted string tying one part to another, draws out, settles with an
   elastic bounce, `tugs` yank it; `elastic`), `ProcessSim` (`boil`: a displaced liquid surface, rising bubbles, steam;
   `current`: charge glows streaming along a wire whose surface bulges as they pass; level from word `cues`, `cueLevel`).
8j. **Study pieces** (2026-12-08, owner-approved, How Tech studies): `Studied.tsx`: `ExplodedStack3D` (a layered part's
   CAD layers hang apart along y, each named, and drop into place one by one on their words with a small bounce while the
   stack slowly pushes in; `stackOffset`), `InternalFluidCutaway` (a sealed metal chamber's shell slices open on its word;
   liquid creeps along the wick to the hot spot, boils into vapor that rises, crosses and condenses back;
   `chamberParticles`), `ProblemSolutionMorph` (the simple version fails on its word, shaking and glowing red with the
   problem's tag, then morphs into the fixed design with the fix's label; `problemFixState`). Poses in `studiedGeo.ts`;
   stills in the `Studied3DDemo` composition. The micro-macro zoom rule is `ScaleZoom`.
8j2. **Study pieces** (2026-12-09, How Tech studies of the Yamaha engine and the Xbox Series X): `Studied2.tsx`:
   `AccentCallout` (the named part's mesh fades to an emissive blue or yellow over 0.3 s on its word, a pointer line and
   a name label from params; `accentK`), `glidePan` (Camera3D keys: camera and look glide linearly along y by `dy` over
   1.5 s, along a long assembly), `DuctFlow` (point particles travel a duct path, cold to hot colour, from the word that
   says air or coolant moves; `ductPoints`). Pure helpers in `studied2Geo.ts`.
8k. **Truck gearbox** — `TruckBox.tsx` (2026-12-08, for v-20261208-22): `TruckGearbox` (an Eaton Fuller-style 18-speed
   range-and-splitter box cut open, main shaft along x: input gear, five front-section gears over a countershaft each with a
   `SlideCollar`, then the rear section in its own case with the splitter pair and the range pair and their collars; `engaged`
   0..4 and `lock` pick the front gear, `range`/`split` 0..1 slide the rear collars, `pull` slides the rear section out, `*Lit`
   glow the parts, `cases` x-ray shells), `SpurGear`, `SlideCollar`, `ShiftGate` (an H gate, slots R, LO, 1-4 as `GATE_SLOTS`,
   `lit`/`dim` per slot), `TruckStick` (a long lever with a barrel knob: a range lever on its front flips with `range`, a
   splitter button on its side presses with `split`; `stickTilt(slot)` leans it into a slot, `knobAt` finds the knob),
   `Thumb`, `CabShell` (a see-through truck cab) and `StepBlock` (one lit step of a gear staircase). Illustrations, not to scale.
8l. **Kick-start engine** — `KickStart.tsx` (2026-12-08, for v-20261208-23): `KickEngine` (a single-cylinder motorcycle
   engine side-on in the x-y plane, the kick-start Royal Enfield Bullet's layout: crank flywheels, rod, piston in an x-ray
   barrel, head and plug, the primary chain from the engine sprocket to the clutch, a gearbox gear on the mainshaft, the
   kick gear on the kick-start shaft with its spring-out `pawl` and the trip plate, the return spring and the kick lever;
   `kick` 0..1 strokes the lever, `crank`, `clutch`, `ratchet`, `kickGear` turn the parts, `squeeze`/`spark`/`fire` light
   the cylinder, `*Lit` glow the parts; `pistonY`, `leverAngle`, `pedalAt`), `Boot` (a rider's boot for the pedal) and
   `BikeTop` (tank, seat, frame tubes and handlebar over the engine). Illustrations, not to scale.
8m. **Security camera** — `SecurityCam.tsx` (2026-12-09, for v-20261209-21): `SecurityCamera` (a white bullet camera on a wall
   bracket, lens toward its local +z, tilted down by `SCAM.tilt`; `ghost` x-rays the shell; inside, the lens barrel, the IR-cut
   filter carriage on an upright rail (cyan IR-cut glass with clear glass above it; `filter` 0..1 slides it down out of the light
   path, `jolt` snaps it), the sensor chip on its board (`sensorLit`); a ring of `SCAM.ledN` infrared lights round the lens
   (`leds` or `ledOn(i)`, `push` moves one forward); `f`/`hit` punch it), `camWorld(local)` (camera space to world), `BrickWall`
   (`warm` sunset tint), `BackYard` (grass, path, fence, a sun that sets with `sun`, `light`), `IRBeam` (the infrared cone over the
   yard), `Cat3D` (a walking cat: `walk`, `eyes`, `bright`), `PixelGrid` (a sensor's red/green/blue pixel grid: `lit`, `grey`),
   `SpectrumStrip` (visible light violet to red then dark, `VIS_END`), `ClickRing`. Illustrations, not to scale.
8n. **Airbag** — `Airbag.tsx` (2026-12-09, for v-20261209-22): `SteeringWheel` (rim, spokes, column; the hub with its cover that
   splits along a seam into two flaps with `open`, `ghost` to glass, the folded bag `folded`, the round inflator with its igniter
   `spark` and the gas `gas`, `seamLit`; `f`/`hit`), `AirbagBag` (the filled bag in front of the hub: `fill`, `soft`, `press`, two
   vent holes on its back with `ventLit` and gas puffs `vent`), `CrashCar` (side-on, nose toward +x: `x`, `crush`, `ghost`, the
   crash sensor `sensorLit` and the wire to the wheel `wire`), `CrashBarrier`, `TestTrack`, `BAG` (shared layout). Illustrations,
   not to scale.
8o. **DualSense** — `DualSense.tsx` (2026-12-10, for v-20261210-21): `DualSensePad` (a PS5-style controller, face toward +z: white
   wings and grips, black centre, touchpad with its light bar `bar`, sticks, D-pad, face buttons, bumpers; `ghost`/`ghostL` x-ray the
   right/left grip to show the trigger unit inside; `rPull`/`rBlock`, `lPull`/`lBlock` drive each trigger, `rFinger`/`lFinger` a
   finger on it, `*ArmLit`, `*MotorLit`, `*Contact` glow parts), `TriggerUnit` (the adaptive-trigger unit side-on in x-y, pivot at the
   origin, finger side +x: the trigger paddle and its tail, a DC motor whose shaft carries a worm gear, the toothed wheel the worm
   turns 22 times slower, the arm on the wheel that swings into the tail's path; `pull`, `block`, `buzz`, `inside`, `shell`),
   `triggerAngle`, `armAngle`, `tailAt`, `dsPoint` (points for labels), `Finger3D`, `GameScreen`, `ConsoleBox`, `BoxStack`, `DS`.
   Layout from the DualSense teardowns (motor -> worm gear -> gear -> arm against the trigger). Illustrations, not to scale.
8p. **Airliner vacuum toilet** — `PlaneToilet.tsx` (2026-12-10, for v-20261210-22): `VacuumToilet` (steel bowl on a shroud, seat
   and lid `lid`, the valve disc at the outlet `valve`, the rinse ring `rinse`, the contents `waste`, `ghost`), `FlushPanel`,
   `VacuumPipe` (a tube along `PIPE` from the bowl under the cabin floor to the tank; `slug`, `flow`, `lit`; `pipeAt(u)`),
   `HoldingTank` (`fill`), `VentLine`, `AirlinerCut` (the airliner cut open along its side, nose toward -x: far half, glass near
   half `ghost`, nose and tail cones, fin, cabin floor `floorGhost`, windows, seat rows, lavatory walls), `VentFlow` (air leaving the
   vent), `AirDots` (air as dots, denser = thicker), `CloudSea`, `VacuumBlower` (`spin`), `DeliveryTag`, `ServiceTruck`, `LAV`.
   Layout from Gizmodo and Kemper's 1975 patent (valve at the bowl's bottom, a pipe to a holding tank pulled by the cabin-to-outside
   pressure difference at altitude, a blower lower down). Illustrations, not to scale.
8q. **Factory** — `Factory.tsx` (2026-12-11, for v-20261211-21): `Humanoid` (a faceless grey general-purpose humanoid, Figure 02
   style, facing +z: visor head `look`/`visor`, two-bone IK arms whose `hands` go to targets in its own frame, five-finger hands
   `grip`, legs that step on `walk`, `crouch`; children ride in its frame), `ik` (the two-bone solver), `SheetPart` (a stamped
   sheet-metal part, `holes`, `welds`), `WeldFixture` (blue table, steel plate; `showPins`/`pins`/`ring`, `showClamps`/`clamp`,
   `target` + `tighten` draw the glowing outline of the part's spot), `TargetOutline`, `PartsRack` (`taken`, `rise`, `lit`),
   `WeldRobot` (six-axis orange arm with a spot-weld gun: `yaw`, `reach`, `squeeze`; children ride on the gun tip), `CarShell`
   (an SUV body in white on a skid), `BodyLine` (`shift`), `CycleDial` (`sweep`, `load`), `ShopSign`, `ShopHall` (`lights`,
   `cellLight`, `fence`), `FIX` (cell layout), `HOLE_X`. From Figure AI's "Production at BMW" post. Illustrations, not to scale.
8r. **Hover** — `Hover.tsx` (2026-12-11, for v-20261211-22): `Hovercraft` (a passenger hovercraft, Griffon 12000TD layout,
   nose toward +x, water at y = 0: `lift`, `skirt` inflation (bag and fingers), `fan` and `props` spin angles, `see` x-rays the
   near side, `air` blurs the fans, `rudder`, `fanLit`, `skirtLit`, `propLit`), `hullY`, `HOVER` (layout), `Sea` (moving waves, `t`,
   `chop`), `Beach` (sand slope past `HOVER.shore`, concrete pad, terminal), `Spray`, `CushionAir` (air dots: intake → duct →
   under the hull → out under the skirt, `escape`), `TerminalBoard`. Hovertravel and Griffon Hoverwork's descriptions. Illustrations,
   not to scale.
8s. **Sky crane** — `SkyCrane.tsx` (2026-12-13, for v-20261213-21): `MarsRover` (a Perseverance-style rover, nose toward +x,
   wheel bottoms at y = 0: white body and deck, the mast with its camera head (`mast` 0 folded → 1 up, `look`), the folded arm,
   the finned RTG off the back, six wheels on rocker-bogie legs; `wheels` spin, `settle`, `fold` tucks the wheels, `lit`, `ghost`),
   `DescentStage` (the rocket pack: octagonal deck, four propellant tanks, eight thrusters in four canted pairs with `Plume`s;
   `fire` or `fireAt(i)`, `plume` length, `ringLit`, `lit`, `ghost`; the bridle spool under its belly), `Ropes` (the three
   bridles between `top` and `bottom` points: `slack`, `cut`, `lit`), `STAGE_ROPE_TOP`, `ROVER_ROPE_AT`, `STAGE_THRUSTERS`,
   `Aeroshell` (heat shield under the backshell: `heat` glow, `shieldOff` drops it, `open`), `Parachute` (disk-gap-band canopy,
   `open`, lines to `to`), `PlasmaTrail`, `MarsGround` (rusty plain, seeded rocks a blast pushes with `blown`/`blowAt`, far
   ridges), `DustBlast`, `CrashPuff`, `CraneRod` (a rod between two points), `MARS_SKY`, `MARS_HIGH`. From NASA's Mars 2020 landing
   descriptions. Illustrations, not to scale.
8t. **IBM disk unit** — `Ramac.tsx` (2026-12-13, for v-20261213-22): `DiskStack` (fifty 24-inch oxide-brown disks on one spindle over
   its motor, instanced: `spin`, `hot` lights one disk, `gapOpen` widens the gap above it, `track` draws a lit ring on it, `spots`
   streams magnetic spots round the ring, `lit`), `AccessArm` (a carriage on a vertical rail beside the stack and a two-finger fork
   with a head on each finger: `y`, `reach` slides it in between the disks, `lit`, `air` streams the air film under the heads,
   `f`/`hit`), `RamacCabinet` (IBM-blue plinth and cap, grey panels, glass front; `see` turns the sides to glass, `open`,
   `hit`), `CardBoxes` (trays of punched cards on a table: `k` fills them, `riffle`), `OfficeRoom` (tiled floor, pale wall with a
   clock, console desk with lamps), `RAMAC`, `diskY`. From the Computer History Museum's description of the IBM 350. Illustrations,
   not to scale.
   Added 2026-12-14 (v-20261214-22), all off by default: `DiskStack` `rims` (aluminium rims and a dark core between the
   disks, so the stack reads as fifty separate disks, not a brown drum; the core leaves an opened gap empty) and
   `ghostAbove` (0..1, the disks above `hot` turn see-through so the heads' work in the gap shows from above);
   `AccessArm` `glowBox={false}` (`lit` lights a lamp strip and the heads instead of a see-through cyan box) and
   `fingers` (thickness ×); `CardBoxes` `perTray` (cards per full tray; 110 packs them tight) and `table={false}`.
8u. **Formula 1** — `F1.tsx` (2026-12-14, for v-20261214-21): `F1Car` (a generic 2026-rules F1 car, nose toward +x, wheel bottoms at
   y = 0, metres: floor, tub, tapering nose, sidepods with an accent stripe, airbox, halo, helmet (`look` turns it), suspension arms,
   four spinning wheels (`spin`, `steer`, `brake` glows the discs); a front wing with a fixed main plane and two flaps and a rear wing
   with one flap, hinged at their leading edges: `front` / `rear` 0 corner mode (steep) → 1 straight mode (flat), `frontLit` /
   `rearLit` light the hinges; `old` draws a bigger pre-2026 car whose `rear` opens its DRS slot; `ghost` x-rays it; no livery),
   `flapAngle`, `F1` (wheelbase, width, wing points), `Weighbridge` (four pads under the wheels that sink on `press`, cables, a back
   wall with a readout panel for a `FigLabel3D`) and `WindTunnel` (a test section: floor, wall, light strips, a honeycomb at the
   inlet, a speed dial at `TUNNEL_DIAL` whose needle sits at `speed`). From formula1.com's description of the FIA 2026 rules.
   Illustrations, not to scale.
8v. **Atlas** — `Atlas.tsx` (2026-12-17, for v-20261217-21): `AtlasBot` (Boston Dynamics' electric Atlas, generic proportions,
   about 1.9 tall facing +z: round head with a ring lamp and camera lenses round its rim; `waist` turns the upper body on the
   waist while the feet stay put, `headYaw`, `hands` IK targets in the upper body's frame, `grip`, `crouch`, `xray` turns the
   waist shell see-through over a motor ring with a rotor at `spin`, `ring`, `hips`, `lit` lights the joints from the ankles
   up, `lenses`; children ride in the upper body's frame), `ATLAS` (heights), `PersonRig` (a person in a hi-vis vest on the same
   rig with a `Bust3D` head: `waist`, `bands` amber muscle bands that stretch with the twist, `walk`, `slip`, `hands`),
   `TwistArc` (a flat arc round a waist to `angle`, `stop` end mark, `full` open ring), `PalletRack` (blue uprights, orange
   beams, boxes, `ruler` up the left upright to `rulerTop`, `hideBox`), `CardBox` (`outline` glows its edges as bars that
   read on a phone), `ViewCones` (camera cones fanning round a head, `hit` one, `alpha` dims the others, `spread`), `Footprints` (shoe prints landing on their frames, `fade`) and `FloorScale` (`press`,
   `SCALE_READOUT`). Illustrations, not to scale.
8w. **Regera** — `Regera.tsx` (2026-12-17, for v-20261217-22): `RegeraCar` (a low mid-engine hypercar, nose toward +x, wheel
   bottoms at y = 0: a wedge body that turns to an x-ray shell on `see`, wheels on `wheel`, children in its frame), `RegeraPowertrain`
   (twin-bank engine with eight pistons on `crank`, a crank motor disc, the HydraCoup drum with `drumIn`/`drumOut`, `slip`, `locked`,
   the one reduction gear pair at the rear axle `gearLit`, two wheel motors and a battery `motors`/`motorSpin`/`battery`, `clamp` a red
   lock ring, `engineGlow`, `drumSee`), `HydraDrum` (the HydraCoup big and cut in half: impeller and turbine vanes at `inSpin`/`outSpin`,
   `oil` fill with swirl particles crossing, `slip` gap glow, `lock` clutch ring), `ToothGear` (a toothed gear facing +z) and `GearStack`
   (a row of small gears), `REGERA` (dimensions). From Koenigsegg's Direct Drive page. Illustrations, not to scale.
8x. **Blackbird** — `Blackbird.tsx` (2026-12-21, for v-20261221-21): `Blackbird` (an SR-71-shaped spy plane, nose toward +x, wing in
   y = 0: chines, thin delta wing, two pods at z = ±`BB.podZ` with canted fins; `spike`, `burn`, `cut` opens the near pod, `pod` passes
   J58Pod props, `air` runs PodAir through it, `podLit` x-rays its outline), `J58Pod` (the J58 pod cut open, inlet lip at x = 0, flow
   toward +x, radius 1: the sliding spike `spike`/`spikeLit`, the shock cone off its tip `shock`, bypass-door louvres `doors`/`doorLit`,
   compressor `spin`/`compLit`, the core `dim`/`coreLit`, six bypass tubes `tubes`, afterburner fuel rings `fuel` and flame `burn`, the
   ejector nozzle, a red back-pressure band `pile`), `PodAir` (round air dots: fast ahead of the lip, bunched past it on `slow`, amber on
   `hot`, `bypass` share round the core in cyan, `pile` stacks them at the compressor), `ThrustBar3D` (engine slice vs inlet-and-nozzle
   slice: `fill`, `drain`, `split`, `share`), `Altimeter3D` (needle on `k`), `POD`, `BB`, `spikeTip`. From the NASA Armstrong SR-71 fact
   sheet. Illustrations, not to scale.
8x2. **Tomcat** — `Tomcat.tsx` (2026-12-26, for v-20261226-22): `Tomcat` (an F-14-shaped swing-wing fighter in metres, 19.1 m, nose
   toward +x, wing plane y = 0, +z the right wing, wheels on `TOMCAT.groundY` with the gear down: lofted forebody and radome, the pancake
   body and spine, two nacelles with raked rectangular intakes and dark ducts, the glove (thick upper part, lower skin, the panel slides in
   between), outer panels on pivots `sweep` 20..75 deg (`sweepL`/`sweepR` out of step), `roll` banks it (positive drops the right wing),
   twin canted fins, all-moving stabilators `stab` on booms, ventral fins, petal nozzles with `burn`, bubble canopy with two seats and
   `crew`, `gear`, `hook`; `ghost` x-rays the glove top, pancake and spine (`darkXray` for daylight) to show the central wing box `boxLit`,
   the pivots `pivotLit`, the two sweep actuators `actLit` and the hollow crossover shaft through the box `shaftLit`/`shaftSpin`; `cadc`
   glows the Central Air Data Computer behind the rear seat; `panelLit`), `SweepActuator` (body, threaded screw/ram and eyes along +x,
   `ext` or `len`, `lit`, `spin`), `SweepDial`/`Protractor3D` (a flat arc on a surface round a pivot: `from`/`to` sweep angles, `k`
   draw-on, ticks, spokes, `side`), `SpanTape` (a glowing tape between two tip points with clips and ticks, `k`), `TOMCAT`, `ACT`,
   `tomcatPoint(name, sweep, {sweepL, sweepR, roll})` (nose, cockpit, cadc, glove, gloveL, pivotL/R, actuatorL/R, tipL/R, tail, nozzles,
   shaft, box, hook, canopy, intakeR, stabR, centre), `tomcatSpan(sweep)`. Geometry only, no figures. Illustrations, not to scale.
8y. **Chinook** — `Chinook.tsx` (2026-12-21, for v-20261222-21): `Chinook` (a CH-47-shaped tandem-rotor helicopter, nose toward
   +x, floor at y = 0: boxy fuselage, low forward and tall aft pylons, two engine pods, landing gear; two three-bladed rotors at
   `CHK.front`/`CHK.rear` turned by `psi` opposite ways and phased so their blades interleave in the overlap, `blur` to discs,
   `frontLit`/`rearLit`/`overlap`, `markFront`/`markRear` a yellow blade; `see` x-rays the skin to show the drive train: engine shafts
   `engLit` (`engOff` darkens one), the combining transmission `combLit`, the synchronising shaft along the spine `shaftLit` with
   collars turning on `shaftSpin` and a ghost break `cut`, the forward transmission `fwdLit`), `rotorAngles(psi)`, `CHK` (layout:
   60 ft discs, hubs and transmissions), `CargoBox` (an underslung container on four slings). From Boeing's H-47 page. Illustrations,
   not to scale.
8z. **DSLR** — `Dslr.tsx` (2026-12-22, for v-20261222-22): `DslrCamera` (a pro DSLR with an integrated vertical grip, EOS-1D X
   Mark III layout, lens toward +x, top +y, bottom of the grip on y = 0, cut in half at z = 0 by a `Cutaway` so the section faces
   +z; the kept half carries the grips, the top LCD, the shutter button and the dial: the body shell with its mirror box, AF pocket,
   prism pocket, eyepiece channel, electronics and battery bays; an EF lens with five glass groups and a ribbed focus ring; the main
   mirror on its hinge `mirror` 0 down → 1 up with a half-silvered window `half`, the sub-mirror on its back `sub` (folds with it by
   default), `mirrorLit`/`mirrorColor`/`subLit`; the focusing screen, the pentaprism, the eyepiece and eyecup (`view` lights it); the AF
   module under the floor `afLit`/`afPoints`; the return spring `spring`; the focal-plane shutter, four blades a curtain, travelling
   top to bottom (`first` 0 closed → 1 dropped, `second` 0 parked → 1 covering, `curtainLit` cyan/amber, `expose` lights the sensor in
   the open slit) in front of the image sensor (`sensorLit`, its own focus boxes `dpaf`), `pull` lifts shutter and sensor out of the
   cut face on; the light as glowing beams that follow the mirrors (`beam`, `inBeam`, `finder`, `through`, `af`, `back` overrides);
   the top LCD (`topBars` burst segments, `topAsk` a "?", `topText`), the shutter button `press`, the back screen (`backMode` off,
   live or sprint with `run`, `focus` box, `backText`, `backAsk`, `backGlow`); `ghostMirror` a faint mirror at another angle; `ghost`
   the removed half as x-ray (off by default: it hides the section)), `DSLR` (layout in mm), `dslrPt(x, y, z)` (camera mm → world),
   `mirrorAngle`, `subAngle`, `mirrorPoint`, `curtainBlades`, `SprintFrame` (one shot of the sprint picture, for a burst strip). From
   Canon's cut-away of the EOS-1D X Mark III and the EF mount's 44 mm flange. Illustrations, not to scale.
8z3. **Unified memory** — `Unified.tsx` (2026-12-23, for v-20261223-21): `AppleSoc` (an Apple-silicon package lying flat, top +y,
   solder balls on y = 0: green-black substrate with SMD capacitors, the die split into a CPU cluster of 4 performance + 6
   efficiency cores, a 10-core GPU block, a 16-core Neural Engine, cache and IO; two LPDDR packages beside it on the same
   substrate wired to the die; a brushed lid `lid` 0 on → 1 slid off along +x; `cpuLit`/`gpuLit`/`neLit` block glow,
   `coreLit(block, i)` per core, `memLit` the memory and its wiring, `glass` lid and substrate see-through, `f` shimmer),
   `UNI` (layout and world points: die, cpu, gpu, ne, cache, memA, memB, lid), `socTiles(block)`, `socCore(block, i)`;
   `MemoryPool` (a shallow cyan tank, `r`, `level`, `ripple` on `f`, a ring from `rippleAt` starting at `rippleF`, `lit`);
   `PhotoTile` (a landscape photo card, flat or `upright`: `bright`, `split` into drifting tiles, `grid` [cols, rows] with
   `tileLit(i)`, `opacity`); `CoreBeam` (`from` → `to` drawn on by `k`, `color`); `PcTower` (front +x, glass side panel on
   +z `panel` 0 on → 1 slid off; motherboard, CPU `cpuLit` under a tower cooler, RAM `ramLit`, a graphics card in the top
   PCIe x16 slot with its own memory chips `vramLit`, die `gpuLit`, `cardSee` shroud to x-ray, slot contacts `slotLit`,
   bus traces RAM → CPU → slot `busLit` with pulses, case fans `fanLed`, `f` spins them), `PC` (layout and world points:
   cpu, ram, slot, chip, vram[], cooler, bus[]); `CopyPipe` (a glass tube `from` → `to`, `n` data blocks queued then
   travelling on `flow`, `jam` bunches them at the far end, `dir`, `opacity`); `Tap` (one outlet under a tank, its stream
   `stream` split into one trough per `targets` point, `limit` a red ring) and `TapGauge` (a bandwidth dial, needle `k`, no
   numbers). Turntables in `videos/v-20261223-21/ModelAppleSoc.tsx` and `ModelPcTower.tsx`. Illustrations, not to scale.
8z2. **Table saw** — `TableSaw.tsx` (2026-12-23, for v-20261223-22): `TableSaw` (a cabinet table saw in metres: operator at +x,
   wood fed toward -x, blade in the x-y plane at z = 0 turning clockwise seen from +z, fence and motor cover on +z, floor y = 0,
   table surface `SAW.top` 0.86; ground cast-iron top with two mitre slots, a throat plate with its blade slot, cast wings, front
   rail with a yellow brand stripe and badge plate (no lettering) and a tick scale, rear rail, T-square rip fence with HDPE faces,
   lock lever and cursor, the cabinet with vents and a louvred motor cover, the height handwheel at the front, the bevel wheel and
   scale on the side, the switch box with its red paddle and status LEDs, dust port, power cord, plinth and feet; inside the
   trunnions, the arbor arm on its pivot, arbor pulley, belt and motor, elevation shaft and lead screw, riving knife and the brake
   cartridge behind the blade (outfeed side, where the teeth move up, so the bite rolls the blade down). Props: `blade` angle
   (radians), `blur` 0..1 spinning disc, `bladeGlow` 0..1 blue signal ring, `drop` 0 raised → 1 arm swung down, blade under the
   table, `see` 0..1 cabinet and top as an x-ray shell, `brake` 0..1 block swung into the teeth, `cartridgeOpen`, `spring`
   0 compressed → 1 released, `wire` 0 intact / 0.5 hot / 1 snapped, `spark`, `light` "green" | "red", `meter` 0..1 (a needle
   gauge; left out, none), `f`), `Blade` (10-inch, 40 carbide teeth, expansion slots, flanges, nut; `angle`, `blur`, `glow`),
   `BrakeCartridge` (alone at any size: +x toward the blade, lid on +z; `brake`, `open`, `spring`, `wire`, `spark`, `f`),
   `HotDog` (`nick` 0..1, `length`), `PineBoard` (`size` [length, thick, width], `seed`), `Workshop` (concrete floor, pegboard
   wall of tools at z = -1.8, workbench, shelf, shop vac, shop light and clamp lamp; `lamp`, `f`), `SAW`, `CART` (layout),
   `bladeCentre(drop)`, `toothTop(drop)`, `cartridgeCentre(drop)`, `brakeContact(drop)`. Illustrations, not to scale.
8z4. **Glass body** — `Body.tsx` (2026-12-24, for v-20261224-81, Body Opened Up): `GlassBody` (an anonymous faceless glass figure, 1.75 m,
   facing +z: `k`, `breath`, `jolt`), `Lungs` (`fill`, `lit`, `jolt`), `Diaphragm` (the dome under the lungs with a small heart above it:
   `kick` flattens it, `lit` gold, `hit`), `Airway` (windpipe with C rings, voice box, bronchi; `shut`), `VocalCords` (the voice box from
   above: folds round the V gap, `shut`, `flash`, `bulge`), `FoodPipe` (oesophagus into a J-shaped stomach: `stomach`, `cut`, `balloon`),
   `Nerve` (`VAGUS`, `PHRENIC_L`, `PHRENIC_R`: `draw`, `lit`, `spark`), `GlassBrain` (`spot`, `rings` at the brainstem), `BodyAir` (air
   dots along a path: `flow`, `pile`), `SoundRings`, `BODY` (layout points), `BODYC` (colours), `varTube`, `nervePoint`. Shapes after
   OpenStax Anatomy & Physiology. Illustrations, not to scale.
9. **The cast** — `Character3D` "Byte" (poses `idle | point | pointLeft | shrug | surprised | wave |
   think`, faces, seeded blinks, `talk` ranges).
8z5. **Heart and stent** — `Heart.tsx` (2026-12-25, for v-20261225-81, Body Opened Up): `GlassHeart` (the heart in its own units,
   apex down-left: ventricles with the interventricular groove, atria, the aorta's arch and the left subclavian, the pulmonary trunk,
   the coronary arteries: left main, LAD with a diagonal, circumflex, RCA; `narrow` a fatty lump on the LAD, `dim` the starved patch,
   `xray` an X-ray silhouette, `dye` white dye down the arteries, `stent` a gold glint, `hit`), `HEART` (points, `path` the catheter's
   way from the subclavian to the LAD), `heartPoint`, `Catheter` (a tube drawn on along points: `draw`, `tip`, `trail`, `hit`),
   `ArteryCut` (an artery cut open lengthwise with red cells flowing, the fatty lump `plaque`/`flat`, wire, stent `ride`/`open`,
   balloon `inflate`/`pull`, `hit`), `Stent` (zigzag-strut rings and links, `open`), `Balloon`, `StentOnLad`. After OpenStax A&P
   figs. 19.4 and 20.5 and the NHS / NHLBI angioplasty drawings.
8z6. **Stomach** — `Stomach.tsx` (2026-12-26, for v-20261226-81, Body Opened Up): `GlassStomach` (the J-shaped stomach in its own units,
   about 1.5 tall at the origin, after OpenStax A&P 23.4: fundus, body, antrum, pyloric ring, food pipe and duodenum; `open` cuts the front
   away to show the folded lining (rugae) and the cut wall, `churn` the squeezing wave, `acid` the green-gold pool and its bubbles, `splash`
   a burst at `STOMACH.splash`, `lit`, `renew` a wave of new lining, `ulcer`, `food` a morsel of meat dissolving, `hit` frames it reacts on),
   `StomachWall` (a block of wall in cross-section: muscle, submucosa with vessels, glands under three pits with parietal and stem cells,
   instanced surface cells locked edge to edge, the mucus coat; `mucus`, `bicarb`, `rain`, `cancel`, `seal`, `leak`, `pour`, `thin`, `burn`,
   `stem`, `renew`, `ulcer`, `layers`, `hit`), `Morsel`, `ProteinChain` (an enzyme rides and `cut`s it), `Germ`, `Pill`, `PhStrip`,
   `STOMACH`/`WALL` points, `stomachPoint(u, a, s)` (a = 0 faces +z), `hitK`. Illustrations, not to scale.
8z7. **Tissue and the body stage** (2026-12-27, Body Opened Up: the smooth lacquered organs on near-black blue read as plastic toys):
   `Tissue.tsx` `tissue(kind, color, { size, along, lit, opacity, side, vertexColors, sore })`, a wet, uneven, bumpy surface computed in
   the shader (no UVs needed): kinds `muscle` (fibres, fat, fine vessels), `lining` (folds, blotches, very wet), `vessel`, `fat` (cobbled:
   plaque), `cut` (a cut face), `cell`, `bone`. `size` is the mesh's rough size in its own units. Use it for all flesh, never
   `mat("glossy")`. `lumpGeometry(seed, amp)` a lump that is never a ball; `skinGlass` the glass figure's skin on a bright backdrop
   (`<GlassBody bright />`). `BodyStage.tsx` `BodyStage` (`f`, `tone` rose | teal | amber | sky, `size`, `at`): the bright soft room every
   body video stands in; `OrganTurntable` (`size`, `at`, two `close`) the approval sheet of an organ. `BODYC.risk` is the one signal
   colour, only on the part at risk. The heart, artery, lungs, diaphragm, throat and stomach pieces are all made of it; `ArteryCut` shows its
   three wall layers and the soft core of the lump, and `clot` 0..1 tears the lump open and grows a clot across the way.
8z8. **Bone** — `Bone.tsx` (2026-12-28, for v-20261228-81, Body Opened Up): `BoneCut` (a long-bone shaft cut lengthwise along x, broken
   in the middle: periosteum, compact wall with osteons, endosteum, yellow and red marrow, spongy ends, nutrient vessels, muscle and fat
   sleeve; healing props `gap`, `bleed`, `clot`, `callus`, `spongy`, `hard`, `remodel`, plus `lit`, `hit`, `muscle`), `BoneCells`
   (osteoclasts `eat`, osteoblasts `build`), `BONE` points, `boneGapX`, `fracX`, `fracS`, `boneR`, `BONEC`. After OpenStax A&P 6.3 and 6.5.
8z9. **Eye** — `Eye.tsx` (2026-12-28, for v-20261228-82, Body Opened Up): `EyeCut` (the eyeball cut through the middle, cornea toward
   +x: cornea, iris, lens on zonules, ciliary body, sclera, choroid, retina with vessels, disc, fovea, optic nerve, recti, orbital fat,
   vitreous gel; `strands`, `drift`, `slosh`, `light`, `shadow`, `detach`, `turn`, `lit`, `hit`, `ink`), `EYE` points, `strandPoint`,
   `EYEC`. After OpenStax A&P 14.1 and the NEI floaters page.
8j3. **Study pieces** (2026-12-11, studies of the bunker-basement and train-chain videos; How Tech, Disaster Desk, Kaise
   Chalta Hai): `Studied3.tsx`: `GreenHighlight` (the video's own parts tint green and glow for 1.5 s from a word),
   `DimensionCallout` (a dimension line between two points with popping arrowheads and a bold text card from params),
   `DropIn`, `CutawayAssembly` (a ground block cut open at the front; walls and slabs drop in on their words, `reveal`
   slices it from ground level down), `ThreatResponse` (a bomb, drone or gas hits the target, then the fix drops in;
   `escalation()` alternates them every 3 s when no word is given), and the camera helpers `depthZoom` (push past or
   pull back from a cross-section, parking between words) and `threatPan` (up to the threat, back down to the response).
8j4. **Force arrows** (2026-12-12, Kaise Chalta Hai's study of the river-pillar video, rule `force-diagram-overlay`):
   `Studied4.tsx` `ForceArrows`: bold 3D arrows grow from their tails on a word (`forces`: from, dir, len, delay),
   pulse, and carry a bright bead tail to tip, for an invisible push (current on a pillar, water pressure, a load, wind);
   red a load, blue water, green what resists; `label` from params. Stills in `StudyPiecesSheet4`.
8j5. **Tactile seat** (2026-12-25, How Tech's study of the plank-to-wing video, rule `tactile-foley-sync`): `Studied6.tsx`
   `TactileSeat`: each part (`parts`: node, from, to, start, at, label) leaves on its `start` word and accelerates into its
   seat, touching exactly on its `at` word with a squash, a small rebound, a jolt of the whole piece and a contact ring.
   The sound is the beat's own `sfx`: a whoosh on the `start` event, a thud, tick or pop on the `at` event, so the
   contact is heard and seen on the same frame (`seatState` in `studied6Geo.ts`). Stills in `StudyPiecesSheet9`.
8j6. **Study pieces of 26 Dec** (How Tech, Kaise Chalta Hai, Body Opened Up): `Studied7.tsx`, timing in `studied7Geo.ts`.
   `DetailToContextCut` (camera keys: a hyper-close detail with a slow push, a hard cut about 4.7 s in to a high,
   near top-down view of the machine in use), `EngageDemo` (a hook: the driver slides into mesh on its words, a flash
   on contact, both spin up; clack sfx on `at`), `HudCallout` (a neon reticle on a feature, an elbow leader and a
   figure from params counting up in a HUD plate), `SplitSection` (DOM: surface Stage3D over a section Stage3D that
   opens down from the split on a word; `splitPan` slides both cameras together; no real footage), `DashedOutline`
   (a camera-facing neon dashed ring drawn in 0.3 s round a named part, dashes marching), `EnergyArcs` (flickering
   electric arcs off moving tips, re-struck every 2 frames), `MacroZoomThrough` + `TissueVeil` (the camera rushes
   through a tissue layer and brakes into a close view; the veil glows as it passes). Stills in `StudyPiecesSheet10`.
8j7. **Study pieces of 27 Dec** (timing in `studied8Geo.ts`; technique only, figures and words from params).
   How Tech, `Studied8.tsx`: `FailFlip` (the vehicle without its part flips or rolls over on the word, red warning, a
   shake on landing), `ModularBuild` (a base, then one part per line dropping into place; a part with `failAt` shows the
   build failing red first, then a green flash), `RenderInset` (DOM: a clean light studio render of a process no camera
   can film, in on its word, full frame or as a card, with a tag), `ClearHousing` + `TopDownCam` (the case turns to clear
   plastic while the parts stay solid, filmed from straight above), `AccentAdd` (the machine goes monochrome while the
   new part arrives saturated red, then blends back), `ChainPulse` + `ChainOrbit` + `slowTime` (0.4x slow motion, a 45°
   orbit and a glow running the linkages), `RadialArray` (copies leave the original 0.05 s apart and fan out on an arc).
   Kaise Chalta Hai, `Studied9.tsx`: `MythSplit` (the assumed way crossed red, a drill that stalls; the real way ticked
   green), `ScaleDownCuts` (camera keys: hard cuts from the whole line to ever closer dies), `FilmStripFrame` (DOM:
   sprocket borders and a zoom punch round our own recreation of a film scene), `ChoiceGrid` (one asset shrinks into a
   grid of states; the winner lifts and glows), `BarrierSteps` (stage by stage: step, failure, countermeasure, the
   structure escalating), `TankSlosh` (a translucent tank with opaque liquid whose surface tips on the stop and rings
   down; `baffles` cut it to a third). Kaise Chalta Hai, `Studied11.tsx` (2026-12-28): `ShellSwap` (a model flashes white on the word, becomes its other variant at the peak, white sparks burst off; a steel tanker to a milk tanker, water to petrol inside a `TankSlosh`). Body Opened Up, `Studied10.tsx`: `FluidPath` (self-lit particles streaming a
   pathway in 3 s), `SketchShift` (DOM: the picture snaps to ink line art on paper in 3 frames), `XrayReveal` (skin fades
   while the bone beneath scales up with an x-ray glow), `DayCounter` (DOM: "DAY n" from params, in full on the cut, 1.2 s
   at 80%), `SplitCompare` (DOM: 50/50 monochrome halves and a red arrow drawing across), `VignetteBlackout` (DOM: a black
   vignette closing in 15 frames with a defocus, snapping open on `wake`). Not built: `live-sketch-cutaway` (a live
   creator in costume; Body Opened Up tells true stories with no reaction shots, and the renderer has no live footage).
   Stills in `StudyPiecesSheet11`, `12` and `13`. A WebGL canvas goes blank under a rounded `overflow: hidden` clip in
   the headless renderer: clip square and draw rounded frames on top (as `RenderInset` does).
8j8. **Study piece of 30 Dec** (How Tech, `Studied12.tsx`, timing in `studied12Geo.ts`, rule `problem-first-mechanism-intro`):
   `FailThenFix` (the machine runs in its failure, pulsing red and jittering with a red tag, for at least 2.5 s from the
   word naming the problem; then the corrective part grows in on its word with a green flash and its tag, and an optional
   `working` model replaces the broken one). Stills in `StudyPiecesSheet15`.
8j9. **Flight sky** (2026-12-30, Why Planes Do That, proposal `planes-sky-stage`): `sky/SkyStage.tsx` `SkyStage` inside a
   `DayStage` (pass `fogColor={SKY[preset].fog}`, `sun={SKY[preset].sun}`, a far fog such as `{ near: 150, far: 900 }`):
   presets `golden`, `highAltitude`, `dusk`, `overcast`; a dome that goes with the camera (sky to the horizon, the sun
   disc and haze, sea with glints or fields far below sliding back), and cloud layers (disaster `CloudDeck`, scaled)
   below, level with and above the aircraft at `at`, streaming back at the aircraft's `travel` (default 0.6 a frame
   along +x). Hides DayStage's brown-ground dome as `FarSky` does. Stills in `SkyStageSheet`.

8j10. **Crew** (2026-12-31, Why Planes Do That, proposal `planes-crew`): `Crew.tsx`, people at human scale (1.8 m, facing
   +x, feet on y = 0) with calm readable faces (eyes, brows, nose, mouth; never a face reacting). `FlightCrew`: flight suit,
   harness and survival vest, gloves, a helmet whose smoked `visor` swings down over the eyes, an oxygen `mask` with its
   hose; standing, `walk` (gait phase, e.g. `f / 18`), `climb` (ladder phase, ladder at +x), `look` and `turn`; or `seated`
   with the hips at the origin like `daylight/ejection.tsx` `Pilot`, right hand on the centre stick (`stick`, moved
   fore and aft by `pull` −1..1), left on the throttle (`throttle` 0..1; `controls` draws a grip and lever where the
   cockpit has none). `DeckCrew`: cranial with ear cups and `goggles`, float vest with reflective bands and jersey in the
   real role colour (`role`, `DECK_JERSEY`: yellow directs, green catapult and wires, purple fuel, red ordnance and crash,
   white safety, blue chocks and chains, brown plane captain); `signal` (arms up beckoning on `f`), `crouch` with `point`
   (the launch signal), `run`, `brace` (leaning into blast, forearm over the face). Use it instead of grey clay figures for
   "a helmet turning in the canopy", "a hand on the stick" and a crewman beside the jet for size. Stills in `CrewSheet`.

8z3. **Harrier** — `Harrier.tsx` (2026-12-24, for v-20261224-21): `Harrier` (a Harrier jump jet in metres: lofted fuselage with seams,
   radome and pitot, intake cheeks with blow-in doors, bubble canopy with pilot, shoulder wing with anhedral, ailerons, flaps and a fence,
   outrigger pods and wheels, fin and rudder, anhedral tailplane, bicycle gear, four swivelling Pegasus nozzles with vanes and lift-air
   columns, nose, tail and wingtip reaction-control valves with puffs, and an x-ray mode showing the engine, the butterfly bleed valve,
   the four reaction-control ducts and air dots flowing in them); helpers `HAR`, `harrierPoint`, `ductAt`, `nozzleMouth`, `DUCTS`;
   places and effects `Puff`, `LiftJet`, `DesertPad`, `SandRing`, `SandGust`, `HarrierCockpit` (panel, stick, pedals, throttle,
   nozzle lever and dial).

8z4. **Ball mouse** — `BallMouse.tsx` (2026-12-24, for v-20261224-22): `BallMouse` (the Apple Lisa/Mac one-button ball mouse in mm,
   112×62×36: extruded beige shell, button, base pan with ball hole, feet, retainer ring; steel ball, two steel shafts at right angles,
   two slotted encoder wheels, two detector blocks each with an LED and two sensors out of step, nylon idler in its yoke with a spring,
   ribcage, board, switch, cord). Props: see-through, explode, open, seat, travel, beam, press, idler, highlights. Also `EncoderWheel`,
   `Detector`, `LabMouse` (the older mouse with contact disks and brushes), `ContactDisk`, `EraserCrumbs`, `FormicaDesk`, `AppleScreen`,
   `MouseHand`, `PaperSheet`, `FreeCord`; helpers `MOUSE`, `mousePt`, `rollMouse`, `slotOpen`, `sensorOpen`, `flashCount`, `screenPt`.

8z8. **Carrier arresting gear** — `Carrier.tsx` (2026-12-27, for v-20261227-21; a US Nimitz-class angled deck, unlike the ski-jump
   `daylight/carrier.tsx`, whose `Sea`, `FarSky`, `Clouds` it re-exports). Metres. `Hornet` (an F/A-18-shaped jet, 17.1 m, nose +x,
   wing plane y = 0, wheels on `HORNET.groundY` = -2.0: radome, canopy and seat with pilot, LEX, folding wings, canted fins, stabilators,
   intakes, nozzles; `gear`, `hook` 0 stowed .. 1 on the deck + `hookSwing` degrees, `hookLit`, `burn`, `ghost` (engines inside), `fold`,
   `stab`, `crew`, `wheelSpin`), `HORNET`, `hornetPoint(name, {hook, hookSwing, fold})`, `hookAngle`, `hookTip`. `CarrierDeck` (x -60..60,
   the jet lands toward +x, z -20..20, top y = 0; four pendants at `DECK.wires` on leaf-spring supports, slots and sheaves at z ±16,
   catwalks, island at +z: `catchWire`, `pull` / `hookAt` (the V), `ends` (terminals slide out; default follows the V), `wireLit`,
   `cableLit`, `see` + `seeWire` + `seeSide` (the patch round one slot turns see-through: the purchase cable goes down over two sheaves
   in a gallery), `tied` (ends bolted to the deck), `snap` (fray 0..0.3, part, whip back), `island`, `catwalks`), `DECK`, `deckPoint`,
   `deckCablePath`. `ArrestingEngine` (x -7.5..8.2, floor y = 0, cylinder axis y = 1.3: cylinder on saddles, ram, crosshead with
   sheave banks on guide rails, fixed banks by the gland, reeving, lead up over a fairlead, control valve with orifice and metering pin,
   pipe, accumulator with a tick-only gauge; `stroke`, `see`, `valve` (1 open, orifice shrinks toward 0), `flow`, `spin`, `casing`
   (omit for none, 0 closed .. 1 slid open), `cableLit`, `lead`, `floor`), `ENG`, `engPoint(name, stroke)`. `FishingReel` (origin at
   the reel seat, rod +x, ~2.2 m: `bend`, `spool`, `drag`, `crank`, `dragLit`, `lineLit`, `lineTo`), `REEL`, `reelPoint(name, bend)`.
   Not in `index.ts`: import the file. Illustrations, not to scale where marked.

8z9. **Selectric** — `Selectric.tsx` (2026-12-27, for v-20261227-22): centimetres × `S` = 0.1, front (keyboard) +z, stands on y = 0,
   ~39 wide. `TypeBall` (the type element alone, centred, axis +y, printing face -z; radius 1.7 cm, 88 raised mirror-image glyphs in 4
   bands of 22, hub, black clip lever, alignment mark, seams, detent teeth; `tilt` band 0..3 continuous, `rotate` radians, `litRow`,
   `litChar` [row, col], `strike` 0..1 toward -z, `ghost`, `cm` (draw in cm), `light`, `hit`/`f`; world units by default, scale it up
   for close-ups), `ballChar(row, col)`, `ballSpot(ch)`, `ballAim(ch, from)` (the tilt and rotate that bring a character to the paper),
   `BALL`. `Selectric` (painted one-piece cover with side cheeks, `see` x-ray; 44 keys with glyph legends + function keys + space bar,
   `pressed` 0..43 / 44 space, `press`; platen with knurled knobs, ratchet, bail with rollers, paper table and paper scale; carrier on
   rail and print shaft, `carrierX` 0..1 (default over the next character), carrying the yoke, the ball (`tilt`, `rotate`, `litRow`,
   `litChar`, `strike`, `ballGhost`), the ribbon cartridge and ribbon through two guides in front of the ball; tilt and rotate tapes
   along the well to the whiffletree, `tapes` glow; inside: motor, belt, cycle shaft with cams, keylevers; paper `paperRoll` lines
   (default `lines`), `printed` glyphs on the current line, `lines` full lines above; `color`, `hit`/`f`), `SELECTRIC`,
   `selectricPoint(name, {carrierX, key})` (world units: ball, carrier, strike, ribbon, cartridge, keyboard, key, space, platen, paper,
   cover, top, rail, tapes, whiffletree, motor, knob), `charCarrierX(i)`, `keyIndex(ch)`. `TypebarMachine` (black enamel manual with
   gold lines: 40 typebars in a half-circle basket on a slotted segment, fulcrum wire, felt rest, sublevers; `swing` (i) => 0..1 or an
   array, `jam` (the bars `TYPEBAR.jam` lock just short of the paper) + `flash`; 44 round keys `pressed`/`press`; ribbon spools and
   vibrator; sliding carriage `carriageX` 0..1 with platen, knobs, paper (`paperRoll`, `printed`, `lines`), bail, scale and the return
   `lever` 0..1; `see`), `TYPEBAR`, `typebarPoint(name, {carriageX})` (strike, basket, felt, keyboard, platen, carriage, paper, lever,
   jam, ribbon, top), `typebarTip(i, swing)`. Glyphs are outline shapes from three's Helvetiker font; no figure lives in the file.
   Not in `index.ts`: import the file.
   Added 2026-12-27 (additive): `Whiffletree` (the Selectric's mechanical digital-to-analog converter, world units, x-y plane facing
   +z: a latch per code bit at the bottom hooked onto a cycle bail, a cascade of levers each joining the last lever's summing pin to the
   next input rod with its pin cut at weight / running weight, the output link up to a pulley that turns by the weighted sum and pays out
   a tape; `weights` (e.g. tilt [1, 2], rotate [1, 2, 2, -5]; a negative weight subtracts: its latch sits to the right and a rocker pushes its rod up), `code` 0/1 per latch (hooked latches glow), `bail` 0..1, `lit`, `outLit`,
   `tape`, `frame`, `hit`/`f`), `WHIFF` (layout), `whiffLayout(weights)`, `whiffSum(weights, pull)` (-1..1 of the travel, over the weights' sizes), `whiffPoint(name, weights,
   pull)` ("pulley", "out", "latch:i", "lever:k").

8z10. **Osprey** — `Osprey.tsx` (2026-12-28, for v-20261228-22): `Osprey` (a Bell Boeing V-22 tiltrotor in metres, nose +x, wheels on
   y = 0, right wing +z, from Bell/Boeing drawings: lofted 17.5 m fuselage with seams, glazed cockpit with frames and chin windows,
   radome, refuelling probe on the right, cabin windows, crew door, ramp lines, sponsons with twin-wheel main gear and a nose gear;
   a high wing 14 m across, 6° forward sweep, thick NACA section in spanwise slices with flaperon lines; a nacelle at each tip pivoting
   about the span axis, `tilt` (or `tiltR`/`tiltL`) in degrees, 0 ahead, 90 up, 97 back; each with intake scoop, exhaust glowing with
   `engR`/`engL` 0..1 (0 = the engine quit), nav light, and a three-bladed twisted, tapered proprotor 11.6 m across (`psiR`/`psiL`,
   default from `f`, opposite ways; `blurR`/`blurL` discs; `ringR`/`ringL` tip-path rings); H-tail with twin fins and rudders.
   Inside: `see` (dark x-ray fuselage) or `cut` (right cabin wall cut away) shows the cabin floor, 24 troop seats along both walls and
   `riders` 0..1 of them filled, `cabinLit`; `wingSee` (a number, or a function of span z for a patch or a wipe) and/or `shaft` show the
   interconnect cross-shaft along the aft spar (couplings, a yellow stripe so `shaftSpin` reads, hanger bearings) from the mid-wing
   gearbox to the tilt-axis gearboxes, `shaftLit`, `shaftRun` 0..1 (a glow running from the right tip to the left), `boxLit`; `podSee`
   shows each nacelle's engine and proprotor gearbox; `cutAt` (span z: the right wing, its nacelle and that half of
   the shaft left out beyond it, for a section view with an `Airfoil` cap); `wingLit`, `gear`, `flap`, `hit`/`f`), `OSP` (layout), `ospreyPoint(name, tilt)`
   (nose, cockpit, tail, centre, cabin, belly, ramp, pivotR/L, hubR/L, podR/L, exhaustR/L, wingR/L, wingRoot, wingMidR/L, shaftMid,
   shaftR/L), `rotorDisc(side, tilt)` (hub and spin axis). `DesertRun` (endless dunes with rocks, scrub and `outcrops` scrolling back with
   `travel`, far mesas; for flight shots, lower the group to fly higher) and `GhostHeli` (an x-ray single-rotor helicopter outline,
   `k`, `L`, `psi`). Pairs with Harrier's `DesertPad`, `SandRing`, `LiftJet`. Geometry only, no figures. Illustrations, not to scale.

8z11. **Starship** — `Starship.tsx` (2026-12-29, for v-20261229-22): `Starship` (SpaceX's SN15 prototype in metres, standing along +y,
   Raptor exits at y = 0, nose at `SN.h` ~49 m, 9 m across, belly (black hexagonal heat tiles) toward +z: stainless barrel with weld rings
   every 1.83 m and long seams, ogive nose with tip cap, a raceway along the leeward side, a pair of forward flaps on the nose and a pair
   of aft flaps on the tail on hinges along the hull at x = ±r with hinge fairings and actuator housings, tiles on their windward faces;
   `fore` / `aft` fold them (0 straight out, 1 tucked back; a number or [right, left]), `wrapFlaps` wraps them (e.g. `GreenHighlight`);
   the skirt, dark thrust dome and its inside; three sea-level Raptors in a triangle (`detail` "full" = the kit's `RaptorEngine`,
   "simple" = a light bell), per engine `lit` (methalox `RocketPlume`, `plume` metres), `gimbal` (radians about the ship's x axis, +
   swings the exits to the leeward side), `hot` (bell afterglow), `spark` (igniter flash); six short legs that drop out of the skirt
   (`legs`), `scorch` on the skirt; `see` turns the hull to glass over the two tanks and their common dome with the propellant `fuel` 0..1,
   lying on the belly (`level: "belly"`) or at the bottom). `SN` (layout), `snRadius(y)`, `snEngineAt(i)`, `snPoint(name)` (nose, tail,
   engines, belly, foreFlap, aftFlap, tanks, cg, skirt, legs). `StarshipPose` (holds a ship at its centre of mass: `up` 0 flat, belly down,
   nose +x; 1 upright, belly +x; `yaw`) and `snWorld(p, up, origin, yaw)` (the same pose in JS, for camera anchors and labels).
8z12. **Sewing machine** — `Sewing.tsx` (2026-12-30, for v-20261230-22): metres, y up, operator +z, hand wheel +x, needle at
   `SEW.needleX` -0.12, z = 0, cloth feeds toward -z. `SewingMachine` (a black Singer-style home lockstitch machine on y = 0: bevelled
   bed 0.40 × 0.065 × 0.18 with gold pinstripes, one extruded pillar-arm-head casting with the gold "SINGER" decal and a pillar scroll,
   chrome face plate, hand wheel with knurled stop-motion knob, spool pin and red spool, thread guides, tension discs and check
   spring, take-up lever, the red thread's whole path to the needle eye, needle bar with clamp and needle (eye, taper, tip), presser
   bar and two-toed foot, chrome needle plate with seam guides and feed-dog slots, slide plate, blue woven cloth with red stitches on
   top and white under; inside: arm shaft and bushings, crank and link to the needle bar, timing belt and pulleys (2:1) to the hook
   shaft, feed eccentric and rock shaft, the hook assembly, the feed dogs, a bobbin winder on top). Props `needle` 0 top .. 1 bottom,
   `lever` 0 down .. 1 up, `cut` 0..1 (a knife plane hides the near skin, grey cut faces), `cloth` metres moved, `glow`, `hook`,
   `loop`, `feed`, `turn`, `hookSee`, `wind`. `stitchPose(s)` returns them all consistent for s stitches (the hook turns twice
   per stitch). `HookAssembly` (own frame, case centre at the origin, axis +x, 27 mm across: silver rotary hook with race, lip,
   throat, sharp point, gib screws, hub and shaft; a bobbin case that never turns, with a notch in its rim, latch, stud and tension
   spring; a steel bobbin wound with white thread; the positioning finger loose in the notch with a gap each side; the red loop as
   a tube along a computed curve: `loop` 0 by the needle, 0.15 caught, carried round, ~0.84 through the gap under the finger,
   0.9 slipped off round the case, 1 tight; `angle` (`hookAngleFor(loop)` matches), `stop`, `finger` light, `rock`, `spinCase`
   (the white thread winds round), `bobbinGlow`, `bobbin`, `needle`, `see`, `plate`). `FeedDogs` (`phase`: rise, push, drop,
   return; `feedPose`), `NeedlePlate`, `StitchSection` (two cloth layers cut along the seam, weave on the cut face, red and white
   interlocked; `k` 0 below .. 1 in the middle), `BobbinWinder` (`fill`, `spin`), `OldMachine` (an 1850s-style machine on a
   cast-iron treadle stand with flywheel, pitman and belt; `f`). Layout `SEW`, `HOOK`, `FEED`, `WINDER`, `sewPoint(name)`,
   `needleTipY`, `leverEye`, `loopPoints`. The stage cameras' near plane is 0.05 m: wrap close-ups in `<group scale={8..10}>`.
   Also `Skydiver` (belly-down jumpsuit figure, head +x, `armIn` / `legOut` [right, left]), `Plank` (a wooden board with grain),
   `Pickup` (a pickup truck, nose +x, `brake` lights, wheel `spin`), `TestPad` (the Boca Chica landing pad: concrete pad with its ring,
   `glow` ring, sand, road, rippling sea, tank farm, high bay), `AltPole` (a ruled altitude pole, `mark` 0..1 slides a glowing marker;
   the figure goes on a `Label3D` from params) and `Fireball` (flame and smoke on `k` 0..1). From SpaceX's SN15 photos and CBS News /
   Everyday Astronaut coverage of 2021. Geometry only, no figures. Illustrations, not to scale.
8z13. **Bucket-wheel excavator** — `Bagger.tsx` (2026-12-31, for v-20261231-21): metres, turntable centre at the origin, ground
   y = 0, the cutting boom toward +x at slew 0, the wheel on the boom's +z side; wrap the place in `<group scale={0.1}>` for the
   stage's light rig. `Bagger` (after Bagger 288 and the Wikipedia bucket-wheel excavator layout: a 21.6 m wheel of 18 buckets with
   five teeth each, two rims, spokes and hub on the tip of a lattice cutting boom whose belt runs under an arched casing up into the
   machine house; a tower with stays to the boom and the counterweight boom and its concrete weight; the upper body on a toothed
   slewing ring; an octagonal substructure on three crawler groups of four tracks with instanced plates, sprockets and rollers; the
   operator's cab under the boom; a lattice discharge boom with its own belt, support and crawler; walkway and handrail; white, grey
   and red-orange paint). Props `slew`, `wheel`, `travel`/`front` (boom belt heaps), `dTravel`, `roll` (crawlers), `casing` 1 steel
   → 0 glass, `stream` (soil falling from the top bucket into the chute), `fillAt`, `lit`/`lit2`/`litK`, `litCount`, `glowBuckets`,
   `teeth`, `wheelLit`, `beltLit`, `tracksLit`, `cabLit`, `noCab`, `noDischarge`, `board`, `hit` + `f` (teeth flash on the words).
   Also `BucketWheel`, `Belt` (any conveyor along a path: belt, rollers, frame, cleats, soil heaps on `travel` up to `front`, `stands`),
   `MineFace` (terraced ring face in soil strata with a lignite seam; `bite` cuts a fresh curved slice), `PitFloor` (the bench with
   crawler ruts and the far terraced slopes), `GROUND_BELT`, `BOOM_BELT`, `DISCHARGE_BELT`, `SoilStream`, `SoilBurst`, `Excavator`
   (a 20-tonne hydraulic digger: `swing`, `boom`, `stick`, `bucket`, `load`, `roll`, `hit`), `Worker3D` (a person with a coat, hi-vis
   `vest`, `hat` hard/beanie, `walk`, `hands` IK, `lean`, `sit`), `CabRoom` (the cab inside: operators at joysticks, screens, `door`,
   crew board at `BAG.cabBoard`), `SnowYard` (a snowy driveway at dusk: house, garage, `porch` light, `cleared`, falling snow),
   `SnowShovel`. Helpers `BAG`, `BAGC`, `baggerPoint(name, {slew})`, `bucketAngle`, `bucketFill`, `bucketPos`, `hitAt`. Not in
   `index.ts`: import the file. Geometry only, no figures. Illustrations, not to scale where marked.

Rules that keep it clean:
- A cached canvas texture (`canvasTex`/`canvasTexture`) draws only the values its key names: quantize a progress
  value (`k = q(k, 8)`) before both, or a parallel render reuses one frame's picture for its neighbours (2026-12-12:
  v-20261212-71's count showed 31,47,25 after it had finished, the key rounding 0.94 to 1).
- Per-frame changes in render or `useLayoutEffect` (R3F draws in `ThreeCanvas`'s effect, after
  layout effects); `useFrame` only for camera-dependent things inside the kit.
- Per-frame values shared with the effect pass (focus, blur) are stamped with the stage's absolute
  frame (`post.tsx`), so a beat inside a Sequence can't leave a stale one behind.
- Never pass a new material per frame: `mat()` caches by its arguments; quantise animated values.
- `userData.noClip` / `noFade` keep labels and pulses out of cutaways, fades, highlights and morphs.

## Known gaps (after the sample-1 round)

Covered: research gaps 1–8 (look pass, hero models, word-timed camera, places, figures and tags,
scale tools, overlays, look morph). Still open:

- **Look**: no PCSS contact-hardening shadows, no volumetric light shafts (fog + glowing panels
  stand in), metal close to a strong light can blow out (the coin in demo 2); colours are the kit's
  cyan + the research's amber (`#FFB23E`) for figures and highlights.
- **Hero models**: procedural and stylised; a GPU card or rack seen very close is cleaner than real
  (no screws, stickers or cable runs). No data-centre campus exterior, fibre bundle, atom lattice.
- **Camera**: motion blur is a screen-space streak (radial for dives, directional for pans), not
  per-object; very fast orbits show it as a smear.
- **Places**: four sets; no wiring tunnel, campus at dusk, fin hall or volumetric shafts.
- **Fonts**: Poppins; the research proposes Barlow Condensed + Inter (owner's OK needed).
- **Later list** (not sample 1): skit cast (walk, crouch, sit, hold phone, extras crowd),
  `Inset3D` magnifier, analogy machines, diagram space, globe props.
8g. **Elevator** — `Elevator.tsx` (2026-12-03, for v-20261203-21): `ElevatorCar` (Otis's open-frame car: plank deck,
   posts, guide shoes, crosshead; `squeeze` 1 = the rope's pull holds the wagon spring bowed and its pawls in, 0 = sprung
   out into the teeth; `ghost` x-rays the frame), `WagonSpring`, `springShape(squeeze)`, `ToothRail` (a guide rail with saw
   teeth facing the car; `lit`/`litAt` glow the teeth near a height), `HoistRope` (`cut` parts it with frayed ends, `taut`
   glows it), `ropeTie(squeeze)`, `Shaft` (back wall, columns, landings; `glass`, `wall`, `brick`), `Axe`, `ELEV`
   (shared dimensions). Illustrations, not to scale.
8h. **Radio** — `Radio.tsx` (2026-12-03, for v-20261203-22): `Globe` (real coastlines from the map kit's Natural Earth
   outlines, lon 0 toward +z; `r`, `lit`), `onSphere(r, lat, lon)`, `SignalArc` (a glowing arc between two points on a
   sphere, drawn on by `u` with a bright head), `Kite` (diamond kite with a fluttering tail; `t`, `tug`), `SagWire` (a
   sagging wire with an optional travelling bead), `MastRing` (a ring of timber masts with a fan of wires), `SparkGap`
   (brass balls, a jittering spark on `fire`), `Earpiece` (an old telephone receiver), `Hut`. Illustrations, not to scale.
8i. **Turbofan** — `Turbofan.tsx` (2026-12-04, for v-20261204-21): `Turbofan` (a high-bypass jet engine, GE9X-like proportions, fan
   face at x = 0, flow toward +x, fan radius 1: nacelle with intake lip, spinner, `blades` swept fan blades turned by `spin`, `blur`
   to a disc, the core casing, and inside it a shaft, eight compressor rows, a combustor ring with flames and four turbine rows;
   `open` / `openCore` cut the near half away, `fan`, `squeeze`, `fire`, `turbine`, `shaft` light each part, `glass` x-rays the
   skin, `pylon` a strut up to a wing, `hit` frames punch it on a word), `FAN` (the shared proportions), `coreR(x)`, `BladeRow`,
   `punch`, `EngineAir` (round dots through the engine: a wide cold bypass stream and a thin core stream that turns amber past the
   fire, `ratio` cold dots per core dot), `PushArrow3D`, `WideBody` (a wide-body's fuselage and swept wing with a folding tip),
   `ScaleCar`, `GroundWorker` (a hi-vis worker for scale). Illustrations, not to scale.
8j. **Locks** — `Locks.tsx` (2026-12-04, for v-20261204-22): `LockFlight` (a canal lock flight: `n` chambers stepping up along +x,
   `LOCK` dims, chamber i's water between i*H and (i+1)*H by `levels[i]`, the sea before x = 0 and the lake past the last chamber,
   `gates[g]` swings miter gates, `flow[i]` drops water dots through the culvert under chamber i and up its floor ports, `culvert[i]`
   lights it, `open` cuts the near wall and ground away; terraced ground with seeded trees), `WaterBox` (water with a glossy surface
   and glints), `MiterGate`, `culvertDots`, `SaveBasins` (three terraced water-saving basins with pipes, `levels`, `flow`) and
   `JungleHills`. Illustrations, not to scale.
8k. **Gearbox** — `Gearbox.tsx` (2026-12-05, for v-20261205-21): a manual gearbox's synchromesh, main shaft along x. `GearboxCut`
   (the whole synchro cut open: splined shaft, `SynchroSleeve` with its fork groove and teeth on the +x face, the brass `BlockerRing`
   with an inner cone and chamfered teeth facing -x, the `SpeedGear` with slanted outer teeth, a cone toward -x and dog teeth on its
   -x face, a `LayGear` below, the `ShiftFork` on its rail, a `GearStick` and an x-ray case; `slide` 0 out → 0.5 teeth resting on
   the ring's → 1 locked into the gear, `shaft` / `gear` angles, `ringLead` half a tooth = blocking, `coneHot`, `sleeveLit`,
   `ringLit`, `dogLit` with `litColor`, `forkLit`, `stick` tilt, `caseShell`, `ring`, `lay`, `fork`), `ToothRing`, `sleeveX(slide)`,
   `ringX(slide)`, `sleeveTip(slide)` (for sparks and labels), `Tacho3D` (a dark tachometer dial, no numbers; `needle`, `color`,
   `mark` a green target band), `Stopwatch3D` (`sweep`, `press`, `lit`), `ClutchPedal` (`press`), `GEARBOX` (dimensions and
   colours). Illustrations, not to scale.
8l. **Swash** — `Swash.tsx` (2026-12-05, for v-20261205-22): a helicopter's rotor head, mast up +y. `RotorHead` (the mast, the
   swashplate as a still bottom ring on three control rods and a top ring turning with `psi` on a ring of balls, one pitch rod per
   blade up to its horn, the hub and the blades; `tiltX` / `tiltZ` tip the plate, `lift` 0..1 raises it (collective), each blade's
   pitch follows the plate's height at its place round the circle (`bladePitch`, exaggerated so the twist reads) and the disc tips
   with the plate; `split` 0..1 lifts the plate off and parts its rings; `plateLit`, `topLit`, `bottomLit`, `rodLit`, `mark` a
   blade painted white, `heat` colours blades amber steep / cyan flat, `blur`, `f` + `hit` punches), `plateRise`, `bladePitch`,
   `Rod` (a rod from a to b), `CyclicStick` (`tilt`, `lit`), `CollectiveLever` (`raise`, `lit`), `LiftArrow` (`len`), `SWASH`.
   Illustrations, not to scale.
8m. **Desmo** — `Desmo.tsx` (2026-12-06, for v-20261206-21): a valve train cut open side-on, camshaft along z, valve vertical at
   x = 0 opening downward. `DesmoHead` (Ducati's desmodromic train: one camshaft at `DESMO.cam` with an opening lobe under the top
   rocker and a bigger closing lobe with a dip over the forked bottom rocker, both cut from one lift curve so the valve follows
   `desmoLift(angle)` exactly; the top rocker presses the tip down, the fork lifts a collar on the stem; `openLit` cyan / `closeLit`
   amber, `valveLit`, `flash` the seat, `gap` glows the opening, `piston`, `closing={false}` drops the closing half, `f` + `hit`),
   `SpringHead` (an ordinary bucket-and-spring train: cam above the valve, a `CoilSpring` round the stem; `lift` overrides the
   valve so it can lag the cam and float, `hot` reds it, `springLit`, `camLit`, `blur`), `CamLobe`, `Valve3D`, `HeadSlice` (back
   wall, seat ring, cylinder walls, piston), `camBump`, `Superbike` (red sport bike with a trellis frame and an L-twin, `spin`,
   `lean`, `see` x-rays the bodywork, `engine` glows the heads, `BIKE.head`), `VintageRacer` (a small silver 1950s racer with a
   round number plate), `NightTrack` (asphalt, scrolling kerbs and floodlights; `shift`), `Dyno` (`spin`), `PitBoard` (`drop`),
   `DraftBoard` (a drafting board with the two-cam head drawn in light; `k`, `lit`), `Strut`. Illustrations, not to scale.
8n. **Rotary** — `Rotary.tsx` (2026-12-06, for v-20261206-22): a Wankel rotary engine cut open face-on (xy plane, facing +z) with true
   kinematics: the rotor turns `angle` θ about its centre, which orbits at the eccentricity at 3θ, so its tips ride the housing's
   epitrochoid (`housingPt`, `rotorCentre`). Waists top (spark plugs) and bottom (intake port right, exhaust left); anticlockwise, a
   chamber goes intake (right) → squeeze/spark (top) → power (left) → exhaust (bottom): `faceAngle(θ, k)`, `rotaryStage(c)`,
   `stageColor`. `RotaryCut` (`faces` colours every chamber by its stroke, else only face `follow`'s; `mark` paints that face's tip
   seals white; `spark`, `intakeLit`, `exhaustLit`, `chamber` strength, `rotorLit`, `shaft` shows the fixed gear and the eccentric
   shaft's marker turning 3θ), `RotorStack` (four units along z, a quarter-stroke apart, `fire(i)`), `RaceProto` (a 1990s Le Mans
   prototype in green and orange, `spin`, `see`, `engine`, `PROTO.engine`) and `TimingTower` (`lit`). Illustrations, not to scale.
   2026-12-06 add: `RaceProto` `name` paints the maker's name on its side; `ChequeredFlag` (`t`, `wave`), `FinishLine` (`w`); `TimingTower` default height 3.6.
8o. **Gauge change** — `Gauge.tsx` (2026-12-07, for v-20261207-21): a variable-gauge coach and the ramp that changes it, track
   along x, rail tops at y = 0, metres. `GaugeBogie` (no through axles: a fixed transom with lifting rollers at its ends and
   two half-frames, each carrying its own two wheels on stub axles, that slide apart under it; `widen` 0 metre → 1 standard
   gauge, `spin`, `unlock` lifts the transom's latch pins out of the half-frames' notches, `carried` lights the rollers on
   the support rails, `wheelLit`, `lockLit` + `lockColor`, `ghost`), `PanoramaCoach` (dark blue body, gold band, panoramic
   windows, doors; `widenFront` / `widenRear`, `raise` lifts the body by `GAUGE.rise`, `bodyLit`, `ghost`, `lit`),
   `ChangeRamp` (metre rails in, standard rails out, raised support rails under the rollers, unlock rails, angled guide
   rails between the wheels; `support`, `unlockRail`, `guide` glows, `shed`), `GaugeTrack` (`half`, `x0`, `x1`, `lit`),
   `Platform`, `Shed`, `LampPost`, `AlpHills`, `gaugeAt(x)`, `halfGauge(k)`, `sillY(raise)`, `GAUGE`. Illustrations, not to scale.
8p. **MAX gear** — `MaxGear.tsx` (2026-12-08, for v-20261208-21): a stretched narrow-body jet and its semi-levered main gear, nose
   toward +x, origin on the ground between the main wheels (so `pitch` rotates about the wheels' contact). `MaxJet` (`len`
   (`JET.long` / `JET.short`), `pitch`, `extend` (the leg's piston slides out by `JET.ext`, lifting the body), `shrink` (the
   shrink link pulls the piston up by `JET.shrinkBy`), `retract` (legs fold inboard about x), `spin`, `ghost`, `bodyLit`,
   `stretchLit` (the stretch section ahead of the wing), `tailLit`, `pistonLit`, `leverLit`, `linkLit`, `legLit` + `legColor`,
   `wellLit` + `wellColor` (the wheel wells), `bellyOnly`, `f` + `hit`), `MainLeg`, `Runway` (`shift` scrolls the centre line and
   edge lights), `DesertRidge`, `mountY`, `bellyY`, `tailPoint`, `tailClear(len, extend, pitch)`, `JET`. Illustrations, not to scale.
8q. **Big Boy** — `BigBoy.tsx` (2026-12-25, for v-20261225-21): Union Pacific's 4-8-8-4 articulated steam locomotive in metres, nose
   toward +x, rails on y = 0, origin at the rear driver set's centre. `BigBoy` (boiler, firebox, cab and rear engine rigid; the front
   engine on the hinge pin at `BB.hinge`: `swing` yaws it, `wheelTurn` turns the drivers and drives side rods, main rods and crossheads,
   `xray` shows the frames, hinge, bearing and fire tubes, `split` tints front blue / rear orange, `gap` pulls the front off the pin,
   `lead`/`trail` + shifts, `tender` + `tenderYaw`, `smoke`, `steam`, `f`, `headlight`, `number` (a params.fig string), `highlight` +
   `hot`), `CurvedTrack` (rails, instanced ties, ballast on an arc; floor at `TRACK.base`), `bigBoyOnTrack(s, radius, side)` (spread
   it onto `BigBoy`), `bigBoyPoint`, `bigBoyWorld`, `trackPose`, `trackPoint`, `BB`, `TRACK`. Not in `index.ts`: import the file.
8q2. **Big Boy route and steam pipe** — `BigBoyRoute.tsx` (2026-12-25, for v-20261225-21; additive, reads `BigBoy.tsx`): `ROUTE` /
   `Route` (straights and arcs in a row), `routePose`, `routePoint`, `bigBoyOnRoute(s, route)` (`bigBoyOnTrack` on such a line, so the
   front engine swings as it runs from a straight into a curve or through a reverse curve), `RouteTrack` (a `CurvedTrack` per segment,
   `glowSeg(i)`), `Follow` (holds a placed locomotive at the origin and moves the world under it: a tracking shot with fixed anchors),
   `pipeEnds(swing, side)` and `SteamPipe` (boiler to front cylinder: a two-piece ball joint on the boiler end with `ball` glow and `open`
   glass socket, a slip sleeve on the chest end, `flow` steam dots; or `rigid` + `crack`, a straight pipe that bends, breaks off and
   blows red), `ShoulderGhost` (a glass ball-and-socket shoulder, `turn`, `k`), `Rod`. Not in `index.ts`. Illustrations, not to scale.
8r2. **Raptor** — `Raptor.tsx` (2026-12-25, for v-20261225-22): rocket engines in metres, nozzle exit centre at the origin, standing
   along +y, +z toward the camera (cutaways open the +z half). `RaptorEngine` (full-flow staged combustion, ~3.2 m tall, 1.3 m bell:
   methane turbopump and fuel-rich preburner at -x, oxygen turbopump and oxygen-rich preburner at +x, each pump on its own shaft with
   inducer, impeller, turbine and stator; hot-gas ducts into the injector dome; injector posts; copper liner with instanced cooling
   channels inside a steel jacket; coolant manifold on the bell; dark bell; gimbal, mount plate, two actuators; inlet, cross-feed,
   igniter and purge lines, valves, instanced bolts. Props `cut`, `fuelFire`, `oxFire`, `fuelSpin`, `oxSpin`, `mainFire`, `flow`
   (phase) + `flowK` + `streams` (methane blue, oxygen pale, hot gas orange, exhaust), `highlight` + `highlightColor`, `plume`,
   `plumeLen`, `actuate`, `f` + `hit`), `RAPTOR`, `raptorPoint`, `raptorStreamAt`, `raptorRadius`; `MerlinEngine` (gas generator: one
   turbopump with gas generator on top, exhaust pipe down the +x side; `dump` pours a dark sooty stream from it; `cut`, `spin`,
   `mainFire`, `ggFire`, `flow`, `highlight`), `MERLIN`, `merlinPoint`, `merlinStreamAt`; `RocketPlume` (methalox with shock
   diamonds, or kerolox), `SootStream`, `STREAM_COLORS`. Not in `index.ts`: import the file.
8r3. **EUV source** — `EuvSource.tsx` (2026-12-26, for v-20261226-21): ASML's EUV light source, plasma point at the origin, optical
   axis +y, +z toward the camera (the cut opens the +z half), the vessel 2.8 across. `EuvVessel` (steel shell with body, bottom dish and
   cone, flanges with instanced bolts, viewports, tin-debris vanes, EUV sensors, a blank `plate`; the ellipsoid collector with one focus
   on the plasma and one on the exit, iridescent multilayer coating, central hole, struts and water lines; the droplet generator on the
   upper -x wall (nozzle, wall flange, bellows, barrel, heater bands, end cap, tin feed and cables) and the catcher opposite; the IF
   aperture, gate valve and exit tube; the CO2 laser port and window under the collector; vacuum line and pump, hydrogen line; stand and
   plinth on `EUV.floorY`. Props `cut`, `mirrorLit`, `cone` (light cone mirror to exit, then the beam leaving), `rays` (plasma to
   mirror, then to the exit), `nozzleGlow`, `plate`, `base`, `f` + `hit`), `TinDrop` (`state` 0 round liquid, 1 pancake with a crinkled
   rim (morph), 2 blazing violet-white plasma with round sparks, 3 gone; `size`, `at`, `face` tilt, `f`, `seed`, `light`), `DropStream`
   (drops from the nozzle through the plasma point: `f`, `speed`, `spacing`, `size`, `streak`, `fade` distance past the point, `clear`
   room for a TinDrop there, `k`), `euvDrops` (the same positions in JS), `LaserPulse` (`from`, `to`, `k` 0..1 draws on, 1..2 fades;
   `power` 0 thin red pre-pulse, 1 thick orange-red main pulse; impact flare, `color`), `LASER_PATH`, `EUV`, `euvPoint`, `EUV_COLORS`, `EuvLiner` (bolted inner liner panels on the back half, so close shots inside the vessel are not a flat wall).
   `EuvScanner.tsx`: `EuvScanner` (v-20261220-22's `Scanner` with a `feed` beam in from the source side and `beam` down the mirrors onto
   the wafer), `EUV_SCANNER`, `EUV_CLEAN` (that video's cleanroom backdrop). Not in `index.ts`: import the files. Illustrations, not to scale.

8r4. **Breaker** — `Breaker.tsx` (2026-12-28, for v-20261228-21): a DIN-rail miniature circuit breaker (thermal-magnetic MCB) cut open,
   after the ABB S200 / Schneider iC60 / Hager MCN section drawings and US patent 1,629,640; millimetres × `MCB.S` = 0.03, drawn side-on,
   cut face toward +z, front (lever) +x, DIN rail -x, line terminal on top. `MCBreaker` (two moulded case halves with pockets and bosses,
   `open` slides the front half away, `back` x-rays the back one; the lever on the nose with its red/green flag (`lever` 1 ON .. 0 OFF) and its
   link to the latch; the latch pawl (`latch`, `latchLit`) and the trip bar (`trip`); the moving contact arm on its pivot with its silver
   contact (`contacts` 0 closed .. 1 open, `contactLit`) and the opening spring (`spring`, `springLit`); the fixed contact on its bracket, the
   two arc runners and the arc chute of split steel plates (`arc` 0..1: born at the gap, driven into the plates, split, gone); the solenoid:
   bobbin, `MCB.coil.turns` windings lit one by one (`coilLit`), steel yoke, pole piece, plunger and striker pin (`plunger` 0..1,
   `plungerLit`), field loops (`field`); the bimetal on its copper foot with the braid from the arm (`bend` 0..1 reaches and pushes the trip
   bar, which then frees the latch unless `trip`/`latch` are given; `heat`, `stripLit`, `stripApart`, `stripGrow`); the calibration screw;
   two box terminals with screws and wire ends; the copper path lit by `current` (gold, or orange with `hotPath`); `coilDim`/`stripDim`;
   `rail`; `f` + `hit`), `MCB` (layout), `mcbPoint(name, state)` (lever, leverTip, flag, coil, coilTop, plunger, pin, contacts, fixed, moving,
   arm, spring, strip, stripTip, trip, latch, chute, top, bottom, braid, rail, front, back, empty), `mcbPath(state)` (the current's path,
   top terminal → coil → contacts → braid → strip → bottom), `alongPath`, `armTipMm`, `stripTipMm`, `mcbTip`; `BimetalStrip` alone (`bend`,
   `heat`, `apart`, `grow`, `lit`, `edge`), `FieldLines`, `ArcFlash`, `MCBClosed` (a whole closed breaker for a row), `BreakerPanel` (a
   home consumer unit round slot 0: steel box with its +z side cut away, DIN rail, comb busbar `lit`, `n` closed breakers toward -z with
   `levers`, an open `door`), `panelSlot(i)`. Not in `index.ts`: import the file. Illustrations.
8r5. **Home wiring** — `HomeWiring.tsx` (2026-12-28, for v-20261228-21): the house around a breaker in 10 cm units. `PlasterWall` (x-y
   plane, face at z = 0, studs, a cut-away window `hole` opened by `cut`), `HouseCable` (a sheathed two-wire-plus-ground cable along points:
   `cut` opens the jacket, `warm` + `warmK` an orange warmth creeping along it, `surge` a bead at u, `flood` the whole cable lit, `smoke` and
   `flame` along `burnAt` (`smokeSize`), `char` blackens the jacket there, `trail` a glowing wake behind the surge, `wiresLit`; the
   conductors lie side by side across the run; `hit` swells it), `pathAt`, `Flame3D`, `Smoke3D`, `WallOutlet` (US duplex, `plug`, `lit`, `cord`), `CordTube`,
   `SpaceHeater` (`on` glows its rods, `spin` the fan, `hit`), `WallClock` (no numerals; `minute`, `hour`, `second`), `Nail` (`out`,
   `lit`, `hit`), `Hammer` (`swing`, children ride at the grip), `UprightVacuum` (a red bagged upright: floor head with brush-roll window and headlight, rear wheels, motor housing, cloth bag,
   fill tube, chrome handle with D-grip, switch and cord hooks; `on`, `spin`, `cord`), `Kettle` (`on`, `steam`),
   `CeilingLamp` (`on`, `power`), `Hand3D` (`point` the index finger, `grip`, `sleeve`), `Eye3D` (`blink`). Not in `index.ts`.

8r6. **Galaxy** — `Galaxy.tsx` (2026-12-29, for v-20261229-21): Lockheed's C-5 Galaxy in metres, nose +x, ground y = 0, right wing +z,
   from the USAF C-5M fact sheet and Lockheed drawings: a 75 m fuselage of superellipse sections with the flight-deck hump and its
   windscreen, high wing swept about 25° with anhedral, four turbofans on pylons, T-tail, aft upsweep, upper-deck windows. Inside, the
   cargo bay (floor with roller rails, walls with ribs, ceiling lamps lit from the nose back by `bayLit`/`bayRun`), the upper deck and the
   flight deck's seats and panel (`crew` children ride there; `deckLit`). `visor` 0..1 swings the whole nose up on its hinge over the
   flight deck (`visorAngle`), `ramp` 0..1 folds the front ramp from upright down to the ground, `aft` swings the two clamshell doors
   out, `aftRamp` lowers the rear ramp (`rampDown`, `rampToes`); `kneel` 0..1 shortens the four main legs (each on a six-wheel bogie,
   two wheels in front, four behind) and the four-wheel nose leg so the body sinks `GAL.drop` while the tyres stay on the ground;
   `gearSee` x-rays the gear pods, `gearLit` lights the legs, `tyreLine`, `chocks`; `see` x-rays the skin (ceiling and decks drop out
   so the bay reads from above), `cut` [x0, x1] leaves the near side out over that run, `ghost` draws it all as a blueprint x-ray,
   `sealed` + `wall` a generic rear-loading jet with a shut red front wall; `seam`, `aftSeam`, `belly` glow lines, `rampLit`,
   `daylight` (light through the open tail), `inside`, `hit`/`f`. `GAL` (layout), `galaxyPoint(name, kneel, visor)` (nose, hinge,
   frontDoor, floorFront, floorRear, bay, cockpit, deck, gear, pod, noseGear, wing, tail, fin, rearRamp, frontRamp, centre),
   `galSkin`, `galWing`, and `Apron` (a desert air-base apron: slabs with joints, a taxi line at z = `line`, far hangars and ridges).
   `Convoy.tsx` (same video): `Abrams` (an M1-shaped tank: tracks, seven road wheels a side, skirts, glacis, angular turret, gun;
   `turret`, `gun`, `roll`, `lit`), `ArmyTruck` (cab-over three-axle truck, `bed` "cargo" | "flat" at `TRUCK.bedY`, `roll`, `reverse`,
   `brake`), `Pickup` (with a `Bust3D` driver, `turn`, `steer`, `reverse`; hitch at `PICKUP.hitch`), `UtilityTrailer` (origin at the
   hitch), `HeightPole` (striped pole, cyan `mark`, amber `ring`), `PerimeterFence` (chain-link, `gap` gate), `WrightFlyer` (the 1903
   Flyer, `prop`) and `TapeRun` (a measuring tape unreeling `from` → `to` by `k`). Not in `index.ts`: import the files. Illustrations,
   not to scale in the moving parts.

8r7. **EMALS** — `Emals.tsx` (2026-12-31, for v-20261231-22): USS Gerald R. Ford's electromagnetic catapult and the older steam
   catapult, metres, track along +x (bow +x), deck top y = 0 (General Atomics 2017/2022, IEEE Spectrum Jan 2004). `FordDeck` (the bow
   section of a flight deck: extruded plan with a hole per track, `tracks` [{ z, head, band, lit, pattern, field, shuttle, pick, pickK,
   see + seeX (cover plates turn to glass over a range, cyan slot edges), lift + liftFrom (plates lift off and slide aside in turn), lamps,
   trough, open, hit }], painted foul and track lines, the lowered blast deflector, edge lights, an `island` with lit windows, radar
   faces and mast, a hull block whose top clears the troughs (`hull` false for a cut-away); `day` the older carrier's lighter deck),
   `EmalsTrough` (the trough under a track, top y = 0: walls (`open` drops the near one, `see` glass), ribs, two stator rows of
   laminated iron cores with copper coil end-turns (instanced) that glow blue by `waveLit` along a travelling `head`, a `pattern(i)` or
   `lit`/`pick`; `field` loops across the gap; feeders, busbars, shuttle rails; `shuttle` x), `EmalsShuttle` (armature plate in the
   gap, carriage, rollers, neck, tow block above the deck), `LaunchBar` (on a Hornet's nose gear, `down`, `lit`), `DropTank`,
   `RotorGen` (an energy-storage generator, axis x: bedplate, pedestals, ribbed housing that turns to glass on `see`, four thick rotor
   disks with rim magnets and a white stripe turning by `spin`, `blur` discs, `charge`/`drain` glow in the air gap, `feed` cables),
   `SteamCat` + `STEAM` (two slotted cylinders under the track with sealing strips and flanges, pistons with spears at `piston` and the
   shuttle, steam behind them `fill`, launch valves `valve`, the receiver tank, the water brake, the lagged steam main `main` down to
   the reactor plant; `see`), `ReactorRoom` (a shielded compartment: pressure vessel with drive housings, steam generator, hot and cold
   legs, warm `glowK`; no flames), `HullCut` (a cut-away hull: side shell, frames, deck `levels`), `SteamCloud` (soft shaded steam
   puffs as sprites that boil out of a line, swell, roll and thin by `k`), `DeckHand` (flight-deck crew: jersey colour, cranial,
   goggles, float vest; `crouch`, `point`, `walk`, `turn`), `LaunchConsole` (catapult control desk and screen: coil cells `cell(i)`
   along a track line, two push sliders `push`, `pushLit`; no numbers), `Passage`, `PowerCables` (`lit`, `spark` + `stop`),
   `JunctionBox`, `HatchDoor` (watertight door, eight dogs, `open`, `leak` light round it, status `lamp`), `NightSky`, `NightSea`,
   `TinyCarrier` (a small drawn carrier for a TV screen, `jetX`, `dry`), `Rod3`, `EMALS`, `statorXs`, `waveLit`, `launchX`. No
   lettering or hull numbers. Not in `index.ts`: import the file. Illustrations, not to scale in the moving parts.

## Materials and bevels

Aim for a Blender-render look: no surface is perfectly even and no edge is razor sharp.

- **Materials**: use `mat(preset, colour)` (Proc.tsx) or the presets in `materials.ts`:
  `brushedAluminium()`, `steel()`, `chrome()`, `copper(hue)`, `paintedMetal(colour)`,
  `plastic(colour, gloss?)`, `rubber()`, `ceramic()`, `concrete(tint)`, `screen(glow)`, `glass()`.
  Each carries subtle imperfection maps from `textures.ts` (roughness variation and fingerprints,
  fine scratches, brushed streaks, a micro surface normal, grime as ambient occlusion) and keeps the
  colour you pass. `upgrade(colour, { metal, rough })` picks the nearest preset for a plain colour.
  A material you build yourself gets the same treatment with `finish(new THREE.MeshStandardMaterial({...}))`
  (optional hint: `"metal" | "brushed" | "chrome" | "paint" | "plastic" | "gloss" | "rubber" | …`).
  Never a bare `<meshStandardMaterial color=…/>` on a hero part. Glows (emissive ≥ 1) are left alone.
- **Glass**: `glass()` is cheap alpha glass. `glass(c, { real: true })` uses physical transmission
  (refraction), which renders the scene a second time every frame: one hero part at most, never on
  many small parts.
- **Bevels**: `<Block>` is already rounded. For a plain box use `<BevelBox args={[w, h, d]} … />` or,
  inside a `<mesh>`, `<BevelGeometry args={[w, h, d]} />` instead of `<boxGeometry>` (radius 3% of the
  smallest side; thin plates stay plain automatically). For a 2D outline use `bevelExtrude(shape, depth)`
  or `useBevelExtrude(key, make, depth)`. Keep plain boxes for instanced crowds (sleepers, bricks):
  a bevelled box has ~16× the vertices.
- All of it fades with `fadeTree` (materials are cloned per mesh; maps are shared).
8x3. **Valkyrie** — `Valkyrie.tsx` (2027-01-01, for v-20270101-21): `Valkyrie` (an XB-70-shaped six-engine bomber, nose toward +x, the wing's
   upper surface on y = 0, +z the right wing, units ~4 m: lathed needle fuselage with canopy, pitot and canards, cranked delta wing with
   panel lines and elevons, outer panels on x-parallel hinge lines `droop` 0 level → 1 down 65 deg (`droopL`/`droopR`), hinge joints
   `hingeLit`, `tipLit`, `wallLit` lights their inner faces as walls, `lost` a red outline of the level panels; the two-duct intake box
   `intakeLit` with the splitter wedge `wedgeLit`, six nozzles `burn`/`burnN`, twin fins `finLit`, `shock` a half cone from the wedge's
   tip back under the wing with `shockFlare`, `lift` arrow, `trail`, `ghost`), `ShockAir` (round air dots streaming back in the plane's
   frame: `squeeze` bunches them amber behind the shock, `leak` spills them past flat tips, `trap` holds them between lowered ones,
   `thin`), `MachMeter3D` (a dial, needle on `k`), `VAL`, `valPoint(name, droop)`. From NASA Armstrong's XB-70 fact sheet.
   Illustrations, not to scale.
8x4. **Titanic** — `Titanic.tsx` (2027-01-02, for v-20270102-21): the Olympic-class machinery in metres, +x forward. `TripleEngine`
   (one four-cylinder triple-expansion engine, cylinders LP/HP/IP/LP fore to aft at 97/54/84/97 in, 75 in stroke: bedplate, main
   bearings, crankshaft with webs and pins on `crank`, rods, crossheads in guides, piston rods, glands, A-frame columns, cylinders
   cut open on `see` with pistons and `steam` fill per cylinder, lagging bands, covers with bolts, valve chests, Stephenson eccentric
   rods, receivers, main steam pipe, exhaust pipe, platforms with gratings and brass handrails, turning gear, thrust block; `lit`,
   `puff`, `exhaust`, `shaftLit`), `tripleCyl(i)`, `TurbineLP` (the Parsons low-pressure turbine: split casing whose top lifts on
   `open`, a drum with 14 instanced blade rings taller toward the exhaust, `spin`, `rings`, `blur`, `shaftLit`), `TitanicStern`
   (the stern below the waterline: lofted red hull, rudder on its stock, a 4-blade middle propeller and two 3-blade wing propellers on
   bossings and A-brackets, `wing`/`mid` angles, blur, lit shafts, a glowing `ask` "?"), `Propeller3D`, `BoilerFace` (Scotch boiler
   fronts, furnace doors glowing on `fire`), `SteamFlow` (round dots streaming along a path), `SteamPuff`, `PipeRun`, `RevDial3D`
   (a brass revolution counter, no numbers), `BladeRing3D`, `Kettle3D`, `UnderSea` (motes, light shafts, sea bed). Illustrations,
   not to scale.
