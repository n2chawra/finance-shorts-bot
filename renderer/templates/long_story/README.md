# long_story — long-form videos on Remotion

A long video (the settings' length, 180–240 s since 2026-11-12, the full story of one of our Shorts that held viewers best; 1920×1080) told as a story by the recurring cast, drawn by Remotion from a
timeline Python builds. Example: [`examples/long_story.json`](../../../examples/long_story.json).

```
script.json ──python -m renderer.timeline.build──▶ timeline.json + audio.wav
            ──python -m renderer.remotion────────▶ video.mp4, thumbnail.png, preview.png, render.json
```

Python owns every number, every moment and every sound. Remotion only draws.

## Directed shots (every new video, since 2026-11-13)

**Read `generator/prompts/director.md` and `remotion/src/flat/README.md` first.** The owner, after a
Short remade shot by shot in flat 2D: "I absolutely loved this… now new videos are made like this… also fix in long video
same thing." Every beat of a new long video except the `end` card is `"scene": "directed"`: a place
built for the line, someone doing something, the figure on a thing in that place, a camera that moves,
every change on a spoken word, coded per beat in `remotion/src/videos/<id>/` on the channel's kit (flat
by default; `look.engine: doc` draws `"scene": "doc"` beats). A long video is 1920×1080: the same kit
and rules as the channel's Shorts, composed for landscape, each chapter in its own places. The shot system, the board and the scene table
below are the older kits, kept so old videos can be re-rendered; a new video doesn't use them.

## The shot system (2026-10-21 to 2026-11-13; old videos)

**Read [`../SHOTS.md`](../SHOTS.md) and `.claude/skills/motion-direction/SKILL.md` first.** A long
video is built from composed `shot` beats (at least 60% of the beats, chapters and the end card
aside), with a custom `hook` beat first. Each chapter moves to its own set; shot sizes change on the
words (at least 4 sizes per video, a close shot at least every 15 s). The scene table below is the
older layout kit: a `screen` chart, a `source` document or a `chapter` card still fit, as the
exception.

## The story spine and a picture that follows the words (owner, 2026-10-26)

