# Director: Naksha Bharat (the first ten seconds)

This channel's own addition to `generator/prompts/director.md` (`python -m generator.run prompt director --channel
india-maps`). Where the two differ, this file wins. India's official map always (`profile.md`): every frame draws
India's official outline from `IndiaMap` (`remotion/src/flat/india.tsx`), the whole of Jammu and Kashmir and Ladakh
included, moving whole and at true scale in a swap; nothing here changes that.

**Owner, 2026-12-21.** On 46 Shorts 47.5% swiped away in the first second, and 38% of the rest left between 4 and
10 s, on beat 2. The story editor writes what the first ten seconds must do in
`channels/<channel>/videos/<id>/story.json` → `first_ten`. Read it before you direct beat 1, and build these two
beats from it:

- **Frame 0 is `first_ten.frame0`.** The odd thing is already on screen at frame 0 (not on a later word), big and
  in the middle of the frame (about a third of its height or more), with a Devanagari tag you can read on a phone.
  At most two shapes: India and the one thing it is set against. The answer is not on screen yet. Our worst frames 0:
  Mexico and every Central American country already laid over India, a pile of small flags (36% stayed); India with
  three state tags plus the UK, Poland and Italy floating around it (37%); "विधान सभा / विधान परिषद" text chips
  standing in for the story (34%). Our best: Chile tall and thin next to India, two clean shapes and nothing else
  (70%). The fixes: India alone and empty with Mexico dropping in from above; UP and Britain side by side, the
  question between them; a picture of the thing, never a label for it.
- **The hook's words that name the odd thing (`first_ten.oddity`) get the first change**, within the first second:
  the shape lifts, traces, drops or grows on them. Hindi puts the verb last, so the change goes on the oddity's
  words, not on the sentence's last word.
- **Beat 2 makes `first_ten.beat2.move` visible on the hook's own picture** (no cut to a plain India map, no
  reset of the hook's framing, no new state or place):
  - `act`: the experiment starts on its first word (the first shape drops onto India and a running share starts;
    India lifts off and flies to its new place; the first tag lands on the first country).
  - `bigger`: the camera pushes into the same thing and it grows, or a short "×" or per-cent sign lands on it.
  - `sharpen`: the new piece lands on the hook's picture (a second shape slides in, the "?" moves to the next
    contender).
  A year card, an exact km² sign or a list's first item never opens beat 2; they wait for beat 3 or later. The
  hook's "?" or open thing stays on screen until beat 3. Rule 17's code check (the first change on beat 2's first or
  second word) still holds.
