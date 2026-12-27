# Director: Kaise Chalta Hai

This channel's own addition to `generator/prompts/director.md` (`python -m generator.run prompt director --channel
kaise-chalta-hai`). Where the two differ, this file wins. The channel draws on the 3D daylight kit
(`remotion/src/three/daylight/`) and its recipe's picture rules (realistic daylight, real materials, no floating
labels or cards); nothing here changes them.

**Owner, 2026-12-21.** On 25 Shorts 46% swiped away in the first second, and 38% of the rest left between 4 and 10 s,
steepest at 5-6 s, the worst of our channels. The story editor writes what the first ten seconds must do in
`channels/kaise-chalta-hai/videos/<id>/story.json` → `first_ten`. Read it before you direct beat 1, and build the
opening from it:

- **Frame 0 is `first_ten.frame0`, built from the moment of beat `first_ten.flash_from`**: about a second of the
  story's strangest picture, the machine close and already happening, never its answer. Then the story starts in the
  hook's place. The sugarcane harvester close, mid-cut, stalks flying, kept 68% in the first second; the ISRO Short
  said the rocket drops both halves mid-air but opened on the whole rocket rising calmly (38%, our worst): its frame
  0 should have been the halves falling away. Never an intact, calm machine or a small object in a big room (the
  cannula Short's small hand on a big bed, 45%).
- **The hook's words that name the oddity (`first_ten.oddity`) get the first change**: the part moves, the pillar
  sinks, the camera pushes in on them, within the first second.
- **Beat 2 makes `first_ten.beat2.move` visible on the same machine**, on its first words: the wire pulled straight,
  the bullet climbing and slowing, every milk can different. Never a cut to a wide room, an old-days scene or a
  figure board (the ISRO Short's "LIFT-OFF MASS 640 t" board at 10 s).
- **`first_ten.on_screen` stays visible and unfinished through 6 s**: the gauge still filling, the gap not closed,
  the part still hidden.

Rule 17 of the shared prompt still holds: beat 2's first change lands on its first or second spoken word, and the
render fails a Short whose beat 2 starts later (`renderer/craft.py` `second_beat_problems`).

**Owner, 2026-12-27.** `style-study/2026-12-27-what-breaks.md`: the Reels that broke out keep one place for the first ten seconds
and show it failing; the stuck ones cut to a lab bench or a small model, opened on a frame a viewer can't read, or left
half of it to empty sky.

## One place, and what breaks in it

- **Every beat that starts in the first 10 s has the same `params.stage`** (a short name: `"stage": "gorge"`) and one `place`,
  joined by `"transition": "match"`. A new state at a new shot size is the new picture. Frame 0's flash-forward stays in the
  hook's `place` list as `"flash: …"`; it is not a second place, but choose it from this same place where you can.
- **Mark three moments in the script** (lint and the render fail a Short without them, `renderer/craft.py` `opening_problems`):
  - `"acts": true` by 5 s: the main thing starts happening;
  - `"harm": true` by 10 s: it fails, floods, falls or jams, big and close, seen happening (a what-if on the same thing counts);
  - `"turn": true` between 11 and 25 s: the second problem is visible, on its own words.
  `"moments": [{"at": "गिरे", "what": "the cables snap and the half-arch drops toward the river", "acts": true, "harm": true}]`. Never set
  a flag on a moment that doesn't show it: QA checks the stills. If the script has no line for one, send it back to the writer.
- **A what-if resets in plain sight**: the broken state runs back or the camera moves on to the real one, so nobody thinks it happened.

## The question is the thing itself

- **No drawn "?"** (`QuestionMark`, `Query`, a painted one): the render fails it. The open question is a gap not closed, a crack
  growing, water rising to a mark, a part still missing. Where a shared prompt's example shows a "?", do this instead.
- **No arrow, ring or colour wash for a force the scene can show**: cables stretch, soil slumps, water sprays.

## A full, readable frame

- **Frame 0 reads in half a second on a phone**: one big thing in the middle with a clear outline against a plainer background, and
  something people know beside it for size (a person, a truck, a train). Never a texture or a scale from so close that nobody can
  name it (Jantar Mantar's marks, 7.4 s average watch).
- **Sky at most a quarter of the frame.** Raise the camera and look 15 to 35 degrees down, so river, ground or cut earth fills it.
- **Natural materials look natural.** Never streaks for water, contour stripes for rock, pebble camouflage for cut soil, or coloured
  balls for water. The ground is calmer than the machine in front of it. Until `daylight/nature.tsx` exists (the improver is
  finishing it), take the kit's best existing water, rock and soil and lower their contrast and pattern size.
- **Haze only far away**: `DayStage` `fog.near` at least twice the distance from the camera to the main thing.
