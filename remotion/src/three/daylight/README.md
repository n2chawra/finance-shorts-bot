# The daylight kit (`remotion/src/three/daylight/`)

Realistic daylight 3D for **Kaise Chalta Hai** (`channels/kaise-chalta-hai/`, Hindi engineering explainers):
a real place in sunlight, the machine working in it, then the machine cut open so the viewer sees the
mechanism move. Born from the hand-pump sample (`remotion/src/labs/handpump/HandPumpSample.tsx`, owner-approved
2026-11-29), which is the reference video: read it before directing a beat.

It lives under `three/` so the pipeline treats a video that imports it as 3D (WebGL on, `renderer/remotion.py`
`uses_three`; `HOOK_IMPORTS` allows `../../three/`). Every piece is a pure function of the frame.

## What is shared, what is made per video

**Shared (the look, never the content):** the light, the camera grammar and the materials.

- `stage.tsx` — `DayStage` (painted sky dome, low sun from behind-left with soft shadows, ambient occlusion,
  ACES, a light vignette, `fog`/`fogColor`, `focus` lens, `size` for an inset), `ShotCamera` + `Shot`
  (each shot glides between two poses for its whole length: never a still camera), `shotPose`,
  `lensFocus`, `SkyDome`.
- `materials.ts` — procedural surfaces: dirt, brick, concrete, painted iron, galvanised steel, soil
  strata, water streaks, leaves, bark. Pass your own colours and seeds.
- `flow.ts` — `simulate()`: water (or any fluid) inside a cut-open machine, integrated from the
  machine's own motion: gulps as bands, tracers that move with the right physics. Reuse it for any
  pump, valve, pipe, cylinder.
- `models.tsx` — building blocks: `CutTube` (a pipe sliced toward the viewer with red section edges),
  `Person` (a villager with two-bone arms that hold any point), `Bucket`, `Matka`, `Stream`,
  `Village`/`Yard` (a starting set), and the hand pump's own parts (`HandPump`, `Cutaway`, `Well`).

**Made new for every video (owner, 2026-11-29: "don't make every video use the same things"):**

- **The machine.** Model the topic's own machine in the video's folder (`remotion/src/videos/<id>/`) from
  primitives, `RoundedBox`, lathe and extrude shapes, with its real proportions. Never re-dress the hand
  pump.
- **The place.** A railway yard, a kitchen, a construction site, a factory floor, a street, a river bank:
  wherever the machine really works. `Village` is the hand pump's place; another topic gets its own set
  (re-use materials, not the set).
- **The people.** `Person` with different clothes, skin, size and pose per video (a cook, a driver, a
  mechanic, a child); none when the machine works alone.
- **The light and time of day.** Pass a different sun angle, haze and sky per video (morning, noon,
  evening, overcast, indoor work light).
- **The camera route and the explanation device.** Not always the same cut-away: an exploded view, a
  glass casing, a slow-motion strike, a side section, x-ray, a scale comparison, a race between the
  old way and the new. The inset (cause next to effect) is a tool, not a fixture.

The variety rules (`generator/variety.py`) and the craft gates (`renderer/craft.py`) still apply.

## The grammar (from the reference)

1. **A real problem in a real place first** (the first second shows the machine working, not a title).
2. **The old way** in a few seconds, so the invention has a reason.
3. **Inside, moving.** The mechanism is never explained still: the machine runs at real speed while
   the line is spoken; the part the line names moves on its word (a valve snaps, a gear meshes, a
   piston lifts). If the voice explains and nothing on screen moves, the beat is wrong.
4. **Cause and effect together**: the hand/handle/switch and its effect in one frame (an inset, a split,
   or a camera move that carries one to the other).
5. **The payoff** back in the real place, ending on the first frame's view (loop).
6. **Pace** (owner, 2026-11-29): the camera flows while the story stays in a place (`match` between beats,
   one continuous move per idea); a plain cut, on a word, only when the story changes place or scale (2–4
   in a Short); a whip at most once and only if a jump needs it; no whoosh on cuts or moves. No captions.
7. Tools the niche's hits use well, to choose by story (never a template): a failure shown before its fix,
   a machine built up part by part, a small part lifted onto a stand for a close look.

