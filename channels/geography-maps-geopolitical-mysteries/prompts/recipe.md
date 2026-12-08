# Champion recipe: Geography, maps & geopolitical mysteries

The writer follows this over the shared prompts' defaults (which often use money stories, a 28–35 s
length and money figures as examples). The hard rules do not change: true, sourced facts; figures from code or from a
sourced `facts` entry; one narrator; captions of every word.

## The story

- **Formats, not one kind** (owner, 2026-12-08). Our first 40 Shorts were all "one place, one question",
  60-80 s, and every one stopped at the first test batch (about 1,000-1,400 views). Each Short is now one
  format from `research/formats.json`, picked by the planner from `state.formats_due` (the most-behind one
  first). Its share of every 14 Shorts (`mix`), its length (`length`) and its `rules` come from that file.
- **Topic kinds (the mix per 14 Shorts):** map experiment 1, your country 2, shape play 2, why shaped 2,
  what if world 2, every continent 1, maps through time 1, war formats 3 at most together (alternate
  history 1, contested 1, the map decides and empires half each), trials 1 at most (name mystery, scale
  journey, flag lookalikes). The weekly loop's category verdicts move these numbers (`analysis/categories.json`).
- **True:** every figure and claim is a sourced fact (area, distance, population, date, count) or computed
  by code (a simulation's result, a ranking, a sum). A "what if", an alternate history and "the map decides"
  are said to be thought experiments, built from real figures.
- **Wars and disputed places** follow the profile's rules ("The rules of its field"): through the map only,
  every side's claim labelled "claimed by X" and sourced, no winner, no side, no tolls, no live war.
- Resources and the economy only as a place story.

## The first second (every format)

- The title's promise is the first spoken line, over the map it's about, the place or the rule named in it
  (the running weekly test, geo-claim-hook, decides whether it is a question or a claim; follow your side).
- Frame 0 already shows the odd thing, big (lessons 1 and 3); the second line gives a thing you can see,
  not a setup (lesson 2).
- No figure in the first 3 seconds; the first figure arrives by about 10 s (by 6 s in a Short under 30 s),
  as a comparison the viewer can feel ("you could fit Belgium in it 40 times").
- Talk to the viewer once ("your country is in there somewhere").

## Length and pace

- **The format's `length`** (formats.json), never the channel's old 60-80 s. About 185 words a minute:
  15 s ≈ 45 words, 30 s ≈ 90, 45 s ≈ 140, 60 s ≈ 185. Write to the middle of the band.
- A chain of causes or steps: each one a new place or a change on the map, every 3 seconds or so.
- The payoff is the most surprising fact (or the experiment's winner), near the end; the last line loops
  into the first frame.
- A countdown or a race (DAY 1…7, "14 of 170 still rolling") is welcome when the story has steps.

## The formats

Each: the first second · length · beats · main device and kit pieces · payoff and loop. The kit's pieces are
listed in `remotion/src/flat/README.md` (maps, physics, choropleth, claim zones, unions, shapes, markers).
**The new pieces only where a format needs them** (owner, 2026-12-08): physics for map_experiment, the
choropleth for your_country, claim zones and markers for the war formats, unions and the year slider for
maps_through_time and the war formats, cut-outs for shape_play, flag pairs for flag_lookalikes. Everything else
is drawn with the current kit, which the owner prefers: the camera close on the place, big labels, flags and
characters on the map. A whole-world frame is a brief establishing or payoff shot, never the video's look.

### Map experiment (`map_experiment`, 30-45 s, ~90-140 words)
A series: the title is "Can countries ___? #N" (N counts the series' Shorts in history).
- **First second:** the rule said and shown at once ("Every country is dropped on a hill. Which rolls
  farthest?"), the countries already on the slope, the viewer's region visible.
- **Beats:** the rule → the start (real country shapes as the contestants) → first eliminations, a counter
  ("170 still rolling") → the viewer's region (the US, UK, India, Canada or Australia: how theirs did) → the
  last few → the winner and why its shape won.
- **Device:** the code simulation (the renderer's physics, drawn by the kit's physics piece): every country's motion and
  every result (who stops, the distance, the order, the winner) is computed by the simulation and read from
  `params.fig`; never chosen by the writer. The narration only says what the simulation shows.
- **Payoff and loop:** the winner, the surprise in its shape ("a thin country wins because…"); the last line
  hands back to the rule ("…so drop them again").

### Your country (`your_country`, 30-50 s, ~90-155 words)
- **First second:** the whole world already coloured by one value, the question over it ("What year was
  your country the strongest?").
- **Beats:** the legend in one line → a "find yours" pan across regions (the Americas, Europe, Africa, Asia,
  Oceania), with the US, UK, India, Canada and Australia called out on their word → the extremes (the
  highest, the lowest) → the oddest one.
- **Device:** a choropleth (every country filled by a sourced value, one source for all, "Data: …"; the
  values copied into the script's `tables` from their source page, `renderer/timeline/tables.py`, never typed
  in a beat), a moving magnifier or camera pan, labels on the called-out countries.
- **Payoff and loop:** the strangest value; the last line asks the viewer to find theirs ("Comment yours"),
  back to the full map.

### Shape play (`shape_play`, 15-30 s, ~45-90 words)
- **First second:** the outline reveal: a country's shape already cut out and turning into the thing (a
  chicken, a boot, a near-perfect circle), the thing named in the first words.
- **Beats:** the shape → how it matches (lift, rotate, overlay at true scale) → one surprising fact about it
  → the punchline shape.
- **Device:** shape cutouts lifted off the map, rotated and laid over a drawn object or another country.
- **Payoff and loop:** the punchline shape, the most unexpected one; the last frame returns to the first outline.

### Why shaped (`why_shaped`, 45-65 s, ~140-200 words)
One place, one question: why is it shaped or placed like that? Only famous, odd places. A chain of causes
on the map; the device from "Every video its own story device"; the payoff the most surprising cause.

### What if world (`what_if_world`, 45-65 s, ~140-200 words)
One place, one question: what if one rule changed the whole world? A whole-world rule, never one strait or
canal closing. Said to be a thought experiment; consequences one per step (a countdown suits it).

### Every continent (`every_continent`, 25-40 s, ~75-125 words)
- **First second:** the world with the question ("The biggest country on every continent"), the first
  continent's answer already lifting out.
- **Beats:** one continent a beat (6 or 7), each answer traced and labelled with its sourced value; one
  surprise among them.
- **Device:** continent-by-continent whips over a world map, each winner raised with its flag.
- **Payoff and loop:** the most surprising continent last; back to the whole world.

### Maps through time (`maps_through_time`, 30-50 s, ~90-155 words)
- **First second:** today's map with a year counter already moving back.
- **Beats:** one dated step per beat (a year, a border redrawn, a country filling or splitting), dates as
  sourced facts.
- **Device:** a year slider, borders redrawn, unions merging and splitting.
- **Payoff and loop:** the most surprising map; the counter runs forward to today = the first frame.

### War formats (`war_alt_history`, `war_contested`, `war_map_decides`, `war_empires`; 40-60 s, ~125-185 words)
At most 3 in 14 together. Every plan sets `topic.conflict: true`; the profile's war rules hold in every line
and every frame: maps only, no weapons hitting people, no tolls, no winner of a real war, no side.
- **Alternate history:** first line says it's a thought experiment ("Imagine Germany had won World War
  One"); the real map, then the other path redrawn step by step; the payoff is the biggest map change.
  Device: erase and redraw, a year slider.
- **Contested:** first frame the place with every claim already drawn, each labelled "claimed by X"
  (`topic.claims`, each sourced); beats: why the place matters on the map (a route, a sea, a pass) → each
  claim in turn, equal time → what the map shows. Device: claim zones that overlap. Payoff: the map fact that
  explains why it is wanted, never who should have it.
- **The map decides:** two powers that never fought; said to be a thought experiment; beats: distance,
  seas, mountains, supply routes, each drawn; the payoff is what the map makes hard ("the ocean between them
  decides"), never "X wins". Military figures only sourced (SIPRI, IISS, official), shown as markers.
- **Empires:** how one grew, or why nobody took all of Europe; the empire as a union of countries growing
  on a year slider; the payoff is the map feature that stopped it.
- **Loop:** back to the opening map.

### Trials (at most 1 in 14)
- **Name mystery** (`name_mystery`, 25-40 s): the name and the place in the first frame; the payoff is the
  real origin, sourced.
- **Scale journey** (`scale_journey`, 40-60 s): A and B pinned in the first frame; the route drawn at true
  scale with distance and days computed by code; the payoff is the step that makes it (im)possible.
- **Flag lookalikes** (`flag_lookalikes`, 20-30 s): two flags side by side in the first frame; the
  difference, the hidden meaning or the change; the payoff is the strangest one.

## The look (directed 2D)

- **The map is the stage** (owner, 2026-11-17, on the first sample: "this niche is all about animation
  with maps and show story in that"). At least 9 of every 10 beats are drawn on the map (the references:
  maps in 35 of 59 shots, characters on screen a median 0% of the time). A story's places are spots on the
  map (the river mouth, a border crossing, the capital), never rooms or landscapes beside it.
- **The story happens on the map**: flags planted on the land, a fort or a ship standing on its real spot,
  borders that draw themselves, countries that fill, merge and crack, boats moving along the river, a
  treaty's ruler and pen drawing a line onto the map. The camera moves over the map itself (a push-in is
  a bigger map scale, a pull-back shows the whole region).
- **Characters are small, standing on the map** where the story puts them (a diplomat on the north bank,
  a girl planting a flag at Banjul), never a full-frame scene; historical figures as photo heads on our
  bodies, never speaking.
- Figures on things in the place: a sign, a stall's price board, a counter, a label on the map.
- The camera pushes in on the place, pulls back to show scale, follows a route; a country can be lifted
  and laid over another for scale.
- Captions: the channel's directed captions; place names as labels on the map.

## Words

- Plain words; a place name the first time it's used comes with where it is ("Gambia, a thin strip in
  West Africa").
- No "Did you know" as a first line, no "Watch this"; the question or the rule is the hook.
- In a war format: each side's own names for places, said as theirs; no loaded words (the profile's list).

## Every video its own story device and animation (owner, 2026-11-18)

"Don't ever make every topic animation / story style the same." Each video picks one **main device**
the story is told through, different from the last three videos, and names it in the plan (`device`):
- **paint and wrap**: a country made on screen, its neighbour drawn round it (the Gambia sample)
- **route and race**: ships, planes or trucks on routes, a detour drawn as it costs time (a canal, a strait)
- **countdown**: DAY 1, 2, 3… or a month counter, one consequence a step, the map changing each step
- **lift and compare**: a shape lifted and laid over a place the viewer knows, at true scale
- **timeline**: a year slider, borders redrawn and countries recoloured year by year
- **zoom from space**: the globe, then a dive to the place, then back out for the payoff
- **erase and redraw**: borders rubbed out and drawn again a new way (a what-if)
- **flood or grow**: water, desert or people spreading across the map as the figure climbs
- **simulate** (map experiments): the countries as bodies moved by the code simulation
- **find yours** (your country): a coloured world map panned region by region
- **cut out** (shape play): an outline lifted off the map and turned into a thing
- **claims** (contested): each side's claim drawn as a labelled zone
The look stays the channel's (the vintage map, its sound); the device, the camera's path, the colours
in play and the places change. Two videos in a row never open on the same picture.

## Keep it moving (owner, 2026-11-18)

- Every word a line lists is shown on its word ("phones, clothes, cars and oil": a phone box, a clothes
  bale, a car carrier, a tanker, one after another). Write lists that can be pictured.
- Something new on screen at least every 1.8 s (`channel.json` `motion.maxGapSec`), and small life in
  between: ships sailing, labels writing on, pins pulsing, the camera drifting over the map.
