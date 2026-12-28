# Champion recipe: Geography, maps & geopolitical mysteries

The writer follows this over the shared prompts' defaults (which often use money stories, a 28–35 s
length and money figures as examples). The hard rules do not change: true, sourced facts; figures from code or from a
sourced `facts` entry; one narrator; captions of every word.

## The story

- **Formats, not one kind** (owner, 2026-12-08). Our first 40 Shorts were all "one place, one question",
  60-80 s, and every one stopped at the first test batch (about 1,000-1,400 views). Each Short is now one
  format from `research/formats.json`, picked by the planner from `state.formats_due` (the most-behind one
  first). Its share of every 14 Shorts (`mix`), its length (`length`) and its `rules` come from that file.
- **Topic kinds (mix per 14 Shorts, owner, 2026-12-21 evening, after a live YouTube demand check):** maps through
  time 5, what if world 4 (only "what if every country ___"; never "the world becomes one country" or Earth physics),
  map experiment 3 (rules the niche's originator hasn't done), every continent 1 (true-size comparisons too), flag
  lookalikes 1 (the trial slot). Every other format (your country, shape play, why shaped, the war formats, the other
  trials) is mix 0 and gets no Shorts. The channel is strict (`research/formats.json` `strict`): no category
  verdict, early stop or weekly test changes these numbers; only the owner does. The other formats' sections below
  stay as reference.
