# The home kit (`remotion/src/flat/home/`)

How Your House Works since 2026-12-29 (owner: "videos are very poorly made, like technical visualization rather than
interestingly visual"; 96-99% of viewers were still there at 3 s, 39-55% at 10 s). **The room first, then the wall
opens.** Still flat 2D on the flat kit (`../kit.tsx`, `../cast.tsx`): ink outlines, one shadow tone, Poppins.

Lab pilot: script and stills in `channels/_labs/house-pilot/` (`make.py`; its beat code was not committed). A shipped Short on these pieces: `remotion/src/videos/v-20261229-91/`.

## The seven rules

1. Frame 0 is the place as people know it (not cut open), with the odd thing happening at human size.
2. The cut-open is an event at 3-5 s on a spoken word (`WallPeel`, `WallSlide`, `XrayLens`).
3. A journey: the hook's event continues through beat 2 in the same place; after 10 s at least four clearly different
   places or sizes (street, house, room, part), each with its own light.
4. The harm happens in the room, large, once, with a person acting (`Actor`); no pure face-reaction shots.
5. No diagram symbols: no "?", X, floating arrows, floating gauges or label tags (one short label at a time at most).
   The thing shows it itself (frost creeping, copper bulging, specks crowding in trapped water); what is at stake is on
   a real object in the scene (`stakes.tsx`).
6. No soil strip unless the beat is underground. The scene fills the frame; the key action stays above the captions
   (they end 340 px above the bottom edge, so above about y 1400).
7. Depth and light: layers with parallax, a light layer, contact shadows, texture.

Script contract: each beat `params.view` "lived" | "cut" | "under" | "part" (beat 1 "lived"), a moment
`"reveal": true` by 5 s, `"acts": true` by 5 s, `"harm": true`, one `stage` for the first 10 s, then four `place`s.

## How a beat is layered

```tsx
<Stage p={p} bg="#141c44">
  <View zoom={c.zoom} cx={c.cx} cy={c.cy}>
    <Kitchen t={f} doors={1} peel={peel} bay={{ t: f, run: { split: 1, bulge: 0.8 } }} />   {/* the room, daylight colours */}
    <FloodFloor … /> <Actor … />                                                        {/* what happens in it */}
    <KitchenLight night={0.7} open={peel} hall={1} />                                    {/* the hour: Grade, then lights */}
    <Jet … />                                                                            {/* bright things after the light */}
    <g transform={parallax(c, 1.5)}><Foreground>…</Foreground></g>                       {/* something close to the lens */}
  </View>
</Stage>
```

A room is drawn in **daylight colours**; its `XLight` multiplies it down to the hour (`Grade`) and adds light back
(`Glow`, `Pool`, `Shaft`). What a peel or a lens opens is passed as a `Grade` hole, so it stays lit while the room is
dark. Water that should catch the light (jets, spray) is drawn after the light.

## Pieces

### `light.tsx`
| Piece | What it does | Use |
|---|---|---|
| `Grade` | `color`, `k`, `holes` (closed paths left bright): the hour's colour multiplied over everything before it | `<Grade color={NIGHT} k={0.75} holes={[kitchenOpen(peel)]} />` |
| `Pool` | `pts` (4 corners), `color`, `o`, `blur`, `bars`: light lying on a floor or wall | `<Pool pts={[…]} color={MOON} bars={1} />` |
| `Shaft` | `from`, `to` (two points each), `color`, `o`: a shaft through the air | `<Shaft from={[a, b]} to={[c, d]} />` |
| `ContactShadow` | `x`, `y`, `rx`, `ry`, `o`: the soft dark where a thing meets the floor | `<ContactShadow x={540} y={1560} rx={120} />` |
| `Grain` | `x`, `y`, `w`, `h`, `seed`, `n`, `o`: speckle on a flat surface | `<Grain x={0} y={0} w={1080} h={860} />` |
| `parallax(c, depth)` | a transform for a layer `depth` from the action's plane (0.5 behind, 1.4 in front) | `<g transform={parallax(c, 0.5)}>` |
| `Foreground` | `blur`, `dark`: children out of focus close to the lens | `<Foreground><Chair /></Foreground>` |
| `Wash` | `color`, `o`, `from`: a mood wash over the frame | `<Wash color={DAWN} from="top" />` |
| `mix`, `NIGHT`, `DEEP_NIGHT`, `DAWN`, `MOON`, `LAMP`, `DUSK_LAMP` | colour mixing and the hours' colours | |

### `reveal.tsx`
| Piece | What it does | Use |
|---|---|---|
| `WallPeel` | `rect`, `k`, `from`, `front`, `behind`, `back`: the surface peels off what is behind it, a curled lip and its shadow | `<WallPeel rect={K.bay} k={peel} front={…} behind={<SinkBay />} />` |
| `peelOpen(rect, k)` | the opened part as a path (a `Grade` hole) | |
| `WallSlide`, `slideOpen` | `rect`, `k`, `dir`: a panel slides off like a pocket door | `<WallSlide rect={r} k={k} dir="down" … />` |
| `XrayLens`, `lensOpen` | `x`, `y`, `r`, `ry`, `k`, `t`: a lens showing `children` (drawn in the scene's coordinates) where it is held; move it along the part | `<XrayLens x={lx} y={ly} r={190} t={f}><SinkBay t={f} /></XrayLens>` |

### `kitchen.tsx`
| Piece | What it does |
|---|---|
| `Kitchen` | the kitchen as lived: sink under the window on the outside wall, cabinets, counter things, stove, wall clock, pendant lamp, floor to the viewer. Props `t`, `dawn`, `snow`, `frost` (window), `peel` (cabinet wall opens), `doors` (the sink cabinet's doors knocked open), `faucet` {open, drip, run}, `hours` (clock), `bay` (SinkBay's props), `behind`, `bare` |
| `SinkBay` | behind the cabinet wall, in the kitchen's coordinates: studs and insulation, the copper run from the cold corner (`run`: CopperRun's props), elbow and riser to the faucet, shutoff valve (`valve`), the dial on its tee (`dial`, `dialText` from params.fig, `dialHot`, `dialShake`), the sink's bowl and trap, `cold`, `bottles` |
| `KitchenLight` | `night`, `moon`, `lamp`, `dawn`, `open` (= the peel), `holes`, `hall` (a lit doorway off the right edge) |
| `Faucet` | a gooseneck faucet in profile: `open`, `drip`, `run`, `basin` |
| `K` / `kitchenGeo`, `kitchenOpen(k)` | the points a beat needs (floor, counter, window, faucet, spout, bay, pipeY, riserX, valve, dial, split, ice, clock) and the peel's hole |

`<Kitchen t={f} doors={1} peel={peel} bay={{ t: f, cold: 0.9, run: { split: 1, bulge: 0.8 } }} /> … <KitchenLight night={0.7} open={peel} hall={1} />`

### `pipe.tsx`
| Piece | What it does |
|---|---|
| `CopperRun` | a copper pipe side on, sized by `r`: `cut` (0 solid, 1 sectioned), `ice` (x of the ice front), `seal`, `rime` (x the outside frost reaches), `needles`, `press` (specks crowd and shiver), `flow`, `bulgeAt` + `bulge`, `split` (hairline, then torn lips), `couplings` |
| `PipeBore` | the pipe seen down its bore: ice closing in rings with `k`, `star` cracks, `rim` frost |
| `runEdge` | the outline's y at x (for standing a thing on the bulge) |

`<CopperRun x0={-60} x1={900} y={960} r={120} t={f} cut={1} ice={iceX} rime={iceX + 80} press={q} bulgeAt={700} bulge={b} />`

### `effects.tsx`
| Piece | What it does |
|---|---|
| `Jet`, `jetAt` | water under pressure as a stream: `x`, `y`, `angle`, `reach`, `drop`, `w`, `k`, `splash`, `mist`; solid at the root, tearing into ropes and drops, a crown where it lands |
| `Spray` | a fan of streaks and droplets with mist (use with a `Jet`, or for a splash): `angle`, `spread`, `reach`, `k` |
| `FloodFloor` | a room's floor going under from the wall line toward the viewer: `y0`, `k`, `reflect` (the window's light), `warm` (a second light), `src` + `rings` |
| `FloorWater` | a smaller puddle spreading from a point: `rx`, `ry`, `k` |
| `FrostCreep` | ferns of frost growing over a box from its cold side: `k`, `from`, `clip` |
| `Breath`, `Steam`, `Drops` | a breath in cold air; steam or smoke; drops falling with a ring where they land |
| `CeilingStain` | a ceiling stain that blooms, sags and drips, then gives way (`k` 0 → 1) |

