# Director: How Tech Works (the first ten seconds)

This channel's own addition to `generator/prompts/director.md` (`python -m generator.run prompt director --channel
how-tech-and-ai-actually-work-chips-ai-p`). Where the two differ, this file wins. The channel draws on the 3D kit
(`channel.json` `look.engine: three`, `remotion/src/three/`); nothing here changes that.

**Owner, 2026-12-21.** On 44 Shorts 44% swiped away in the first second, and 29% of the rest left between 4 and 10 s,
steepest at 5-6 s. The story editor writes what the first ten seconds must do in
`channels/<channel>/videos/<id>/story.json` → `first_ten`. Read it before you direct beat 1, and build these two
beats from it:

- **Frame 0 is `first_ten.frame0`.** The named machine is close and already moving at frame 0, and its oddity is the
  biggest thing on screen: the MAX Ten's tail inches above the runway as the nose lifts (84% kept to 10 s), the
  Ducati's valves already snapping in cutaway. Never a generic object in a wide, empty studio or starfield: "That
  smooth game?" opened on a plain monitor, and at 5 s the subject was a tiny frame floating in a dark starfield (55%).
- **The hook's words that name the oddity (`first_ten.oddity`) get the first change**: the part moves, the casing
  starts to open or the camera pushes in on them, within the first second.
- **Beat 2 makes `first_ten.beat2.move` visible on the same machine**, on its first words: push into the part, open
  the cutaway, or show the impossible part working (the MAX Ten's main legs growing taller, the Panama lock floor
  filling from the tunnels, the Ducati's second cam closing the valve). Never cut to a wide empty studio, a starfield,
  a lab of the past or a diagram away from the machine; never a date card.
- **The open thing stays on screen until beat 3**: the part still hidden in its housing, a "?" on the casing, a gauge
  or counter still running.

Rule 17 of the shared prompt still holds: beat 2's first change lands on its first or second spoken word, and the
render fails a Short whose beat 2 starts later (`renderer/craft.py` `second_beat_problems`).
