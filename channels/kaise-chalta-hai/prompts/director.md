# Director: Kaise Chalta Hai (the first ten seconds)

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