`<FloodFloor y0={K.floor + 2} k={spread} t={f} src={[640, 1440]} reflect={{ x: 500, w: 360 }} />`
`<Jet x={560} y={1140} angle={62} reach={250} drop={70} w={40} k={1} t={f} />`

### `stakes.tsx`
| Piece | What it does |
|---|---|
| `Thermometer` | an outdoor thermometer on its board: red column at `k`, frost as it sinks, `snow` cap |
| `WallClock` | `hours` sets the hands (run them backward for a rewind); ticks only |
| `DialGauge` | a round pressure dial for a pipe fitting: needle `k`, red arc from `limit`, `text` (params.fig) on its face, `hot`, `stem` |

### `acting.tsx`
| Piece | What it does |
|---|---|
| `Actor` | a person acting, on the cast's `Char` with real legs: `pose` stand, walk, run, skid, kneel, crouch, reach, carry, bail; `p` its progress or stride phase; `dir` -1 mirrors; `hold` bucket, wrench, flashlight, mug, towel; `water`, `beam` |
| `actorHand`, `actorHead` | where the reaching hand and the head are, so a valve or a handle sits exactly in the hand |
| `ActorBeam` | the flashlight's cone alone (draw it after the `Grade`) |

`<Actor x={880} y={1570} s={250} pose="skid" p={skid} t={f} dir={-1} face="shock" />`

