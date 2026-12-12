# Style study: geography long videos (12 Dec 2026)

Owner's ask: study the animation of a few long geography videos so our long videos hold people to the end.
Two or three videos, stills only. One hit from each of our three long formats (the 8 Dec scan,
`research/long-2026-12-08.md`). Watched in the built-in browser. Frames were sampled by seeking, about 30 per
video, with two half-second bursts each. Nothing was downloaded. Sound was not measured. Techniques only, never
their art or words.

| Our format | Reference | Size | Views | Length |
|---|---|---|---|---|
| `long_elimination` | Panic Maps, "If a Line Touches Your Country, It's Deleted. Only 1 Survives" | 4.4K subs | 518K | 9:00 |
| `long_map_history` | Map Empire, "Evolution of Vietnam" | 7.5K subs | 573K | 5:13 |
| `long_world_rule` | Signal & Nonsense, "The World If Countries Were Sized By McDonald's Locations" | 18K subs | 224K | 8:00 |

Compared with our L-20261211-11 (Poland's borders, 240 s, contact sheet every 5 s).

## What the three share (and we don't)

1. **The video is a game with a scoreboard that never leaves.** In every frame there is a counter that shows
   how far we are and how much is left:
   - Panic Maps: a card at top left, "ROUND 6/15", countries left (194 → 146 → 111 → 4 → 1) and this
     round's line.
   - Map Empire: a row of era medallions across the top. Each one fills as the story passes it. Under it are
     the year and the population.
   - Signal & Nonsense: a bigger-vs-smaller bar at the top, a region checklist on the right that ticks down,
     and three counters at bottom left (grew, shrank, same).

   The viewer always knows the end is coming and roughly when. Ours has a small chapter chip with dots and a
   year slider that comes and goes, so a viewer at 1:30 can't tell how far the video still has to go.
2. **Countries are characters.** All three put a face on the country shape. The face reacts to what happens
   to the country: sweat and tears as the line closes in, a grin and sparkles when it grows, a dizzy face
   when it splits, a pale face under occupation. That is how a map of 195 shapes becomes something to root
   for. Ours puts faces only on people (`cast.tsx`). The countries are flat fills.
3. **One repeating unit, every 2–5 seconds.** Panic Maps: the line moves, a country gets hit, "X is out" pops
   up with its flag, and the counter ticks. Signal & Nonsense: the camera pans to the next country, it lifts
   and scales while its ×2.3 counts up, and a name card slides in at the bottom. In the half-second bursts,
   something new arrives in every frame, but the layout stays the same. Our beats are each a new
   composition, which is good for variety but gives no rhythm to lean on.
4. **A name card for the thing on screen.** Every reference has a bottom strip: flag, name, one fact (and
   "A × B" for a war). Ours names places with small tags on the map.

## Per video

**Panic Maps (elimination).**
- 0–3 s: the whole flag map with faces, then the rule in yellow keywords at the bottom.
- 5 s: "195 countries · 15 rounds · 1 survives". The whole promise is in the first 15 seconds.
- The camera stays close on the region the line is crossing and drifts with it. It is never a static frame.
- Tiny places get an **inset panel**: Fiji astride the date line, the Vatican with its real outline and a
  measurement.
- Knocked-out countries turn grey but keep their (sad) faces, so the map remembers who fell.
- Ends on a dimmed map with a "watch next" card.

**Map Empire (map history).**
- Opens on today's country with a face and the question "How did it get here?", then a big year card.
  Then it rewinds to the start.
- It alternates the **map** (the shape growing and shrinking, year and population ticking) with **event
  scenes off the map** every ~20–40 s. These are an illustrated place (a citadel, a river battle, a jungle
  hill), with the two sides named on a banner. They always have action running: arrows fly, boats move,
  soldiers advance.
- The country's mood is its face (and the sky over it).
- Ends on today's map with a comment question in the name card.

**Signal & Nonsense (world sized by).**
- The cold open is three of the most extreme results before any explanation: "Japan becomes GIANT ×24",
  "Russia DISAPPEARS", "NO McDonald's here".
- Only then, at 8 s, comes the question "What does the world look like sized by McDonald's?"
- The body goes region by region with the HUD above. Each country lifts, gets its face and grows while its
  multiplier counts up (×1.5 → ×2.3 within half a second).
- Ends on a top-10 board with bars.

## Mapped onto our kit

| Their technique | We have it? | Gap | Change | Size |
|---|---|---|---|---|
| Always-on progress HUD (rounds, eras, checklist) | `SurvivorBoard`, `RoundSign` (eliminate.tsx), the year slider, the chapter chip | not persistent, no "x of N", no era row for map history | one `ProgressHud` in `flat/` for long videos: "round 6/15" or an era row of medallions that fill or a region checklist, figures from `params.fig`, on screen from the hook to the end | M |
| Faces on country shapes that react | `cast.tsx` faces (neutral … sad), people only | none on shapes | `ShapeFace` drawn at a country's centroid inside `Realm`, `Eliminate` and `SizedBy`, our own face style from `cast.tsx`, mood on spoken words (`worried` as the line nears, `sad` when out, `grin` when it grows) | M |
| A cold open with 2–3 extreme results, then the question | hook beats exist (Poland: the 1945 slide) | the hook shows one fact, not the best results | recipe change for long videos: the first 5–8 s preview the 3 biggest payoffs (sourced), then the question and the "N rounds / N eras" promise | S |
| Event scenes cut away from the map (map history) | the cast, places and moments on the flat kit | Poland's 50 beats are all on the same parchment map | in `long_map_history`, an off-map event scene every ~30–40 s (a treaty room, a river crossing) with action running and an "A × B" banner, using the existing places and cast | M |
| Bottom name card (flag, name, one fact) | place tags, `SurvivorPlate` | nothing fixed | a `NameCard` strip that slides in when the subject changes (above the caption zone) | S |
| Inset panel for tiny places | `Magnifier` (studied.tsx) | not used in long videos | the director uses it for microstates and islands | S |
| End on the map with a question, or a top-10 board | a static navy end card with the cast | ends off the map | the end card keeps the final map behind a dim layer, and a world-rule video ends on a ranked board | S |

Left out:
- Their bright, saturated flag-fill look and weather over the map. Our parchment look is our own (owner:
  own style first; no clouds on maps).
- Their invented futures ("year 10000"). Our `stories` is true.

## Top changes, ranked by expected effect on % viewed

1. **Progress HUD** (all three references; it answers "how much is left?"). Shows in L-20261211-11 as
   "era 3 of 6" plus the year, and in any elimination video as "round x / N · left".
2. **Country faces that react**. Shows in an elimination re-render: the losers' faces sweat, then cry, as
   they go out.
3. **Cold open of the best payoffs** (recipe only, no code). Shows in the next world-rule script.
4. **Off-map event scenes in map history**. Shows in L-20261211-11's partitions and Potsdam beats.
5. **Name card plus a map ending**. Small, and goes with 1.

No hard rule is touched: figures stay `params.fig`, captions are unchanged, there are no downloaded assets,
and faces are our own drawing.