The same upgrade as the Shorts (`../short_story/README.md` "The story spine", `../SHOTS.md` "The
build scene"), at long-video scale. `generator/story.py` checks it:

1. **Hook** (`role: hook`, 15 s or less): a coded `Hook.tsx`, the whole story's stakes in one picture.
   When the subject sits behind something the viewer owns or uses (the chip in their phone, the power
   in their socket, the app on their screen), the hook **shows that everyday thing first**, then goes
   behind it to the machine or system: phone, then its chip, then the machine that printed it (owner,
   2026-11-24, on L-20261124-21: the hook only said it; "wow ok so my phone's small chips are made from
   this system"). Name the thing in the line and put it on screen on its word.
2. **Promise** by 30 s (`role: promise`): every chapter named at once, each thing entering on its word.
   `"structure": {"levels": [chapter names]}`, 4 or more; the level tracker shows them all video long.
3. **A figure on screen** by 45 s.
4. **Chapters are the levels**: a `chapter` card, then `build` beats (`params.hud.level` n) where the
   video's own props enter, multiply, shrink and move on the words, and the climbing number
   (`params.hud.counter`) moves 3+ times over the video.
5. **Every chapter but the last ends on a `tease`** (`role: tease`): the open loop into the next.
6. **The turn** (`role: turn`, 50–85% in) and **the payoff** (`role: payoff`): coded `Turn.tsx` and
   `Payoff.tsx`. Then the end card (`role: end`).

**Documentary devices** (`remotion/src/studio/docu.tsx`; after The Curious Plot's long videos, 2026-10-26).
Mix them with `build` beats so the video never settles into one look; every one takes its content
from the script and the video's own props, every reveal fires on a spoken word:

| scene | what it is | params |
|---|---|---|
| `framework` | the promise as a picture the story keeps returning to: the video's things in a row, an arc or rising steps; each chapter opens the next one, earlier ones get a tick | `items: [{prop, label, at?}]`, `open: n`, `layout: row\|arc\|steps`, `title?`, `at?`, `bg` |
| `type` | words that edit themselves: a line types in on its word, is struck out, and is replaced ("He bought a car" → "He bought a payment") | `lines: [{text, at, size: huge\|big\|small, color?, strike?: event, replace?: {text, at}}]`, `kicker?`, `prop?` (faint, behind), `bg` |
| `journey` | a road drawn a stop at a time, the story's thing travelling along it (a career, a loan's years, a move between cities) | `stops: [{name, note?, at}]`, `traveller?: prop`, `bg` |
| `stats` | a dashboard of figures counting up on their words, the thing beside them | `cards: [{label, value: @x.y, text: "{x_y}", at, color?}]`, `title?`, `kicker?`, `prop?`, `at?` (the title flashes), `bg` |
| `case` | a case-study card: the person or thing in a circle, a kicker, a big name, one line | `name`, `line?`, `kicker?`, `who?` or `prop?`, `at?`, `lineAt?`, `side?`, `bg` |

`bg` is the chapter's colour (sand, sky, mint, plum, night, coral, cream, slate): one per chapter,
so the viewer always knows where they are. No figure is ever typed: cards and notes are placeholders.
The render fails a long video with fewer than 5 kinds of scene, one kind in more than 40% of the
composed beats, or the same device more than 3 times in a row (`renderer/craft.py` `device_problems`).

Draw the story's things in `remotion/src/videos/<id>/props.tsx` (10-20 for a long video).

## The board in a long video (owner, 2026-11-02: "make these changes for long video also")

The rules of the Shorts board (`renderer/templates/short_story/README.md`, "The board") hold for long
videos at 16:9, and `board` beats carry most of the explaining:
- **Chapters are the ladder's steps or the history's eras**; each opens on a room beat where the
  asker voices the viewer's next question, and its answers are cards (no `cast`), one sentence each
  (9 s of speech at most), a new picture and colour every card.
- **A question in the viewer's voice at least every 30 s**, and at every chapter's end (the `tease`
  beat is that question). The video ends on a 3-line recap, the lesson and a question to the viewer.
- **Every figure built from units with the sum on screen** (`equation`), a **named term** per chapter
  (`term`), **real names with sourced facts** (Scout supplies them; `facts` and `"year"` facts for dates).
- On a landscape board the header and sum run across the top, panels sit on the right half, the
  stage on the left; captions are whole sentences in a box low on the frame with the speaker's name.
- The documentary devices below stay; mix them with board beats so a 5–6 minute video never settles
  into one look. Clause coverage (90%+), the card check and the mute review apply here too.
- **Many more things, always moving** (owner, 2026-11-04, on L-20261104-01: "add lots more props and
  animation, at least 80% more"; it had 1.9 things per build/board beat and 120 s, 215 s and 245 s
  showed one prop on an empty set): every `build` and `board` beat lists **3–5 `items`** (the
  subject, what acts on it, where it ends up), and **every clause fires an action** on one of them
  (`enter`, `flow`, `grow`, `swap`, `fill`, `multiply`…, not only `glow`/`tag`). A thing from the last
  beat comes back changed. A beat with one thing or one action is a rewrite.
- **Nothing written twice** (same note: "some texts are overlapped and hiding behind"): a figure the
  sum or a panel already writes is not also a `tag` on a thing in the same beat, and the counter's
  running total is not repeated as a tag (300 s of L-20261104-01 showed $127,544 twice, overlapping).

## A title and a thumbnail a stranger clicks (owner, 2026-11-23)

"Thumbnails are too technical… it should be what makes people click even if they don't know about this tragedy."
"Titles are very basic… 'Inside the Texas City refinery explosion', '15 dead in one night: the Texas City refinery
explosion'." Our Texas City video was titled from a detail (the gauge) and its thumbnail showed a gauge panel
and a red tank with "It was full": only someone who already knew the story could read either.
- **The plan's `search`**: what someone who never heard of the story types to find it, the event's common name
  (`"bp texas city refinery explosion"`, `"hyatt regency walkway collapse"`, `"how does face id work"`); the long
  feed topic's `search` is used when the plan has none.
- **The title says that name first, then the curiosity**: "Inside the Texas City Refinery Explosion", "The Hyatt
  Regency Walkway Collapse: Two Rods Instead of One". An event (explosion, collapse, crash, sinking, fire, disaster)
  is named by its noun, never only by a verb ("blew up") or a detail ("the gauge said normal"). `check-plan`
  fails a long title that leaves out the event noun or most of the search's words (`renderer/thumbs.py`
  `long_title_problems`).
- **An event's thumbnail shows the event**: its subject (`things[0]`) is the biggest moment a stranger recognises
  at a glance (the fireball over the refinery, the walkway falling on the crowd, the ship on its side, the plane
  in pieces on the runway), as the topic's most viewed hits do. A gauge, a screen, a valve or a part may sit small
  beside it, never be the subject (the spec check fails it). The words are the stakes in plain words a stranger
  feels ("NOBODY WAS WARNED", "ONE TRUCK LIT IT"), never a riddle about a detail they haven't seen ("It was full").
  The channel's recipe still decides what is off limits (no victims' faces, no gore).

