# Director: Why Planes Do That

This Page's own addition to `generator/prompts/director.md`. Where the two differ, this file wins. It draws on the 3D kit
(`channel.json` `look.engine: three`, `remotion/src/three/`), in daylight. Many examples in the shared prompts and the kit
use a dark stage, "?" marks and technical rooms: take the piece, not that setting.

## The light

- **Every beat is outdoors, or in a hangar or deck space with daylight coming in.** Use the daylight stage and sky
  (`daylight/stage.tsx` `DayStage`, `SkyDome`; `daylight/carrier.tsx` `Sea`, `FarSky`, `Clouds`), never a black
  backdrop or `Stage3D`'s `reflect` floor (its named backdrops turn to daylight here through `design/channelTheme.ts`; check the stills). One hour of the day per flight; it may move toward dusk, never jump.
- Low warm sun from one side, blue sky fill, navy `#0c2f55` in the shadows. Orange `#ff7a1a` belongs to the one cause only:
  no second orange thing on screen except the sun and engine flame, and then dim those.
- **Fill the sky.** A clean gradient is flat background and fails the empty-frame gate. Every sky has at least two of: a cloud
  layer at a different depth, haze with a horizon, sea or land far below, a contrail, a second aircraft, spray or dust.
- Dark aircraft (a Blackbird) stay readable against bright cloud, with a rim of sun along the edge.

## Frame 0 and the first ten seconds

- Build from `story.json` → `first_ten`. Frame 0 is the strange thing at its peak, the aircraft filling at least half the width
  and wholly recognizable, with one thing that gives human scale. The skin is closed.
- The odd thing is the largest moving thing. If the oddity is a small part (a hook, a wheel), shoot from beside it so it is
  large and the aircraft towers behind it.
- **Beat 2 keeps the hook's camera or pushes straight in.** The named thing covers at least a quarter of the frame and is
  moving on the first or second spoken word. No cut to a cockpit, a map, a briefing room or an earlier year.
- **Person in beat 1 or 2**: a helmet turning in the canopy, a hand on the stick beside the view it controls, a crewman with
  the jet going past. Small and working, never a face reacting.

## The skin turns to glass

- It is an event on a word, usually from 6 to 12 s, marked in `moments` ("the skin along the wing root clears like glass and
  the shaft inside shows"). It spreads from the place the line names, in about half a second.
- Same aircraft, same sky, same pose, still flying. The kit's see-through props do it: Tomcat `ghost`, Osprey `see`, `wingSee`,
  `podSee`, `shaft`; Harrier, Chinook, Blackbird and Concorde have their own (`remotion/src/three/README.md`). Where a prop's
  x-ray is dark, tint it pale blue-white; outline and paint edges remain so the aircraft never disappears.
- Inside: the cause orange and moving, the rest pale. Then the camera pulls back while the skin closes and **the whole
  aircraft answers** in the same shot. The cause and its effect are never in separate beats only.
- Never an exploded view on a stage. Parts slide apart only in the hangar, a step each, with a person beside for size.

## The rest of the flight

- `params.place` names where we are on this flight ("low over the wake, a mile behind the ship"), in this story's own words.
  Four or more after 10 s. Two videos may share a deck, never the same list of places.
- **The turn is shown happening**, as a what-if on the same aircraft (one wing lags, one engine stops, the wire bolted tight),
  marked "illustration" when it did not happen. It stops before anything hits. No fireball, no wreck, no bodies.
- **In `saved_in_time`** the person is followed all the way: danger, the part acting, the person safe. The safe picture holds
  for a full second.
- **Air you can see**: vapor over a wing, smoke through a rotor, spray, dust, streaks hugging the surface. Air goes the right
  way: down behind a wing or rotor, out behind a jet. A wrong direction is a factual error.
- Controls move the right way too: check stick, surface and roll against each other on the stills.
- A figure sits on a thing in the scene (paint on the deck, a hangar tape, a cockpit dial), from `params.fig`.
- Camera: at least three sizes, one long chase move, parked between words. A roll or a dive belongs to the aircraft; the horizon
  stays readable. The last shot is frame 0's shot, arriving as the action starts again.

## The kit

Start from what exists: `Blackbird`, `Tomcat`, `Harrier`, `Osprey`, `Chinook`, `Concorde`, `Galaxy`, `Carrier`, `Turbofan`,
`MaxGear`, `Swash`, and in `daylight/` the carrier deck and arresting gear, and the fighter, `Pilot`, `EjectSeat` and `Chute`
of `ejection.tsx`. Read each one's README entry first: country markings, paint and boards in the daylight pieces belong to
other stories, so set or hide them. A ski-jump bow is not a US carrier.

New aircraft are built from proper drawings, in metres, nose toward +x, and are checked from the side, top and front before any
beat is coded. Bank, flex and small corrections are always on: an aircraft in air is never perfectly still.

What a topic lacks is added during the run, additively (routine 3c). Anything bigger (a general glass-skin material, a crew kit,
a cloud system) goes to `research/proposals.json` for the improver; it never holds up a video.
