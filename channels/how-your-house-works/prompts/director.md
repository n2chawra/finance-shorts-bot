# Director: How Your House Works

This channel's own addition to `generator/prompts/director.md` (`python -m generator.run prompt director --channel
how-your-house-works`). Where the two differ, this file wins. The channel stays **flat 2D** (`remotion/src/flat/`): the flat
toilet video we studied has 3.7M views, the polished 3D ones a few thousand (`style-study/2026-12-27-toilet-septic-shelter.md`).

**Owner, 2026-12-27.** The pool Short lifted the pool at 0 s and had it back in the ground by 5 s (55% left at 10 s); the
toilet's tank floated above its bowl; the bottom of the frame was empty dirt.

## One place

- **One place that keeps changing.** The same cut-open part, each fix causing the next problem: it fills, it lifts, it cracks,
  it floods. The shared rule "a new place for every line" does not apply here: a new **state** is the new picture, at a new
  shot size.
- **The hook's event keeps going through beat 2**, further along than frame 0, never reset.
- **Mark it in the script.** Every beat that starts in the first 10 s has the same short `params.stage` (`"stage": "pool"`) and
  one `place`, joined by `"transition": "match"`, never a whip or zoom-through. The moment the main action starts, by 5 s, has
  `"acts": true`; the moment something is visibly harmed has `"harm": true` (it can come at any time):
  `"moments": [{"at": "lifts", "what": "the empty pool lifts out of the lawn", "acts": true}]`. Lint and the render fail a Short without them
  (`renderer/craft.py` `opening_problems`). Never set a flag on a moment that doesn't show it: QA checks the stills.
- **Frame 0's flash-forward stays there too**: choose `first_ten.flash_from` as a later beat in this same place (its worst
  state), so the flash and the hook are one place seen at two times.
- **After 10 s** follow the thing elsewhere only when the line needs it, and come back to the place.

## Real joints

- **Everything touches what holds it**: tank on bowl, pipe into fitting, wire into terminal, wall on slab. `ToiletCut`, `PoolCut` and
  `HouseCut` are joined up already; a new part gets the same check on its stills.
- Water lies level, pipes slope down to the drain, soil fills right up to what is buried in it.

## A full frame

- **The lower third is never plain.** `Soil` (layers, stones, roots, a water table) with `Underground` (what is buried in it:
  pipes, gravel, roots, footings) under anything outdoors; joists, pipes and the crawl space under a room.
- **`LevelGauge` shows what is at stake** (water against the danger mark, pressure, how full), standing in the scene and moving on
  spoken words; its figure comes from `params.fig`. One a video.

## The harm

- **We watch it happen**, on its word: the slab cracks, the ceiling stains and drips, the shell heaves. Big, close, once.