### `sump.tsx`
| Piece | What it does |
|---|---|
| `SumpCorner` | a basement corner as lived, night or day: block walls, a high window with rain (`rain`), water heater, shelves of boxes, wall clock (`hours`), bare bulb, the white discharge pipe up the wall with its check valve to the rim joist (`flow`), the round lid in the floor (`lid` rocks, `well` water round its rim, `hit` jolts and splashes it), `flood` water over the floor, `peel` the floor round the lid peels back on `SumpPit` (`pit` its props) |
| `SumpPit` | the pit in section under the lid: ribbed liner with holes, the drain tile pouring in (`inflow`), the water (`level`), the pump (`pump` running, `dead`), the float on its arm (`float`) tipping the switch (`click`), the discharge pipe, `size` text on the rim, `hit` the water slaps up and the float jolts |
| `SumpLight` | `night`, `lamp`, `window`, `open` (= the peel), `beam` (a flashlight's glow) |
| `S` / `sumpGeo`, `sumpOpen(k)`, `sumpWaterY(level)` | the points a beat needs and the peel's hole |

### Bathroom, basement and back yard (drawn by day, by night and opened on 2026-12-30: `HomeRoomsSheet`)
`bathroom.tsx` (`Bathroom`, `BathWall`, `BathroomLight`, `B`, `bathroomOpen`), `basement.tsx` (`Basement`,
`BasementUnder`, `BasementLight`, `M`, `basementOpen`, `floodLine`, `floodAt`), `yard.tsx` (`BackYard`, `YardUnder`,
`YardLight`, `Y`, `yardOpen`). Each file's top comment lists its props.

## A new room follows these

- 1080 × 1920, frame pixels, **daylight colours**; an `XLight` component (`night`, `lamp`, `dawn`, `open`, `holes`)
  built from `Grade` + `Glow` / `Pool` / `Shaft`, so the room works by day and by night.
- It fills the frame: wall, things on surfaces, a floor running to the viewer; drawn 200 px past every edge so a camera
  move never shows an empty edge; the key things above y 1400.
- Everything is joined to what holds it (pipe into fitting, sink on cabinet, tank on bowl).
- One region opens with `WallPeel` (`peel` 0..1) on a `behind` drawing in the room's own coordinates, with an
  `xxxOpen(k)` path for the `Grade` hole.
- A geometry constant names the points a beat needs. State is 0..1 props; everything is a pure function of the props and
  `t` (`rng(seed)`, never `Math.random`).
- No "?", arrows, floating labels or gauges; text only on a real object. A figure comes from `params.fig`.
- A person is an `Actor` doing one clear thing per shot, whole in the frame, not over another prop's silhouette.

### `tower.tsx`
| Piece | What it does |
|---|---|
| `TownHill` | the town from above its roofs at dawn, day or night: two rows of houses, "our" two-story house, the hill with a water tower on four steel legs, the pump house by the river; `lights`, `outGo`, `tankOpen`, `level`, `drain`, `xray` (the buried main seen through the ground), `flow`, `levelLine`, `shower`, `steam`, `pumps`, `climb` |
| `TankCut` | the tank on its riser, close, opened up: the shell, the water at `level`, the riser with a maker's plate (`plate` from params.fig), `cube`, `press`, `open` |
| `TankPlate` | the riser's maker's plate on its own |
| `StreetMain` | the ground cut along the service line, front lawn to street: basement wall, lawn, curb-stop box, the street with a car, the service pipe into the main (an `under` view) |
| `T`, `townMain` | the points a beat needs and the main's path |

### `street.tsx` (2026-12-31, v-20261231-91: why sidewalks have lines)
| Piece | What it does |
|---|---|
| `FrontWalk` | the front of a ranch house (or, `house: "garage"`, the house next door with its garage and a driveway crossing the walk) with the lawn, the sidewalk and its cut lines in a low three-quarter look, the verge, curb, street and streetlight: `wet`, `joints`, `jointCrack` (a crack along a line), `stray`/`lift` (a jagged crack across the driveway), `forms`, `truck`, `peel` (the verge and the walk's edge peel down at a line on `SlabSection`), `glowCracks`, `over` (people and a beat's own crack, drawn under the peel) |
| `SlabSection` | the slab cut through, side on: stone with aggregate, a groove of `groove` × depth, `crack` down from it, `gap` the halves pulling apart, `strain`, `ruler` + `rulerText` (params.fig), `glow`, `base` (a gravel base, `under` beats only) |
| `MixerTruck` | a mixer truck: the drum turning, the chute swung out, concrete pouring |
| `WalkPlan` | the street from straight above: roofs, lawns, the walk and its lines, the street; `shiver`/`pick` hairlines on a walk with no lines, `glow` hidden cracks lit line after line, `tape` + `tapeText` a tape measure from one line to the next |
| `StreetLight`, `W` / `walkGeo`, `jointAt`, `walkOpen` | the hour (night with the streetlight's pool, dawn, dusk), the points a beat needs, a point on cut line i, the peel's hole |

### `septic.tsx`
| Piece | What it does |
|---|---|
| `SepticRise` | a buried concrete septic tank seen in a lawn (`lived`): top slab, two risers with green lids, its front face as it rises; `lift` px, `tilt`, `sod` (1 buried, only the lids show; the sod mats tear off its top), `lid` the near lid tipping, `well` water welling, `open` (to ~1.6) the sod in front rolling back like a rug on the wet pit (the reveal), `sheet` water running off it, `pipe` { from, k, snap } the house's sewer pipe torn out of a trench and snapped |
| `SepticLid` | one riser lid in a lawn: `tilt`, `well`, `rock` |
| `SepticSection` | the ground cut open under the lawn (`under`): soil, the water table (`table`), the dug hole's backfill (`fill` packed or loose, `slump`), gravel bed, the tank in section with baffle, inlet and outlet tees and two risers; `level` contents, `sway`, `lift` (water squeezes under it, `squeeze`), `tilt`, `shiver`, `press` groundwater drifting in on it, `waves`, `snap` the inlet torn off |
| `septicGeo(x, y, w)` | the section's points (top, bottom, risers, inlet, outlet, baffle) |
| `PumpTruck` | a vacuum pump truck facing left: `roll` px driven (wheels turn), `bounce` a stop on its springs, `hose` { to, k, suck } |
| `PicnicTable`, `GallonJug`, `BathScale` | yard and porch things: a table dragged (`k`), a gallon jug (`slosh`), an analogue bathroom scale (`k` its dial, `text` the reading from params.fig, `press`) |

`<SepticRise x={250} y={1290} w={500} t={f} lift={lift} sod={sod} open={peel} well={1} />` over `BackYard`; `<SepticSection x={540} y={700} w={760} t={f} box={…} table={115} level={0} lift={lift} squeeze={1} />`

### `frost.tsx` (2027-01-01, v-20270101-91: frost heave lifts porch steps and fence posts)
| Piece | What it does |
|---|---|
| `WinterPorch` | a small northern ranch house's porch in snow, side on (`lived`): siding, window, door, porch roof on posts, rail, lattice, porch light (`lamp`), thermometer on the post (`therm`), the step unit standing up off the shoveled walk (`lift` px, `tilt`, a frosty gap under it), the side-lot fence with post 1 rising (`post` px), a snowy lawn with a shrub, mailbox and shovel, falling `snow`; `peel` the lawn lifts back on `FrostGround` (`ground` its props), `over` people and a sled |
| `FrostGround` | the ground cut open under the porch (`under`): the frozen layer down to `freeze` px with crystals and the dashed freezing line, wet soil and water below, ice lenses growing (`lens`), water threads climbing into them (`drink`), the house's deep footing and the steps' shallow pad riding up (`lift`), `thaw` lenses melt to pockets, `post` { x, lift, void, slump } a fence post's foot and the dirt slumping under it, `stick` + `stickText` + `swell` a yardstick by a foot of frozen dirt |
| `LensClose` | one slab of frozen silt, close (`part`): grains, clear ice lenses flat as glass thickening (`k`) and lifting the grains and pad above, `drink` threads, `glint` |
| `ThawFence` | a side yard fence in the spring thaw: house wall, shed, snow patches to puddles (`melt`), the yard settling (`settle`), post 3 staying up (`rise`, `lean`), `drip`, `mud`, `over` |
| `TwoStreets` | a snowy northern street above a sunny sandy southern one: `frost`, `heave` posts nudging up, `wet` |
| `HeavedStreet` | a city street at dusk: the asphalt humping across the lane (`heave`), `crack`, a pickup (`drive`, `bump`), a frost tube's marker (`tube`, `tubeText` params.fig), a bump sign (`sign`, `signText` params.fig), `dusk` |
| `Sled`, `F` / `frostGeo`, `frostOpen(k)` | a kid's sled; the points a beat needs; the peel's hole |

### `icedam.tsx` (2027-01-01, v-20270101-92: an ice dam leaks into a bedroom on a dry day)
| Piece | What it does |
|---|---|
| `IceRoom` | an upstairs bedroom with its attic and roof above in one set of coordinates (`lived`, then `cut` with `clear`): window with icicles, wet `streak`, `soak`, paint `bubbles`, ceiling `sag` (CeilingStain), `puddle`, the bed dragged (`bed` px); above: insulation, rafters, roof boards, shingles and snow, `heat` rising, `melt` under the snow, `freeze` at the edge, one `drop`, the `dam`, `icicles`, `pool` behind it, `backup` under the shingles into the attic, `wallFlow` inside the wall, an outdoor thermometer (`therm`), `sun`, `over` people |
| `EaveClose` | the roof's edge close (`part`): shingle tabs, drip edge, gutter, drops arriving and freezing (`drops`), the `ridge` thickening, `icicles` |
| `WallInside` | inside the outside wall (`part`): water under the shingles darkening the board (`seep`), dripping off a nail onto the insulation (`drip`), running down the back of the drywall (`run`) |
| `SnowyHouse` | a two-story house in snow from the yard, an attached garage with bare eaves: one blue `drop` sliding down the roof, `icicles`, the warm roof's `glow` |
| `IcicleStreet`, `GrandmaWindow`, `Icicles` | a sunny street of snowy houses (icicles over the warm rooms, bare garage eaves); a kitchen window from inside with icicles past the glass; a row of icicles (`k`, `drip`) |
