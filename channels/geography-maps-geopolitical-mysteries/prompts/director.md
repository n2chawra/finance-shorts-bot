# Director: The Why Atlas (the first ten seconds)

This channel's own addition to `generator/prompts/director.md` (`python -m generator.run prompt director --channel
geography-maps-geopolitical-mysteries`). Where the two differ, this file wins.

**Owner, 2026-12-21.** On 59 Shorts, 45% of viewers swiped away in the first second, and a third of the rest left
between 4 and 10 s, on beat 2. The story editor writes what the first ten seconds must do in
`channels/<channel>/videos/<id>/story.json` → `first_ten` (from `v-20261222-*` on). Read it before you direct beat 1,
and build these two beats from it:

- **Frame 0 is `first_ten.frame0`.** The odd thing is already happening at frame 0 (not on a later word) and is the
  biggest thing on screen: in the middle of the frame, at least about a third of its height, named by a label you
  can read on a phone. Nothing about it is hidden behind a flag, a sky or a whole-world map. The answer is not on
  screen yet. Our worst frames 0: "AMERICA" already spelled by every cut-out (35% stayed); Chile already lying across
  the US with nothing left to ask (35%); the Great Wall plain, its "?" over the far side only at 3.3 s (45%);
  Iceland's flag filling the top half and the new island a blot under it (47%). The fixes: the cut-outs still
  flying in with one letter missing; Chile swinging onto the US with a "?" on what squeezed it; the wall already a
  red border line, the far side dark under a big "?" from frame 0; the island big, steaming, with a "?" flag.
- **The hook's words that name the odd thing (`first_ten.oddity`) get the first change**: the thing grows, traces
  or moves on them, within the first second.
- **Beat 2 makes `first_ten.beat2.move` visible on the hook's own picture** (no cut back to a plain map, no reset
  of the hook's framing, no new place):
  - `act`: the experiment starts on its first word (the first border is rubbed out, the first tanker turns, the
    flags come down).
  - `bigger`: the camera pushes into the same thing and it grows or a scale ruler runs along it.
  - `sharpen`: the new piece lands on the hook's picture (the "?" splits in two, the second shape slides in next
    to the first).
  The hook's question mark or open thing stays on screen until beat 3. Rule 17's code check (the first change on
  beat 2's first or second word) still holds.
