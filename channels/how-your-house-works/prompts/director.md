# Director: How Your House Works

This channel's own addition to `generator/prompts/director.md` (`python -m generator.run prompt director --channel
how-your-house-works`). Where the two differ, this file wins. The channel stays **flat 2D** (`remotion/src/flat/`): the flat
toilet video we studied has 3.7M views, the polished 3D ones a few thousand (`style-study/2026-12-27-toilet-septic-shelter.md`).

**Owner, 2026-12-29: "technical visualization rather than interestingly visual."** Four Reels kept 96 to 99% at 3 s, 39 to
55% at 10 s and 5 to 16% to the end. The one that broke out opens on a back yard with a pool rising out of it. The stuck
ones open inside a wall, under the lawn or inside a wire, and stay there. So: **the room first, then the wall opens.**
About 70% of the pictures are places people know, 20% the hidden part at work, 10% technical. The gates count from
`channel.json` `lived.since`; these rules hold from now.

## The views

The four layers of every video, revealed in turn: the real world (`lived`), the hidden world (`cut`, `under`), the
movement (the one thing followed, always travelling) and the close-up (`part`). Never the whole system with its labels in
one frame. A line whose picture you can't name goes back to the writer.

- **Every beat has `params.view`**: `"lived"` (the place as people see it: walls closed, furniture, a person), `"cut"`
  (opened up, some of the room still in frame), `"under"` (below ground), `"part"` (one part, close).
- **Beat 1 is `"lived"`.** Frame 0 is a room, yard or street a stranger knows in half a second, with the odd thing
  happening in it at human size: water through a kitchen ceiling at night, a pool shell lifting out of the lawn. Never a
  stud bay, a pipe run, soil or dots in a wire.
- **Frame 0's flash-forward is `"lived"` too**: choose `first_ten.flash_from` as the harm beat, the same room at its
  worst. `first_ten.on_screen` is a real thing still unfinished (water still spreading), never a "?" or a gauge.

## One place, opening up (the first 10 s)

- **The opening-up is an event at 3 to 5 s**, on a spoken word, marked `"reveal": true`:
  `"moments": [{"at": "behind", "what": "the drywall peels back from the corner and shows the split pipe", "reveal": true}]`.
  The wall peels back, the lawn lifts like a lid, a lens slides along the pipe and shows it through the plaster. The room
  stays around the opening; the reveal is never a cut to a diagram.
- **The hook's event keeps going through beat 2**, further along than frame 0, never reset, now seen inside as well.
- **The first 10 s stay in one place** (the code rule, `renderer/craft.py` `opening_problems`): every beat that starts in
  them has the same short `params.stage` (`"stage": "kitchen"`) and one `place`, joined by `"transition": "match"`, never a
  whip or zoom-through. The moment the main action starts, by 5 s, has `"acts": true`. Never set a flag on a moment that
  doesn't show it: QA checks the stills.

## The journey (after 10 s)

- **At least four different `place` values from 10 s on**, of clearly different sizes: the street and its main, the whole
  house, the room, the part. A new angle on the same cavity is not a new place. v-20261227-91 sat in one stud bay for 10
  of 13 beats.
- **Each place has its own light**: the hour (blue night, grey dawn, noon), a lamp or a window glow, a flashlight in a
  crawl space. Two places never share one flat backdrop.
- **At least three of the four views** in every video. **Come back to the room** for the harm and for the loop.
- **`Soil` and `Underground` only in an `"under"` beat**, and there the ground is full of what is buried in it. In any
  other view the scene fills the frame down to its floor, sidewalk or lawn. No soil strip under a room.

## The storyboard (before any beat is coded)

Write six panels into `channels/how-your-house-works/videos/<id>/storyboard.json`, `at` `"0s"`, `"3s"`, `"6s"`, `"10s"`,
`"harm"`, `"payoff"`. Each: `shows` (what is on screen, one sentence), `view`, `changed` (since the last panel; empty on
the first). A fresh reviewer (`generator/prompts/storyboard_reviewer.md`) reads only the panels, sound off, and scores
them; mean at least 7, no panel under 6, at most 3 rounds, then `python -m generator.run storyboard <id> --channel
how-your-house-works` (routine 3b-1). Code nothing before it passes; lint and the render refuse the Short without it.

## Real joints

- **Everything touches what holds it**: tank on bowl, pipe into fitting, wire into terminal, wall on slab. `ToiletCut`, `PoolCut` and
  `HouseCut` are joined up already; a new part gets the same check on its stills.
- Water lies level, pipes slope down to the drain, soil fills right up to what is buried in it.

## No diagram symbols

- **Never** a "?", an X stamp, a floating arrow, a gauge in mid-air (`LevelGauge` is not used on new Shorts), a callout
  line or a label tag. One short label at a time at most, sitting on the part.
- **The thing itself shows the flow**: frost creeping along copper, the pipe bulging, specks carried in the water, a
  curtain moving in the draft, a bulb dimming.
- **What is at stake is a real object in the scene**, changing on spoken words: a window thermometer dropping through the
  night, a wall clock, a water line climbing the drywall, a meter's dial. A figure from `params.fig` sits on such a thing.

## The harm, and people

- **We watch it happen in the room** (`"harm": true` on a moment of a `"lived"` beat), on its word, large, once: the
  ceiling sags and comes down wet, water runs across the floor to the rug, the lights go out down the street. Never a red
  circle inside a wall.
- **A person acts in it**: grabs a bucket, runs to the shutoff, flips the breaker, pulls the rug away. In other beats
  people use the house (a shower, a kettle, a light switch). Never a face reacting, never a person standing and watching.

## The kit

**Reuse, then move the camera.** The house, kitchen, bathroom, yard, street and pipes in `flat/home/` are built once: a new
video gets its pictures from where the camera goes in them (push in, pan along the pipe, drop through the floor), what
moves, and the light, not from redrawing the room. Draw only the part this topic adds.

Rooms as seen, the reveals, room-size water, ice and steam, the light and depth layer and people who act live in
`remotion/src/flat/home/`. A piece a topic lacks is added there during the run, additively (routine 3c).