## Render

Heavy scenes: keep one WebGL context per frame (insets via drei `RenderTexture`, never a second
`ThreeCanvas`), allocate geometry once (scale unit shapes per frame), and render with 2–4 tabs.
On the PC: `node scripts/lab-render.mjs <Composition> <out.mp4>` (env `CONC`, `FRAMES`, `SCALE`).

## Pieces added by video runs

| file | piece | what it draws |
|---|---|---|
| `rack.tsx` (v-20261130-71) | `Hillside`, `Track`, `Engine`, `Pinion`, `RackDrive`, `Coach`, `Train`, `Slope`, `GradientPost`, `LevelLine`, `Steam`, `Sparks`, `camAt` + `Cam` | a rack railway on a misty tea-garden hillside: metre-gauge track with an Abt rack (two staggered toothed bars, `rack` 0..1 sinks it away), a black steam tank engine whose pinion rolls tooth-in-gap along the rack (`pinionRot`), its rack drive (crank, piston rod, cylinder), `glass` turns the near frame and tank see-through, `hot` warms the pinion; blue-and-cream coaches above it; a gradient post whose figure (from `params.fig`) paints on; a free camera on eased keys (`world()` turns track coordinates into the world) |
| `pin.tsx` (v-20261201-71) | `SafetyPin` (+ `pinPoints`, `PIN`, `SHUT`, `OPEN`), `StraightPin`, `Finger`, `ClothFold`, `ClothSheet`, `TableTop` (+ `woodMap`), `Scissors`, `Spool`, `Tape`, `OilLamp`, `Pliers`, `WireCoil`, `Sheet` (+ `paperTex`), `NotePile`, `PriceBand`, `SealStamp`, `InkPot`, `TailorShop`, `HuntRoom`, `NamePlate`, `StandSet`, `ClerkDesk` | a safety pin from one steel wire that morphs straight → coil wound in its middle (`coil`) → folded in two (`fold`), a point that sharpens (`point`) and a cap that folds shut (`cap`); the pointed arm swings about the coil (`open`), pressing it down winds the coil tighter (`press`); a straight dress pin, a fingertip/thumb, red cloth with a fold the arms pass through; a tailor's shop by a sunny window, an old workshop room with an oil lamp, calendar (year from `params.fig`) and name plate, a studio sweep with a brass stand, a clerk's desk; paper sheets (IOU, calendar, patent, price band) whose figures come in as props. Units are centimetres |
| `pen.tsx` (v-20261201-72) | `BallPen` (+ `PEN`), `PenHand`, `PenCup`, `croreText`, `Notebook`, `InkLine`, `Blot`, `FountainPen`, `Sleeve`, `Letter`, `InkBottle`, `OldStreet`, `Puddle`, `Marble`, `WetTrail`, `DoorPlate`, `TipSection`, `TipPaper`, `PenHeap`, `CountTag`, `Classroom`, `EditorDesk`, `ShopCounter` | a clear hexagonal ballpoint with a full blue ink tube (`ink`), a hand holding it point-down (sleeve off frame), a ruled notebook and the handwritten ink line it draws (`len`, `wet`, `smear`), a blot that swells; a fountain pen with a gold nib and a jacket sleeve that smears; a rain-wet cobbled street of old houses, a puddle that mirrors the sky, glass marbles that roll (`roll`) and the wet trail one leaves; the tip cut open (brass socket and lip, steel ball that turns on `spin`, rises in on `ballY`, seals on `seat`, ink film on `film`) over paper with its line; a heap of pens pouring onto a stationery counter (`k`, instanced) and a count tag whose figure comes in as a prop. Units are centimetres |
| `rocket.tsx` (v-20261202-71) | `Rocket` (+ `RKT`), `CoreStack`, `Booster`, `Satellite`, `Plume`, `Smoke`, `JointFlash`, `HighSky`, `SeaBelow`, `CloudDeck`, `EarthBelow`, `LaunchPad` (+ `PAD_Y`), `PadBoard`, `PadCloud`, `Casuarina` | a white three-stage launch vehicle in metres: a liquid core with two engines, two solid strap-on boosters (flag and name painted on), a cryogenic top stage, a wide two-half nose cover and a gold-foil satellite; flickering flames (`boost`, `core`, `cryo`; blue for the cryogenic stage), a smoke trail; boosters swing off and fall (`bSep` frames since separation) with a joint `flash`, the core drops (`coreOff`), the nose cover splits and falls away (`fair` 0..1 opens, past 1 falls, gone at 5), springs push the satellite off (`sat`), its mass tag from a prop (`tag`); `glass` turns the skins see-through to show the boosters' solid fuel burning from the bore outward (`burn`) and the core tanks' level (`level`), `steel` turns a booster bare grey; a sky that darkens with height (`dark`), the sea and coast far below (`scroll`), a cloud deck, the Earth's curve with a glowing rim; a coastal launch pad (deck, flame trench, umbilical tower, four lightning masts, casuarina trees, the sea) with a board whose figure comes in as a prop and a ground cloud from the trench (`PadCloud`) |
| `viaduct.tsx` (v-20261203-71) | `VIA` (+ `DECK`, `VIA_SUN`), `Pier`, `BoxGirder`, `Viaduct`, `LaunchingGantry` (+ `GANTRY`, `hookY`, `dropFor`), `Transporter` (+ `TRANS_TOP`), `StraddleCarrier`, `Mould`, `PumpBoom`, `SegmentalSpan`, `Worker`, `SiteBoard`, `Fields`, `CastingYard`, `CityRoad` | a railway viaduct built a whole span at a time, in metres along x: concrete piers with hammerhead caps and four bearings, a full-span hollow box girder (`cut` clips the concrete's height in a mould; a stencil on its web takes a label and figure as props), a row of piers with finished spans up to `builtTo`; the yellow launching gantry (two truss main girders, legs that lift on `legUp`/`midUp`/`rearUp` so it walks forward, two trolleys at `tA`/`tB` whose cables reach down `drop` to a lifting beam); the blue many-wheeled girder transporter (wheels turn on `roll`, `load` carries a girder); the orange straddle carrier (portal crane on big tyres, hooks at `hook`, carries a girder); the casting mould (side shutters open on `open`, rebar cage, concrete rising on `cast`) and a concrete pump's boom pouring; an older segmental bridge (short segments rise one by one on `n` and slide together on `joined`) under a blue launching girder; a site worker in an orange vest and hard hat; a sign board whose label and figure are props; green fields with a tree line and huts, a casting yard with stacked spans, a city road with flats and moving cars |
| `vandebharat.tsx` (v-20261204-71) | `VBX` (+ `AXLE_Y`, `VB_SUN`, `GEAR`, `MOTOR_DX`, `BLUE_I`, `ORANGE_I`), `Rails`, `Catenary`, `Bogie`, `Pantograph`, `Current`, `VandeBharat` (+ `vbCoachX`, `isMotorCoach`, `pantoCoaches`), `Locomotive`, `OldCoach`, `OldTrain` (+ `LOCO`, `oldCoachX`), `Sparks`, `Countryside`, `CoachBoard`, `Station`, `LinesideBoard`, `Cab` (+ `CAB_SCREEN`, `CAB_SCREEN_Z`) | an electric multiple unit and a locomotive-hauled train on broad-gauge double track, in metres along x: the white-and-blue Vande Bharat with an extruded aerodynamic nose, coaches whose bodies turn see-through on `see` (floor and seat rows show), bogies with turning disc wheels and, on motor coaches, a traction motor beside each axle whose small gear meshes the big axle gear (`open` turns the case and near frame/wheel to glass, the copper-barred rotor spins), pantographs pressing the contact wire (`spark`), round current tracers spreading from the pantograph to the motors (`power`, blue) or back up to the wire (`regen`, orange); a red six-axle locomotive (`see` shows a motor over each axle, `hot` warms its wheels) hauling maroon coaches whose couplings light as they pull (`taut`); wheel sparks; catenary masts and wires; dry fields with trees and a far city edge; a high station platform with a canopy, waiting people and a hanging coach board whose label and figure are props; a lineside chevron board; the driver's cab inside the nose (speed dial with no numbers, `speed`; a desk screen whose label and figure are props, `screen`; a power lever, `lever`; a seated driver) |
| `study.tsx` (2026-12-04, study rules) | `MisconceptionMorph`, `SegmentSpotlight`, `ContactStress`, `CutawayReveal`, `EvolutionTimeline`, `FaultHighlight` | explanation devices that wrap the video's own models: the model morphs into the wrong idea's geometry and an arrow's force makes it sag or buckle (bent in the vertex shader; give it segments along x); one part turns bright solid and lifts out while the rest darkens; red particles stream down from a contact point; body parts slide off and fade while the camera goes in to the gears; a machine's historical stages morph one into the next behind a rising glowing ring, earlier ones stepping back onto a row; friction (hot glow and sparks) or a leak (bright droplets and a pool) on the old design before the fix |
| `howrah.tsx` (v-20261206-71) | `HB` (+ `HB_SUN`, `topH`, `RIVER_ARM`, `LAND_ARM`, `MIDDLE`, `TOWER`), `Side`, `Middle`, `HowrahBridge`, `Roadway`, `River`, `Banks`, `Vehicle`, `Ferry`, `GhostPillar`, `BoatBridge`, `Steamer`, `Cart`, `LoadFlow`, `JointPlate`, `Punch` | a balanced cantilever bridge in about 2 m units along x: two steel towers on the banks (climb panel by panel on `tower.k`), each with a river arm and a land arm (instanced truss members that grow out from the tower on `k`, glow on `glow`), arms that tip about the tower (`droop`) and a land end tied down to its anchor block (`tie`, `tieGlow`), a middle span hung between the tips (`drop` lowers it in, `joint` flashes the hangers), roadway with footpaths; the muddy Hooghly (flows), embankments with ghat steps, a seeded city and Howrah station's red-brick front; buses, lorries and taxis; a rocking ferry; a see-through pillar that rises, turns red and sinks; the old floating bridge of moored boats whose middle swings open (`open`), a steamship with smoke, bullock carts; glowing beads that run the load from the middle along the arms into the towers and down (`k`); a gusset plate whose rivets punch in red-hot and cool (`rivets`), a nut and bolt that fall away (`bolt`) and a bronze plaque whose label and figure are props; `Punch` gives any group a springy reaction on its word |
| `narmada.tsx` (v-20261207-71) | `NM` (+ `NM_SUN`, `NM_NOON`, `NM_EVENING`), `Rod`, `NarmadaWater`, `FarBanks`, `SandIsland`, `Well` (+ `WellProps`), `Gush`, `Grab`, `boomTip`, `CraneBarge`, `Section`, `PlainPillar`, `Jacks`, `Tremie`, `CapPier`, `Girder`, `BulletTrain`, `FinishedBridge`, `DepthStaff`, `QutubMinar`, `RimWorkers`, `Tape`, `ConcreteBucket` | well foundations in a river, in metres (river surface y = 0, bridge along x, section plane z = 0): a hollow concrete well in lifts with a steel cutting edge (`cut` halves it with red faces and shows the water, the sand with a dug `crater`, a concrete `plug` inside; `cast` raises a new lift in orange formwork; `glow`/`phase` run weight beads down the wall; `paint` puts a figure from props on its wall); a muddy gush when it lurches; a clamshell grab (`open`, `load`) on a crane barge whose boom swings and luffs; the riverbed cut open (brown water over the bed, wet sand, the hard layer; a slot for the cut well down to `wellBottom`, a scour hole `dip` with grains washing away and flood streaks on `flood`); a plain pillar on a shallow footing that tips into the hole and glows red; a jack frame on the rim whose rams press (`ram`), pull-back cables to anchor blocks (`taut`) and a level bar red while leaning, green when straight; a tremie pipe pouring; a cap and a pier that rise; box girders; a white bullet train (`ghost` makes it a pale future train); a depth staff with a board whose figure is a prop; Qutub Minar (fluted storeys, balconies) that rises to a given height; workers on a rim, a measuring tape across the top, a concrete bucket pouring |
