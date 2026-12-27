# Director: Body Opened Up

This channel's own addition to `generator/prompts/director.md` (`python -m generator.run prompt director --channel
body-opened-up`). Where the two differ, this file wins; `profile.md`'s health rules always hold.

**Owner, 2026-12-27.** Our first three videos kept 21 to 44% of viewers at 10 s: smooth plastic organs on near-black blue, a
new view every two seconds, the operation at 20 s. The winners (`style-study/2026-12-27-stent-acid-tooth.md`) show one
textured part on a bright background and do something to it at once.

## One place

- **The first 10 s are one part, held.** The camera pushes in, swings round or slides along it; it never leaves.
- **Mark it in the script.** Every beat that starts in the first 10 s has the same short `params.stage` (`"stage": "artery"`) and
  one `place`, joined by `"transition": "match"`, never a whip or zoom-through. The moment the main action starts, by 5 s, has
  `"acts": true`; the moment something is visibly harmed has `"harm": true` (it can come at any time):
  `"moments": [{"at": "wire", "what": "the wire slides into the narrowing", "acts": true}]`. Lint and the render fail a Short without them
  (`renderer/craft.py` `opening_problems`). Never set a flag on a moment that doesn't show it: QA checks the stills.
- **Frame 0's flash-forward stays there too**: choose `first_ten.flash_from` as a later beat in this same place (its worst
  state), so the flash and the hook are one place seen at two times.
- **After 10 s** go elsewhere only when the line needs it, and come back. The shared rule "a new place for every line" does not
  apply here: a new **state** of the part is the new picture (narrower, inflamed, squeezed, opened), at a new shot size.
- **The glass figure** (`<GlassBody bright />`, the version made for a bright background) is a way in of 1 to 2 s after 10 s, never the hook and never a beat of its own.

## Flesh

- **All flesh uses `tissue(kind, color)`** (`remotion/src/three/Tissue.tsx`): `muscle`, `lining`, `vessel`, `fat`, `cut`, `cell`,
  `bone`. Never `mat("glossy")` for a living thing; that is for steel, plastic and glass tools.
- **A cut face shows its layers**, each its own kind and thickness, with an uneven edge. Fat is lumpy, vessels branch and thin.
- **Models first**: build each organ healthy and harmed, on `OrganTurntable`, and get it approved (routine.md 3b-0).

## Light and colour

- **Every beat stands in `BodyStage`** (`remotion/src/three/BodyStage.tsx`), one `tone` per video: `rose`, `teal`, `amber` or `sky`,
  not the last video's, and one the organ stands out from. Never `BODYC.bgTop`/`bgBottom` or a dark stage of your own.
- **`BODYC.risk` is only for the part at risk** (the pinched artery, the nerve near the tool). When it is safe, it fades.
- The part fills at least half the frame's height in every shot.

## The harm

- **We watch it happen**, on its word: the wall thins, the muscle pales, the flow stops. Before and after in the same framing.
  Clean: no blood spray, no open wound, and only what the source says.