- **True:** every figure and claim is a sourced fact (area, distance, population, date, count) or computed
  by code (a simulation's result, a ranking, a sum). A "what if", an alternate history and "the map decides"
  are said to be thought experiments, built from real figures.
- **Wars and disputed places** follow the profile's rules ("The rules of its field"): through the map only,
  every side's claim labelled "claimed by X" and sourced, no winner, no side, no tolls, no live war.
- Resources and the economy only as a place story.

## The first second (every format)

- The title's promise is the first spoken line, over the map it's about, the place or the rule named in it
  (no weekly test runs since 2026-12-21: a question or a claim, whichever the title is).
- Frame 0 already shows the odd thing, big (lessons 1 and 3); the second line gives a thing you can see,
  not a setup (lesson 2).
- No figure in the first 3 seconds. A figure in beat 2 only when it makes the hook's question bigger ("just 2.8 km
  wide", "the biggest island on Earth"), never one that re-measures the picture or answers the question; otherwise
  the first figure waits for beat 3, as a comparison the viewer can feel ("you could fit Belgium in it 40 times").
- Talk to the viewer once ("your country is in there somewhere").

## The first ten seconds (owner, 2026-12-21)

**45% swipe away in the first second, and beat 2 loses a third of the viewers who stayed** (on 59 Shorts, 4 s →
10 s, every format). The story editor tests both on every Short (`generator/prompts/story_editor.md` "The first ten
seconds"), the director builds them (`prompts/director.md`) and QA checks the frames (check 6c):
- **Frame 0 shows the odd thing already happening, the biggest thing on screen, its answer not shown yet**: never
  the finished result (AMERICA already spelled, Chile already across the US: 35% stayed, our worst), never the odd
  thing late or small (the Great Wall's "?" at 3.3 s: 45%).
- **The first five words name the odd thing**, about a place the viewer knows ("This piece of Russia…", "Russia has
  11 time zones…": 62-63%). A remote place or a legal question gets a known anchor first.
- **The hook leaves one question open** (a why, a which, a what-happens), and it stays open until the second half.
- **Beat 2 moves that question, on the hook's own picture**, in one of three ways: **act** (the experiment starts:
  the first border is erased, the first tanker turns), **bigger** (the hook's thing gets bigger or stranger: "and
  it's no small corner"), **sharpen** (a new piece that makes it harder to leave: "so why do they look the same?",
  "and it isn't India or China").
- **Beat 2 never** answers the question, measures the picture already on screen, steps to background (a date, who
  ruled, how it formed), switches to a new question, starts a list with item one, or shrinks the stakes ("it
  already is, 8 mm a year").
- **Beat 3** adds the next piece toward the answer, never the answer.
- Write it for each format: a **what if world** starts the change in beat 2 ("Overnight, all 193 members become
  one"); a **map experiment** starts the run in beat 2, the first mover already going; a **maps through time** opens
  on today's map with the question and starts the counter running back in beat 2 with the first surprise, not a
  date and a ruler's name.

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
- **Payoff and loop:** the strangest value; the last line asks the viewer to find theirs ("Where is yours?"),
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

## Long videos (owner, 2026-12-08)

**Three long videos a week** (owner, 2026-12-24; two from 2026-12-21 to then), out Tue, Thu and Sat, **240-360 s** (4-6 min; about 185 words a
minute: **750-1,050 words in 45-65 beats**, a beat 3-6 s), every one a border
history (`long_map_history`; owner, 2026-12-28: only the best category, by Facebook views). Facebook plays per long video: border histories 5,277, 4,449 and 3,173; world rule 1,346 and 210; elimination 195 and 9.
Elimination and world-rule videos are retired. On Facebook people watch 15-27 s of these videos: the first border must move
on screen within 10 s, before any setup. 1920×1080, the same flat kit and the same look as the Shorts:
**close shots on the place** (a region, a border, a coast), big labels, flags and small characters on the map; a
whole-world frame only to set up or pay off a round, never held past 4 s. Something new every 1.8 s
(`motion.maxGapSec`), a new picture every 3-6 s, a recap-and-tease every 2 minutes or so.

Rules for every long video:
- **Real data only.** Every value a round, a size or a date rests on is a sourced fact or a sourced table (the topic's
  `facts` and `tables`: World Bank, CIA World Factbook final edition, UN, Natural Earth, Britannica, official
  histories), and every deletion, size, share and difference is computed by code from it. A table's figure that goes
  on screen is a `facts` entry with its URL; "Data: <source> · <month>" shows it.
- **No invented future**: no "to the year 10000", no forecast, no "will". A "what if" is said to be a thought
  experiment on real numbers in the first 10 s and on screen.
- **War**: if a war, partition or disputed place appears (map history often has one), the profile's war rules hold:
  through the map only, no tolls, no side, no winner, neutral names, each claim drawn and labelled "claimed by X"; the
  plan sets `topic.conflict: true` (and `topic.claims` for a disputed area).
- `topic.map_answer` names what the map shows (check-plan), as for a Short.
- **Title**: 40-65 characters, the words people search (the topic's `search`; check-plan's long-title rule), never a
  title copied from the scan or a reference ("If a Line Touches Your Country…" is theirs). **Thumbnail** (owner,
  2026-12-21, the long_story README's "The cover names the thing"): the thing the title names is the picture, the
  survivor country's map (or the changed world map) filling the frame, readable at phone size: the one country that
  matters in a bright colour on a contrasting ground, the rest muted; 2-4 huge words that complete or answer the title's
  promise in plain words ("ONLY CHINA SURVIVES?"; our best, "SAVED BY EVEREST", 3.4% on 5,320 impressions), never a riddle
  word; at most one face, reacting; title and cover one promise, not the same words.
- **The first 30 seconds** (owner, 2026-12-21; only 26-45% were still watching at 30 s): frame 0 shows the result (the
  survivor's map with a "?", the changed world), the first line is the title's promise, no history or setup before 30 s,
  and by 30 s the rounds or the region checklist are on screen.
- **Payoff** near the end is the most surprising computed result or dated fact; the last line loops to the first frame.
- **Stop rule** (formats.json `longStop`): a long video under 1,000 impressions or 3% click-through at 7 days kills its
  topic and angle, unless it got 1,000+ Facebook plays (owner, 2026-12-28). The pause (none of the first 4 past 2,000 views at 7 days) is off since 2026-12-21 (owner: the long videos go on; three a week since 2026-12-24).

Rules for both, from the 12 Dec study (`style-study/2026-12-12-long-references.md`; owner, 2026-12-12):
- **Cold open, then the promise.** The first 5-8 s preview the 2-3 most extreme sourced payoffs of the video, then the
  question, then the promise ("15 rounds, 1 survives" / "6 eras" / "every region, one rule"), all within ~15 s. Figures only
  from placeholders; each preview is a result the video later computes. This replaces the "first 5 seconds" picture below
  where they differ; the rule on a sign or the changed map is still on screen.
- **A scoreboard that never leaves.** Set `structure.progress` (`rounds` for elimination, `steps` for the eras of map
  history or the region checklist of a world rule) and `params.hud` on beats (step, `count` placeholder, name card when the
  subject changes). The platform draws it top-right and bottom-left; the video has no chapter bar of its own.
- **Countries have faces.** Eliminate, SizedBy and Realm show moods on the words (sweat, shock, cry, grin, proud, dizzy);
  the writer says what happens to each country so a mood can land.
- **Tiny places get an inset** (`Magnifier`); **the end stays on the map**: `params.backdrop: "last"` keeps the final map dimmed
  behind the end card; a world-rule video may end on a ranked top-10 `params.board`.

### Elimination on real data (`long_elimination`; dropped 2026-12-28, owner: no new videos)
- **First 5 seconds:** the whole world map with the rule on a sign ("Fewer than 2 neighbours? Deleted.") and the first
  countries already greying out on the word; the viewer's region in view by 5 s. No figure in the first 3 s.
- **Beats:** the rules board (each round's measured quantity and its source) → round 1: threshold, countries grey out
  region by region in close shots, a survivors counter on a sign (code) → rounds 2-5, each a new sourced quantity
  (population, area, coastline, neighbours, highest point, land border length) and a closer camera → the viewer's
  region checked every round (the US, UK, India, Canada, Australia) → recap at ~2:00 → the last 3 face off value by
  value → the survivor.
- **Pace:** rounds speed up; the biggest single cut (e.g. every landlocked country at once) at ~60%.
- **Payoff:** the survivor and the one number that saved it, and how close the runner-up came (a computed difference).
- **Device:** choropleth grey-out on words; the physics kit's rolling ball (renderer/physics, `remotion/src/flat/physics.tsx`)
  only as a said, visible tie-break between two real values, never to decide who survives.
- **2026-12-12:** `progress.kind: "rounds"`, one step per round named by its rule (<= 22 characters), `label: "LEFT"`, each
  round's `count` the survivors placeholder; losers' faces sweat, shock, cry; knocked-out countries stay greyed with their
  sad faces; the cold open previews the biggest cut and the survivor's number.
- **Title:** the rule as people search it ("Fewer Neighbours Than This? Your Country Is Deleted"); our own rule every
  time, never theirs (a line, a ball, a flag, a city).

### The world by one rule (`long_world_rule`; dropped 2026-12-28, owner: no new videos)
- **First 5 seconds:** the changed world map already on screen in frame 0 (countries swollen or vanished), the real map
  ghosted under it, the rule said: "This is the world if every country were as big as its coastline."
- **Beats:** the rule and its source (what is counted) → continent by continent in close shots, the biggest swaps named
  (who grew, who vanished; shares computed) → recap and tease at ~2:00 ("one small country is about to become a
  giant") → the surprise at ~70% → the viewer's country → the top 3 → back to the normal map, the difference named.
- **Payoff:** the most surprising size change, computed.
- **Device:** a cartogram on the flat map (each country scaled by its value, the real outline ghosted).
- **2026-12-12:** the cold open is the 3 most extreme results ("Japan GIANT", "Russia gone") before any explanation, then
  the question at ~8 s; `progress.kind: "steps"` is the region checklist (Equator, Tropics, ...) with growers grinning and
  shrinkers frowning, each country's name card showing its factor from a placeholder; ends on `params.board` (top-10 of the
  biggest changes) over the final map.
- **Rule choice:** one sourced, measured value per country that nobody in the scan used this month (not McDonald's,
  TikTok, Facebook, Starbucks, YouTube, population or the same clock).

### How the borders got their shape (`long_map_history`; the only long format since 2026-12-28, owner)
- **First 5 seconds:** today's outline of the country, its strangest past outline laid over it, the year counter
  already moving: "Poland's borders have moved hundreds of kilometres. Here is every step."
- **Beats:** one dated step per beat or two on a year slider (a union, a treaty, a partition, a sale), each year a
  sourced fact, the camera close on the border that moves → the biggest loss or gain at ~60% → recap at ~2:00 → the last
  change → today's outline, each era's outline ghosted over it.
- **Payoff:** the most surprising true change (how much was lost or gained, computed from the shapes).
- **Device:** year slider, borders erased and redrawn, pieces lifting off to the neighbour that took them.
- **2026-12-12:** open on today's country with a face and "How did it get here?", then the 2-3 biggest changes as a cold
  open, then the promise ("6 eras"); `progress.kind: "steps"` = the eras (a medallion row that fills) with `count` the year
  placeholder (`label: "YEAR"`). **Every 30-40 s an off-map event scene** (`role: event`: a treaty room, a river crossing, a
  siege) built from existing places and the cast, action all beat, an "A x B" banner of the two sides, then back to the map;
  the country's face shows its mood (pale under occupation, dizzy on a split). Tiny or far pieces in a `Magnifier`. Ends on
  today's map (`backdrop: "last"`) with a comment question in the name card. War rules above hold for every event scene.
- **True to today**: where historians disagree, say so; the war years follow the war rules.

## The line people pass on (owner, 2026-12-25)

Every Short has the script's `share` line (`generator/prompts/writer.md` "A line people pass on"). On this channel the person
it names is someone from the place, or the friend who is sure they know the map: "Anyone who learned this map in school learned it wrong.",
"If you know someone from Chile, they have driven past this line."