## The cover names the thing; the first 30 s deliver it (owner, 2026-12-21)

Our long videos get 0.7–1.6% click-through on How Tech (covers "GHOST KEYS", "SECRETLY TWO") and 2.2–4.0% on geography,
and only 26–45% are still watching at 30 s (Mexico lost 21% at 4 s on old-history setup). Views come only from related
videos and subscribers. This wins over any older thumbnail or hook advice on this page, in `agents/studio.md` and in a
channel's thumbnail playbook where they differ.

**The cover (all three, A, B and C):**
- **The thing the title names is the main picture**, big and recognisable on a phone: the keyboard cut open with the key
  going down, the F1 engine, the survivor country's map. Not a detail, a symbol or a generic scene.
- **2–4 words that complete or answer the title's promise in plain words** ("1 KEY = 3 SIGNALS", "ONLY CHINA SURVIVES?"),
  never a riddle word that means nothing until you watch ("GHOST KEYS", "SECRETLY TWO", "HIDDEN GRID"). A figure in the
  words comes from `tl.figures` as always.
- **A bright subject on a contrasting background**: no dark-on-dark 3D scene with a generic glow (on a 3D cover, light the
  subject brightly against its ground; the `thumb` stage's dark falloff never swallows it).
- **At most one character or face.**
- **Title and cover make one promise and don't repeat each other word for word.**
- Studio's `score` and `why` for each cover apply these five points first; QA refuses a cover that fails any of them.

**The first 30 seconds:**
- **Frame 0 shows the result or the machine already cut open and moving** (the survivor's map with a "?", the engine
  running in cutaway).
- **The first line is the title's promise.** No history, setup or "in this video" before 30 s.
- **By 30 s the viewer has seen what they'll get**: a route map of the chapters (the `promise` beat, the progress HUD).

## A game with a scoreboard, a cold open and event scenes (owner, 2026-12-12)

From the study of three geography long videos that hold viewers (`channels/geography-maps-geopolitical-mysteries/
style-study/2026-12-12-long-references.md`). Landscape long videos; the platform draws the HUD from the script.

**The progress HUD** (on every beat except `end`). A viewer should always know how far the video is and how much is left.
- Script: `"structure": {"progress": {"kind": "rounds" | "steps", "steps": ["Equator", "Tropics", ...], "label": "LEFT"}}`.
  `steps` are 2-30 short names (at most 22 characters, no digits; the HUD numbers them); `label` is optional, one
  word for the counter (`LEFT`, `YEAR`). `kind: rounds` is elimination ("ROUND 6 / 15" and the countries left);
  `kind: steps` is map history (a row of era medallions that fill) or a world-rule region checklist.
- Beat: `params.hud` = `{"step": 3, "count": "{left_3}", "card": {"name": "Poland", "title": "POLAND", "sub": "Joined the
  union in {fact4}"}}`. `step` is 1-based and carries to later beats until changed; `count` is a placeholder only (the
  counter rolls to it); `card` is the name card (`name` = a Natural Earth name, for the flag, optional; `title`, `sub`
  may hold placeholders) or `false` to hide it; `"hide": true` shows no HUD on that beat. A new `card` when the subject
  changes; never a figure typed.
- Layout: the HUD takes the top-right corner (about x >= 1260, y <= 200), the name card the bottom-left above the captions
  (about x <= 760, y 750-890). Write nothing that needs those areas. No video-specific chapter bar any more.

**Cold open** (every long video). The first 5-8 s preview the 2-3 most extreme, sourced payoffs ("Japan grows twenty-four
times", "Russia disappears"), then the question, then the promise ("15 rounds, 1 survives" / "6 eras"), all within about
15 s. Figures only from placeholders as always; the payoffs are real results the video later computes.

**Event scenes in `long_map_history`** (format dropped 2026-12-21, owner; kept for old videos). Every 30-40 s a beat with `role: event` leaves the map: a treaty room, a river
crossing, a siege, a port, with action all beat long, and its `params.hud.card.title` or banner naming the two sides as
"A x B" (neutral names). The next beat returns to the map. True history only; the channel's war rules hold. Elimination
and world-rule videos stay on the map (faces and the HUD give them their rhythm).

**Faces and tiny places** are the director's (`remotion/src/flat/README.md`): write what happens to each country in plain
clauses (who is out, who grows) so its mood can follow the words.

## The script

| field | |
|---|---|
| `format` | `"long"` |
| `seed` | integer; picks narrator and music when not pinned |
| `narrator` | optional Kokoro voice for the narrator; render replaces a missing one, or the previous video's, with the voice used longest ago |
| `style` | optional `{palette, genre, key, bpm}` (resolved from the seed otherwise) |
| `currency` | `USD`, `GBP`, `EUR` or `INR`, from the plan: how every figure is shown and spoken (rupees use lakh and crore, the others K/M/B) |
| `maths` | named calculations, `[{name, kind, ...inputs}]`; see below |
| `thumbnail`, `thumbnails`, `thumbnail_pick` | **Three thumbnails, each made from what works on this video's own topic** (owner, 2026-11-11: "every topic's thumbnail should be made using the topic's own videos' thumbnails... give 3 thumbnails so that I can pick the best one, and if I don't, rate it yourself and pick it before upload"; replaces 2026-10-29's one). `thumbnail` is A (`Thumb.tsx`), `thumbnails` is [B, C] (`ThumbB.tsx`, `ThumbC.tsx`), each on a **different pattern** among the topic's hits, each with `"score": 1-10` and `"why"` (your rating after `python -m renderer.thumbs feed <id>`), and `"thumbnail_pick": "a" | "b" | "c"` names the best: it goes up unless the owner picks another on the dashboard. Run `python -m renderer.thumbs refs <id>`: this topic's most viewed videos (the market job's weekly search for the topic, the plan's `demand` video, and a live YouTube search for the topic's `search` or title) on one sheet; never another topic's hits (lint fails a reference that isn't one of them). Look at it and name what the hits share: the picture (a chain of things with red arrows, two ends facing, one object huge), the face (who, how big, which side, looking where), the words (how many, stacked, which one coloured), the colours. Then code each thumbnail in its pattern with our cast and the video's own props, from the kit `remotion/src/studio/thumb.tsx` (`Glow`, `Face`, `Thing`, `Words`, `Arrow`, `Ring`, `Badge`, `Split`; reference: `remotion/src/videos/L-20261119-01/Thumb.tsx`). The block: `{"layout": "custom", "component": "Thumb", "who", "pose", "expression", "words": "2-4 huge words, *one* coloured", "things": ["<the subject>", "<at most 2 more>"], "pattern": "<what the hits share, one sentence>", "references": [{"id": "<YouTube id>", "views": 1314740, "what": "<what its thumbnail does>"}, ... 3 or more, 100K+ views]}`. `words` (2-4) complete or answer the title's promise in plain words, never a riddle, and share at most one word with it (owner, 2026-12-21: "The cover names the thing" above). **What gets clicked** (owner, 2026-11-11: the last long video got 4 clicks from 100 impressions): one subject that fills half the frame, at most 3 things in all besides the face and the words (list them in `"things": [...]`, the subject first); a scale contrast for a scale story (a tiny person against a towering stack); the face reacts (`expression` shock, worried, angry, confused or laugh, never smirk, neutral, happy, thinking or proud) and takes a third of the height; when the story is about a real person, their real face (`<Photo name=... />` from `studio/photo.tsx`, a free-licence file from `python -m generator.images`) beats a cast member; subject and ground in contrasting colours (no green money on green); and the words never contradict the title (a $1 billion title, no "Million?"). The spec check fails a calm face, more than 3 `things` and a scale word the title doesn't use. A figure, if the hits use one, comes from `tl.figures`. Copy the pattern, never the picture: no other channel's image, logo or face. **Rotate devices** (2026-12-07, Craze & Crash: the same drawn crack on 4 of 5 long thumbnails read as one template): a drawn crack, grid paper, a crash arrow or chart, or a VS badge on either of the channel's last two long thumbnails is not used on the next video's (spec or code). The render fails a thumbnail that breaks these (`renderer/thumbs.py`); `python -m renderer.thumbs feed <id>` shows ours among the hits. **A 3D thumbnail** (the tech channel, 2026-11-20; its playbook is `channels/how-tech-and-ai-actually-work-chips-ai-p/style-study/2026-11-20-thumbnails.md`): add `"engine": "3d"` and write `remotion/src/videos/<id>/Thumb3D.tsx` (or name it in `component`), a default-exported 3D scene (ThumbProps) built from `remotion/src/three` and framed with `<ThumbCamera target dist yaw pitch shift/>`; `compositions/LongThumb3D.tsx` mounts it in one `<Stage3D look="thumb">` (warm key, strong cool rim, dark falloff, bloom, shallow depth of field) and draws the overlay from the spec, positions as shares of the frame: `words` as stacked Anton (`type` "stack", the default; one `*starred*` word yellow, capitals at least 11% of the height), `arrow: {from: [x, y], to: [x, y]}`, `ring: {at: [x, y], r}`, `badge: {text, at}` (a figure only as a placeholder), `loupe: {component: "Thumb3DLoupe", at: [x, y], r, from: [x, y]}` (a second small scene in a magnifier). No `who`/`expression` on that channel. `python -m renderer.thumbs render <id>` re-renders the thumbnails alone with the phone checks; demos `Thumb3DDemoInside`, `Thumb3DDemoHero`, `Thumb3DDemoScale` (`remotion/src/three/demo/Thumb3DDemos.tsx`). Any 2D `scene` cover may take `"type": "stack"` for the same words. |
| `beats` | the video, in order |

**Numbers.** Text never contains a digit or a currency sign (`$`, `£`, `€`, `₹`). Every figure comes
from a placeholder `{<maths name>_<key>}` (shown as `$1.2M` or `₹1.7 L` in the script's currency,
spoken as words), and a param may pull a raw value or a
chart series with `"@<maths name>.<key>"`. The builder rejects anything else.

| kind | inputs | figures (placeholder keys) | series |
|---|---|---|---|
| `card_min_due` | amount, rate_pct_month, min_due_pct, min_due_floor | amount, min_due, rate_month, rate_year, rate_effective, min_due_pct, months, years, total_paid, interest, ratio, paid_year1, owed_year1, interest_year1 | balance, paid, ticks, years |
| `emi` | amount, rate_pct, years | amount, rate, months, emi, total_paid, interest | — |
| `sip` | monthly, rate_pct, years | amount, rate, years, final, final_long, invested, gains, ratio | value |
| `lumpsum` | amount, rate_pct, years (a negative rate_pct for something losing value: gains shows "-$19,470") | amount, rate, years, final, final_long, gains, ratio | value |
| `sip_stepup` | monthly, step_pct, rate_pct, years: a SIP raised by step_pct every year (not rounded), next to the same SIP never raised | amount, step, rate, years, final, final_long, invested, gains, final_flat, invested_flat, extra, last_monthly, ratio (stepped ÷ flat) | value, flat (yearly), ticks, years |
| `loan_prepay` | amount, rate_pct, months, prepay, prepay_month: one extra payment right after EMI number prepay_month, then either the EMI falls (same end date) or the loan ends sooner (same EMI) | amount, rate, months, prepay, prepay_month, emi, emi_reduced, emi_cut, interest_base, interest_reduce_emi, interest_reduce_tenure, months_reduce_tenure, months_saved, saved_reduce_emi, saved_reduce_tenure | balance, balance_prepaid (monthly), ticks, years |
| `real_return` | amount, rate_pct, inflation_pct, years: a one-time amount growing at rate_pct while prices rise at inflation_pct | amount, rate, inflation, years, final (future money), real_final (today's money), real_gains, inflation_cost (final − real_final), real_rate, cash_real (the amount left as cash, in today's money), cash_lost | value, real (yearly), ticks, years |
| `price_rise` | monthly, inflation_pct, years: a monthly cost rising once a year, at the start of the year (year 1 already costs the raised price) | amount, inflation, years, new_monthly, extra_month, extra_year, extra_total (over all the years, against today's price), total_cost, ratio | cost (yearly) |
| `income_tax_bands` | income, allowance, bands `[[upper, rate_pct], …, [null, rate_pct]]` on gross income, optional income2 (a pay rise under the same bands) | income, allowance, tax, take_home, take_home_month, marginal, effective, rate1…, band1… (each band's upper limit); with income2 also income2, tax2, take_home2, take_home_month2, marginal2, effective2, rise, extra_tax, kept, kept_pct | — |
| `fee_take` | amount (per period), fee_pct, per_year (12 monthly, 1 yearly), years: a fee taken from every period's amount ("2% of every swipe") | amount, fee_pct, years, per_period, per_year_total, total (over all the years) | take (cumulative, yearly), ticks, years |
| `share` | total, parts, optional per_year: a total split evenly among parts (people, workers), and how many years per_year a year takes to reach it ("a $200B fortune among 8 billion people", "a billion at $100,000 a year"). Not fee_take with a tiny percentage | total, total_long, parts (a count: "8B", "10,000"), per_part; with per_year also per_year, years (rounded, a count) | — |
| `compare` | a, b: `"<maths name>.<value key>"` of two results earlier in the list, the bigger first ("rich.final", "poor.final") | a, b, diff (the gap, a − b), ratio (a ÷ b), pct (how much bigger a is) | — |

`income_tax_bands` is a plain band table: it does not shrink an allowance with income (UK above
£100,000), know filing status, cess, surcharge or rebates. Pick incomes where the bands are the
whole rule, and say what is left out in the end card's `assumption` ("Income tax only, …").
The fact reviewer checks the allowance and bands against the country's official page.
`examples/short_story_tax.json` is a checked Short with it.

`compare` turns two results into one figure, the gap ("rich vs poor", "early vs late", "the fund vs
the index"): show `{gap_diff}` instead of asking the viewer to subtract. The number check
recomputes both sides, so `a` and `b` must be money results: `final`, `invested`, `gains` (sip,
lumpsum, sip_stepup also `final_flat`, `invested_flat`, `extra`), `real_final`, `cash_real`,
`inflation_cost`, `cash_lost` (real_return), `emi`, `total_paid`, `interest` (emi), `total_paid`,
`interest`, `*_year1` (card_min_due), `emi*`, `interest_*`, `saved_*` (loan_prepay), `extra_total`,
`total_cost`, `new_monthly` (price_rise), `tax`, `take_home` (income_tax_bands), `total`,
`per_year_total`, `per_period` (fee_take), `total`, `per_part`, `per_year` (share), and `a`, `b`, `diff` of another compare.

## A beat

```json
{ "id": "year-result", "scene": "split", "speaker": "narrator", "transition": "slide", "camera": "drift",
  "say": "By now, he has paid {card_paid_year1}. And he still owes {card_owed_year1}.",
  "events": { "paid": { "word": "paid" }, "owed": { "word": "owes" } },
  "sfx": [ { "kind": "pop", "at": "paid" }, { "kind": "boom", "at": "owed", "gain": 0.7 } ],
  "params": { ... the scene's params ... } }
```

- A beat lasts as long as its line (0.35 s lead, 0.5 s tail; `min_sec` to hold longer). A beat
  with no `say` (a chapter card) lasts 2.4 s.
- `speaker`: `narrator` or a cast member (`rohan`, `priya`, `sharma`, `sikka`), who then speaks in
  their own voice and lip-syncs.
- `events` name moments: `{"word": "owes"}` (when that word is spoken), `{"word": 3}` (the 4th
  word), `{"sec": 1.5}`, `{"end": 0.5}`. Every beat also has `start`, `speech` and `end`. Scene
  params and `sfx` refer to events by name, so the picture moves on the word.
- `sfx`: pop, pop-high, whoosh, clink, ding, boom, fail, tick, beep, riser, kaching.
- `camera`: drift (default), push, pull, pan-left, pan-right, rise, still, or `punch:<event>`
  (a jolt on that event). These are the older storyboard scenes' cameras; a directed 3D beat's camera parks
  between its words (`wordCamera`, generator/prompts/director.md rule 5).
- `transition` into this beat: cut (default), fade, slide, slide-up, zoom, wipe, iris, whip.

## Marks with the pen (`pen` on `source`, `screen`, `chart`)

Hand-drawn marks that draw themselves on at a word (Casual Finance study, 2026-10-19): `circle`
(`x`, `y`, `r`), `underline` and `arrow` (`x`, `y` → `x2`, `y2`), `gap` (a double arrow from `y` to
`y2` at `x`), `tick`, `cross`, `note` (`text`: a placeholder or a few words, never a typed number).
Positions are 0..1 of the card or plot; `color` is `bad` (default), `good`, `accent` or `ink`;
`at` names the event. One or two marks a beat: they point at what is being said.

## Cast and acting

`rohan` (first job, eager), `priya` (sharp friend, explains), `sharma` (retired banker, dry), and
`sikka` (the coin mascot, cheers; appears through `stage.sikka`). They are story characters, never
an advisor: the narrator explains, nobody tells the viewer what to buy.

An actor: `{who, x: 0..1, scale?, enter?: left|right, exit?: left|right, turn?: -1..1, acting: [...]}`.
Each acting key `{sec | at: event, pose?, expression?, turn?, prop?, bubble?}` blends in with a springy settle.
`bubble` puts a speech bubble with a few words (`{text: "Total due!"}`) or a thought bubble with an
icon (`{icon: "!" | "?" | "$" | "idea"}`) beside the character's head for about 2.6 s (`seconds` to change).

- poses: stand, wave, point, pointUp, think, shrug, celebrate, facepalm, hips, phone, present,
  thumbsUp, worried, aim, aimUp (the right hand raised at the content, for the pointer)
- expressions: neutral, happy, laugh, shock, sad, worried, angry, thinking, proud, confused, smirk
- props: phone, letter, card (left hand); pointer, pointerUp (a pointer stick in the right hand: use with `aim` / `aimUp`)

## Scenes

| scene | shows | params |
|---|---|---|
| `stage` | the cast acting on a set | `set` (home, store), `actors` [actor], `chip` {text, at}, `sikka` {x, at, expression, cheer, drop} |
| `chapter` | chapter card with progress segments | `kicker`, `title` |
| `bignumber` | kinetic lines of text and figures, optional actor on the right | `lines` [{text, style: hero/sub/danger/good/kicker, at, value?}], `actor` |
| `reveal` | the big hit: shake, burst, lines, actor peeking from below | as `bignumber` |
| `statement` | a card statement, total vs minimum due, a finger picks one | `total`, `min`, `totalAt`, `minAt`, `pick` (min/total), `pickAt` |
| `monster` | **retired** (owner, 2026-10-19: childish): interest eating money is the `bill`, `road` or a `prop` bucket | `label`, `labelAt`, `name` |
| `snowball` | a snowball rolling and growing downhill | `label`, `tick` |
| `calendar` | a calendar flipping months | `pages`?, `loops` (number or `@x.years`), `label`, `labelAt`, `sub`, `subAt` |
| `split` | two figures side by side, counting up | `left`/`right` {label, text, value, at} |
| `chart` | lines drawing themselves, with marks | `series`, `series2`, `ticks`, `xticks`, `xLabel`, `label1`, `label2`, `marks` [{x, text, at}], `drawFrom`, `drawTo`, `gap`? {text: "{name.key}", at?}: when the two lines are two paths for the same money, name the distance between them with one computed figure (a `compare` or `gains` key, e.g. "{gap.diff} more"); half the videos shade the gap and pop this chip at its end (experiment `chart-gap-fill`), so always give it on a two-line chart |
| `towers` | **avoid** (owner, 2026-10-19: bars are basic): compare with `fork` instead | `title`, `items` [{label, text, value, at, color: danger/good}] |
| `checklist` | steps ticking off, active one highlighted | `title`, `items` [{text, icon: autopay/emi/debit/check}], `active`, `actor` |
| `end` | the CTA, the cast, the assumption and the disclaimer | `cta`, `follow`, `assumption`; `backdrop: "last"`? (the card plays over the previous beat's last frame, dimmed: end a long video on its map); `board`? up to 10 rows `[{name: <Natural Earth country name>, text: "<figure, from a placeholder>", share?: 0..1 (bar)}]` drawn as a ranked top-10 with flags (long videos, with `backdrop`) |
| `prop` | **a money prop carrying the figure, in a place** | `world`, `prop`, `text` (the figure), `value`?, `label`?, `kicker`?, `sub`?, `at`, `fill`? (stack 0..1), `level`? (bucket 0..1), `presenter`? |
| `screen` | **a chart drawing itself on a wall screen**, led by a dot, with callouts | `world` (office), `city`?, `title`, `series` (the bad news, red), `series2`? (the good, green), `label1`, `label2`, `callouts` [{x: 0..1, text, at}], `source`?, `drawFrom`, `drawTo`, `pen`?, `presenter`? |
| `source` | **the evidence: a drawn document card**, the spoken sentence highlighted yellow as it is read, the "Data: …" line at its foot | `publisher` (words), `title`?, `lines` [{text, highlight?, underline?, at?}] (facts as `{fact1}`; `underline` draws a red marker line under the words), `pen`?, `pattern`?/`world`?, `presenter`? |
| `equation` | **icons with operators between them** (a phone + interest, a house > one person) | `title`, `items` [{icon, text?, value?, label?, at}], `ops` ["+", "<", ">", "=", "vs", "→"], `pattern`?/`world`?, `presenter`? |
| `kinetic` | **a short phrase typed in letter by letter** (`mode: type`) or **a statement box** over a place (`mode: box`) | `mode`, `lines` [{text, at}], `world`? (box), `presenter`? |
| `bill` | **the hook: a small payment on the phone, and a bill unrolling out of it to what it really costs**, in a lit room | `who`, `screen` [{text, at}] (the phone: a label, then the small figure), `lines` [{text}] (2-3 bill lines), `total` {label, text, at}, `place`?, `time`?, `weather`? |
| `road` | **a journey through time: the camera travels down a road past signposts** | `who`, `signs` [{label, text?, at, good?}] (Year one … Year N), `title`?, `land`?, `time`?, `weather`? |
| `fork` | **two roads from one spot: a short one to a finish arch, a long one into the haze** | `who`, `short` / `long` {label, time, cost, at}, `pose`?, `land`?, `time`?, `weather`? |

**Look and motion** (owner, 2026-10-19, after "this looks like a slide show"). Every frame is a
place with something moving; numbers live on things in that place.
- **The first five seconds show the topic and the shock together**: what the video is about and
  why it hurts or pays (`bill` for a cost that grows, `source` for news, a `prop` in a place).
  Never open on a figure on a plain background.
- **No text-only slides**: `bignumber` and `reveal` at most once a long video, never two in a row,
  and never as the opening. Prefer `bill`, `road`, `fork`, `prop`, `screen` (with `pen`), `source`.
- **Something always moves**: the story scenes move on their own (lights, dust, rain, snow, leaves,
  the road rushing past); keep `camera` moving (`drift`, `punch:<event>`).
- **Set each scene for this story, not the last one**: `place` (home, kitchen, office, cafe),
  `time` (dawn, noon, sunset, night), `land` (fields, desert, snow, city, coast) and `weather`
  (clear, rain, snow, leaves) should fit the script (a late-night bill in a dark room, a long winter
  of debt on a snowy road, a beach-holiday spend on the coast). Leave one out and it is picked per
  video, so videos never look the same; don't copy the previous video's choices.

**The visual kit** (2026-10-18, after studying the top animated finance channels): put figures on
things in places, not on empty backgrounds.
- `world`: `street` (with a bank), `kitchen`, `office` (window on the city), `shop`, `city`; add
  `"night": true` for drama. `city` (office or city world): `downtown`, `newyork`, `london`, `mumbai`
  — the country the story is about. A scene without a world uses `pattern`: `grid`, `dots`, `waves`, `rays`.
- `prop`: `cheque`, `stack` (cash that grows), `tag` (price tag), `anvil` (a rate crushing a card),
  `piggy`, `bucket` (money leaking away), `vault`, `receipt`, `calendar` (pages flip to the text).
- `icon` (equation): house, person, family, car, coffee, cash, card, cart, piggy, clock, chartup,
  chartdown, gift, plane.
- `presenter`: an actor (`{who, acting}`) who stays on screen and talks while the graphic plays: in a
  Short at the bottom, waist up (**use it in most Short beats**: the face keeps viewers), in a long
  video at the side. They lip-sync when the beat's `speaker` is them.
- Two bright palettes, `sky` and `mint`, sit beside the dark ones and `paper`.
- Every frame has a paper grain and the Sikka mark in the top-left corner (no text there).

A figure with `value` counts up and lands exactly on Python's string; its `text` must show that same
number (or `value` is 0), or the build fails. Every video ends with an
`end` beat (the end card; the channel's disclaimer goes in the description, owner 2026-11-20).

## Pace and length

Long videos play at **tempo 1.25** (`TEMPOS` in `renderer/timeline/build.py`; 1.5 until
2026-11-04, when the owner found it too fast to hear clearly). The voice speaks at 1.25× and every pause,
animation, transition and camera move runs 1.25× faster with it, like watching at that playback
speed. Write on the story clock: `min_sec` and `{"sec": …}` events are story seconds.

At this pace narration runs about **180 words a minute**. A 180–240 s video needs roughly
**540–720 words** across 36–50 beats (the range is `longLengthMinSec`–`longLengthMaxSec` in `config/settings.json`).

**Shape (owner reset, 2026-10-21):** the plan's `story` is a long format from
`channels/<channel>/research/formats.json` (`list_explained`, `once_you_understand`, `which_one_are_you`,
`how_they_make_money`, `rich_vs_poor`). Build it as a list: a 30-second hook that promises every
item and teases the worst one, then one `chapter` per item (6–9), each a mini story with the cast,
one or two computed figures and a cliffhanger line into the next chapter; a recap-and-tease every
2–3 minutes ("that's three traps; the next one costs the most"); the strongest item last; the end
card. Big captions run along the bottom automatically: keep the bottom 15% free of scene text.

## Craft rules

- Hook in the first 30 s with money stakes; chapters from the start; an escalation around 1:30
  and 3:00; a new visual idea every 3–6 s.
- On screen: keywords and figures only, never the narration word for word.
- Mix scenes: cast moments between data scenes, so the story stays about people.
- Checked on every render: a picture that keeps moving (`render.json` liveliness: median frame
  change ≥ 1.2, under 15% still samples, no 4-second stretch with nothing moving).
