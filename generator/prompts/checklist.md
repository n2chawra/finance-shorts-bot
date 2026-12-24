# What keeps failing, and how to write it right the first time

2026-10-29, owner: "every time it takes lots of retries before it gets shipped". The last 33
videos took up to twelve failed steps each. Each item below cost several re-renders or rewrites.
Writers (the video routine, Studio) read this before writing a script, and again before the stills.

**Start with the owner's notes.** `state` → `owner_feedback`: his open notes come right after the
hard rules (a `wrong` note is a rule until the improver addresses it), and his picks and stales show
what he wants on the channel. `failures` prints the open notes at the top too.

**Then what failed lately.** `python -m generator.run failures --format short --channel <channel>` (or `long`)
groups the last two weeks' failed checks with the fix for each. Avoid every item it lists.

**After every edit, run the quick check.** `python -m generator.run lint <id> --channel <channel>` takes about twenty
seconds. It builds the timeline on an estimated voice and runs every check that needs no pixels: the
story spine, the picture following the words, gaps, shot sizes, devices, props against recent
videos, the thumbnail spec, length and your own code (`tsc`). Fix until it prints `ok`, and only then
spend a minute on `render --preview` and a QA round; the full render comes only after QA passes those stills (it refuses before). Timing findings are on the estimated voice, so
fix any beat near a limit as well.

## Numbers and words (number check)
- No digit in anything shown or said: figures are `{placeholders}`, and so are **the title and the
  description**. "{worth_final} in one year" is filled from the maths at ship time; a typed "$500K"
  fails. Years and dates ("2027", "October 28") are fine.
  A directed beat's `place` and moments' `what` are your notes to the director, never drawn: a model name there
  ("the Boeing 737", "Chapter 11") is fine (2026-12-07); a label, sign, tag or `fig` still takes placeholders.
- `@name.key` reads a maths result or one of its own inputs (`@home.amount`). The error lists the
  keys when one is wrong.
- An event's `word` is spelled exactly as in `say`. A figure is spoken as words, so put events on
  the words around it, never on the figure.
- A word said twice in the line: the event lands on the first. For a later one add `"nth": 2`
  (`{"word": "toys", "nth": 2}`); lint notes every event on a repeated word without it.
- Ids may be anything (`y1`, `c6-worth`): they are never shown.
- **Say every figure the picture shows** (`spoken_figure_problems`, owner 2026-11-11 on the Ohtani
  Short: "animation were showing numbers difference but voice speaking was very little to understand"):
  after the hook, each `{figure}` in a beat's params is in that beat's `say` or an earlier one, with
  what it means ("the deal is {fact1}, but he takes {fact4} a year now; the rest waits ten years").
  No riddles in place of numbers ("far more", "a side cheque"): the viewer must follow the story
  with the sound on and the screen off. Short on words? Cut a beat, not the explanation.
- **Millions and billions read as words** (owner, 2026-11-05): "$10 billion", never
  "$10,000,000,000". Give money inputs round values (`10000000000` shows as "$10 billion", `1500000` as
  "$1.5 million"); a title or description showing 7+ digits fails the number check.
- No line opens like a line in the last ten scripts (the error quotes it). Write your own openings
  and skip stock ones ("to be fair", "so the money", "that's more than").

- **A camera key sits on one of the beat's `events`** (2026-12-05: 9 videos in 14 days): `params.camera`
  keys name an event of that beat, never a word that has no event.
- **Params before the number check; every moment has `at`** (2026-12-22: 10 videos ran the number check with
  directed beats that had no params yet, 5 had a moment with no `at`): write each beat's component, place, camera
  and moments before the first number check, and key every moment with `"at": "<event>"`, never `sec`.
- **Copy the feed topic's facts exactly** (11 videos): value, unit and date as the feed has them; a fact the feed
  doesn't have fails the number check. The same for `plan.topic.facets` (10 plans failed with it empty).
- **The first figure by 9 s** (37 videos): a `{figure}` on a thing in the place in the hook or the promise.
- **A question every 20 s or so** (37 videos): say the viewer's next question out loud and answer it.

## Plan values (planner; 2026-12-05)
- Copy `arms` and the style options (palette, bpm, genre) from `state`; the error lists the allowed values
  (29 plans failed on one).
- Rotate what the last videos used: story, hook style, music genre, the description's opening words
  (63 plans failed on a repeat). `state` lists them; check before writing the plan, not after.

## Claims (fact review)
- **Assumptions are said as assumptions.** A return, a growth rate, a depreciation or a card's APR is
  "if it grows 7% a year" / "at a 22% card rate", and it appears on screen or on the end card. A
  figure that rests on an assumption is never said as a certainty ("it earns $700,000" → "at 7% a
  year, that's {x} a year").
- **No "most people", "everyone", "nobody"** without a source. Cut it or say "many".
- **Every comparison names its time** ("in 10 years", "a year").
- **No overstatement:** "could save", not "saved"; the hook says what the numbers show, no more.
- **Title and description promise only what the video shows.** A count matches its list ("five
  debts" = five levels). A figure the description mentions appears in the video.
- **Typical, not extreme, examples:** salaries, rates and minimums as they usually are in the story's
  country (a UK card minimum covers interest plus 1%; a US doctor earns about $350–400K, not $500K).
- **Rules and taxes as the rule says them,** with the country named. "Zero interest" deals mention
  the fee.
- Real people and companies: only well-known public facts, no invented quotes.

## Hook, voice and shape (owner, 2026-10-30)
- **The hook names the subject and asks; the payoff waits** (owner, 2026-11-16): the person,
  business or the price the viewer pays in its first sentence ("Costco sells you a hot dog for {price}.
  So how does it make any money?"), never the payoff's figure, in the hook, the promise or the title,
  and at most one figure in the title. No "You think …?", no stock tag ("Watch this.", "Here's why.")
  (`generator/story.py` `hook_problems`, `reveal_problems`, `title_reveal_problems`). Plain words: no
  "revenue", "Treasury", "net worth", "margin" on the second line (`second_line_problems`).
- **Voices**: one narrator for the channel; the cast speak when they act in the story.
- **Shape**: the plan's shape in `script.shape`; level chips and the word "level" only in `levels`.
- **The thing, not the character**: in a narrator beat the camera frames the item being explained;
  every figure sits on its thing (it pulses while said).
- **Directed** (owner, 2026-11-13): every beat is `scene: "directed"` (`generator/prompts/director.md`):
  its own place, someone doing something, the figure on a thing, a moving camera, changes on words.
- **Story**: one person in one concrete moment, no more than 2 hedges (might, can, some), no warm-up
  opener, a new open question every 2–3 beats, the hook's answer only in the payoff.

## Directed shots (every new video; owner, 2026-11-13; `generator/prompts/director.md`)
- **Every beat's params**: `component`, `place`, `camera` (sizes on words), `moments` (each on an event),
  `things`, `fig` (placeholders). The build rejects a directed beat without them.
- **Four places or more in a Short**, none the same as a recent video's (a note from the craft gate);
  a place returns only when the story goes back there.
- **Something new at least every 2.5 s**, each change on the word that names it (`moments`).
- **No filler moments** (owner, 2026-12-08: "ai slop"): an `accent`, glint or "lights as '<word>' is said" is not a
  change and never counts for the gap; over a fifth of a video's moments as fillers fails. In a long video a real
  change at least every 3 s, a new picture every sentence, no more than ~25 s on one component, and every model of a
  real thing follows its published layout (`params.ref`; `generator/prompts/director.md` rule 16).
- **Pictures keep up with the words** (owner, 2026-12-09): a long video needs a real moment at least every 3 spoken
  words (the render fails otherwise), each showing what its clause teaches (the named thing acts), not a pin or label.
- **The figure lives on a thing** in the place (slate, counter, billboard, tag, screen, hull), at least
  44 px after the camera's zoom in a Short (30 in a long video); fine print is `<Txt deco>`.
- **No figure typed into code**: read `p.beat.params.fig.<name>` (the code check fails "$11B" in a file).
- **People act**: a pose, a gesture, a face that changes with the line; real people as `photo` heads,
  never speaking.
- **Keep clear** of a Short's bottom 560 px (captions and YouTube's buttons), its right-hand 150 px and the
  top-left logo for anything the viewer must see.
- **The first frame** shows the subject with something moving; **the last** leads back into the first.
- **A photo already has faces and lettering** (Craze & Crash: four Shorts failed QA after three rounds on
  25-26 Nov, each round finding the next card on a face or a sign). Before any text layer goes over a photo (a
  headline card, a source chip, a poster's title and figure, a depth layer's sub, a label), look at the photo and
  set its `focus` (or the layer's `pos`) so the text lands on plain ground: sky, a blank wall, the darkened edge.
  Never on a face, never on the photo's own sign, logo or words. A push-in or depth close-up keeps the eyes at
  least 15% below the top edge and every named face inside the frame. Check each such layer on its still before
  QA, all of them in one pass: QA fails text on text and a covered face every time.

## Pictures (the old shot, build and board beats: re-renders of old videos only)
- **Something new at least every 2.5 s:** an action on every phrase, each on the word that names it
  (70% of a beat's actions must show what is said then).
- **The thing named is the thing drawn.** "a whole car" shows a car prop, not a rocket.
- **Actors at spots 0.2–0.8 in a Short, beside things, never behind them.** Items at least 0.2 apart
  in `x` at the same height, and `size` 0.12 or more.
- **A `grow` near the edge is capped** at the room the thing has (anything up to 1.2 is kept and the
  thing slides in a little). To grow big, stand the thing nearer the middle (x 0.35–0.65).
- **Labels of at most three words; tags hold a figure.** They are drawn after the camera, clamped
  inside the frame and kept off the captions band, but a long label still shrinks.
- **The HUD counter** shows on `build` and `shot` beats and gives way on its own on type, stats,
  case, chapter and custom beats. Set it in the beat whose line says that figure, with a label for
  whose figure it is (`"Rohan's pot"`), so it never shows the last speaker's number.
- **A board beat speaks for 6.5 s at most** (one sentence, one picture), and no beat runs 3 s
  without an event: split a long promise or turn instead of stretching it (3 of the 2026-11-03
  Shorts were sent back for both).
- **A board room** (cast + things): leave the things' `y` unset so they float over the heads, and
  never put a thing's `x` on an actor's spot. Cards (no cast) have the whole middle to themselves.
- **Custom Turn bars:** a column label fits its column's width (`fitLine(label, fs, columnWidth)`),
  two short words at most, or two labels print over each other (QA, v-20261103-03).
- **Inputs before results:** show the amount and the rate before the figure they make.
- **The first frame of the hook** has words and the main thing on screen, never an empty or dark frame.
- **A close or extreme shot every few seconds,** and never four shots of one size in a row.
- **Props:** eight or more of the story's own, at most 30% shared with the last ten videos. Prop
  lettering is fine on the subject; ghost and corner props lose theirs automatically.

- **Things arrive on their words** (owner, 2026-11-03): a board thing nothing acts on until 0.6 s into
  the beat now waits off screen and enters just before its first action, so put each thing's first
  action on the word that names it; one that must be there at frame 0 needs an action at the start.
- **Board actions change the picture** (`mark_problems`, owner 2026-11-03: "same stuff coming"): at
  most 65% of a board video's actions may be marks (glow, stamp, bubble, cross, tick, strike, shake,
  label, tag, chip). Give clauses a change: enter, swap, flow, multiply, grow, or a panel.
- **No glow; one big hero** (`stage_problems`, owner 2026-11-11 on the Ronaldo Short: "the glowing thing
  is very poor… everything is in the middle, make screen bigger"): no `glow` action anywhere; a Short's
  build beat holds at most 3 things, the one the line is about at `size` 0.28-0.40, and a `grow` is
  1.3x or more. Don't open a beat on a mark at `sec: 0`; open it on a change.
- **Edge cuts from the follow camera** (26 Shorts in two weeks, 2026-11-11): a pushed-in shot now keeps
  170 px around a thing that carries a tag or label; still, put the beat's things between x 0.2 and 0.8
  (a cheque at x 0.85 is cut whatever the camera does).
- **Directed shots: the camera stops at 1.3x** (owner, 2026-11-16, GTA Short: "zoom out a little bit so
  that all things comes in picture"; QA's edge cuts on 30 videos in 14 days). `View` clamps any zoom
  above `MAX_ZOOM`; draw a close-up big instead of pushing past it, and frame people, screens and signs
  whole with ~60 px to spare (only a close shot may crop, never a face, a figure or a sign).
- **Real faces and logos** (owner, 2026-11-11): a famous person is a bobblehead actor
  (`"who": "photo:<name>"`, never speaking) or a die-cut sticker thing (`"prop": "photo:<name>"`); a
  company its cut-out logo. `python -m generator.images search/fetch`, free licences only. Lint fails a
  photo not in the library, one without a cut-out, an actor without a found face, and a real person
  as a speaker. Look at the `-head.png` before using it.
- **The source line shows once** (owner, 2026-11-03): on the first board beat that says a fact; own
  code uses `showsSource(p)`.
- **The source line fits with its month** (2026-11-09: v-20261103-01, -04-03, -05-02, -09-01, -09-03
  cut it at the edge): cut each `facts[].source` to the publisher ("Delta Air Lines", "JPMorgan
  Chase"); the number check fails a line wider than the frame when there's detail left to cut.
- **No stretch of words only** (owner, 2026-11-04, v-20261104-02: 12 s of cards with no things): a
  card beat with a `person` or `doc` panel still lists 1–3 `items` that act on its words; they stand
  under the panel (a doc of at most three rows, no `equation` on the same beat). Two card beats in a
  row with a panel and no things is a fail.
- **Real people and companies** (owner, 2026-11-03): a person gets one short clause the first time
  they are named; a company is its name on a `person` panel or a label, never a pun object.

## Your own code (one file per directed beat; old videos: Hook.tsx, Turn.tsx, Payoff.tsx, props.tsx)
- Directed beats import the flat kit (`../../flat/kit`, `../../flat/cast`); `motion(p)` for timing,
  `Stage` and `View` for the frame and camera, `rng(seed)` for scatter (never `Math.random`).
- Size every word with `fitLine` / `fitWords` and `minText(w, h)` from `../../design/fit`, and keep
  it inside `safeBox(w, h)`. That avoids every "runs outside the frame" and "below the minimum" failure.
- Country and region names on a map: use `MapLabel` or a `Realm`'s `label`, not your own `<text>`. From 25 Dec
  2026 they slide in by themselves when the camera cuts them at a side or the top edge (the geography channel's
  top render failure: 'NOVA SCOTIA', 'PRUSSIA', 'SOVIET UNION' cut off). A `Tag` or hand-written name doesn't.
- Type-safe: a lookup that may be undefined gets `!` or `?? fallback` (`tsc` fails the file).
- Only kit imports, no randomness or clocks: use `random(seed)` from remotion.
- **A place reads as that place** (owner, 2026-11-04: "the city props is shit", a tilted glass slab
  for Neom): a city, downtown or skyline is the shared `city` prop (towers with windows, roofs, a
  crane; `k` 0..1 = how much is built, `state: "dark"` = lights off), one tower is `building`. Your
  own props draw a recognisable thing with its telling details (a shop has an awning and a sign, a
  factory a chimney), never a plain box or slab with a label doing the work.

## Length
- Read the range from `config/settings.json` (`lengthMinSec`–`lengthMaxSec` for Shorts,
  `longLengthMinSec`–`longLengthMaxSec` for long videos). It changes. Count words at about 200 a
  minute (Shorts) or 180 a minute (long, tempo 1.25 since 2026-11-04), and check `lint`'s estimate.
- **Signs and labels cut by a push-in** (QA's top failure, 29 videos in 14 days; 2026-11-14): flat-kit
  `Txt deco` print at the frame's minimum size or bigger (44 px in a Short) is a label now, and the layout
  gate measures it like one: cut by the frame, under the minimum, or in the bottom zone fails ("MEMBERS"
  read "EMBERS" on the Costco Short). Keep signs at least 60 px inside the window the push-in ends on (the
  frame divided by the zoom, around the camera's centre), draw them at 48 px or more so a slight pull-back
  doesn't dip under 44, and keep real small print under 44 px.
- **A channel's own voice pace sets the word count.** The tech channel's Shorts speak at about 164 words a minute since 2026-11-19 (owner: "increase the pace a little"), so 125–165 words fill 45–60 s; count at the channel's pace, never at the 150 of its recipe.
- **A long title names the story as a stranger searches it** (owner, 2026-11-23, Texas City). The plan's `search` is
  the event's common name ("bp texas city refinery explosion"); the title says it, the event by its noun
  ("Inside the Texas City Refinery Explosion"), then the curiosity; an event's thumbnail shows the event (the
  fireball, the collapse), never a gauge or screen as the subject. check-plan and the thumbnail spec check fail both.
- **A long cover names the thing; the first 30 s deliver it** (owner, 2026-12-21: click-through 0.7–1.6% on "GHOST KEYS"
  and "SECRETLY TWO", 26–45% left at 30 s). The cover's main picture is the thing the title names, big and bright on a
  contrasting ground, with 2–4 plain words that complete or answer the title's promise, never a riddle word; frame 0 is
  the result or the machine cut open and moving, the first line is the title's promise, no history or setup before 30 s,
  the route map of the chapters by 30 s (`long_story` README "The cover names the thing"). QA rejects either.
- **A long video's camera zooms only when the line needs it** (owner, 2026-11-24, L-20261124-21: "too many zoom in and zoom outs"). That video changed shot size every 1.3 s; `lint` and the render now fail a long video under one size change per 5 s on average or with more than 3 zooms in and straight back out inside 4 s. Hold a size for the idea and drift, pan or orbit inside it.
- **A long hook shows the everyday thing before the machine** (owner, 2026-11-24, same video): the phone, then its chip, then the system that made it, each on its word (`long_story` README, Hook).
- **Water moves like water** (owner, 2026-11-25, v-20261125-12): a flood, sea or rising water is `MapWater` (wavy front, foam, ripples, lapping shore), never a flat shape that scales up (`generator/prompts/director.md`).
- **Kerala is Keralam** (since 25 Aug 2026, The Kerala (Alteration of Name) Act, 2026): say and show Keralam / केरलम for the state today; Kerala / केरल only for its history before then. The India map draws केरलम (`stateHi`, `stateNow` in `remotion/src/flat/india.tsx`).
- **Show it working, not its result appearing** (owner, 2026-11-27, L-20261127-21: "I have to hear things properly to understand rather than seeing"). On the 3D kit, a line that says something acts on something (multiplies, picks, sends, pushes, turns into) gets `params.shows` (what a viewer with the sound off sees: input → the part acting → output) and a moment that moves one thing on another; `lint` fails it otherwise (`story.mechanism_problems`, director.md rule 13). Tiles, bars and cards that just appear are a recap, not the explanation.
- **A face is a face; the opening is recognisable** (owner, 2026-11-29, v-20261129-22 Face ID: "the face animation is very bad ... till 20 seconds"). On the 3D kit a person's head is `Bust3D` (eyes, nose, lips, hair, blinks) with dots and scans inside it on its skin (`bustDots`, `FaceMap3D`); particles are round (`Dots3D`), never square points; in the first beats a named thing is seen from the side that says what it is (a phone's screen, a face's front), and a close-up keeps what the part belongs to in frame (director.md rule 14).
- **A how-it-works or invention Short is a chain of problems** (owner, 2026-12-01: the DLSS, ballpoint pen and safety pin Shorts). Name the product in line 1 from the viewer's own use, say the problem before the fix, make every step the answer to the last one's problem, show the inventor's moment as the longest shot (the marble's wet line out of the puddle) and the thing really working (ink laid on paper as a word is written). Dates, patent numbers and sales counts are a clause, never a beat or the payoff (writer.md).
- **The hook's question is answered last, and never with a date** (owner, 2026-12-02, on the QR-code Short). If line 1 asks "why/how", the promise and build beats are the problems that make it hard, and the answer comes at the turn or payoff. In a how-it-works or invention Short a payoff that says when it was released, launched or patented fails `dated_payoff_problems`; end on the surprising thing it does.
- **A held 3D shot shows the whole machine** (owner, 2026-12-03, v-20261203-21 elevator: "still pictures were zoomed in ... jerk screen moves"). On the 3D kit a shot that holds 2 s or more is medium, with the working part and what it belongs to inside the frame; a close push is one word's moment and comes back out; a crane, orbit or fly that starts elsewhere within 0.4 s of the last move now cuts there instead of swinging (`three/Director.ts`), so give each move room or cut on purpose (director.md rule 5).
- **A route on a map is followed close** (owner, 2026-12-03, Naksha Bharat v-20261203-62 bullet train: "looks congested on a big map"). The camera rides with the line's head so the next stop is ~300 px away, the stop named on the word sits near the middle, at most two station boards at once; more than four stops in one line go across beats; the whole route only once, thick, with dots and its two ends labelled (director.md rule 5).
- **A Short holds one shot size at most 6 s** (craft note, 2026-12-04): a beat longer than that changes size on a word inside it (wide → medium on the failing part, medium → close on the figure), or splits into two beats.
- **Someone drawing a map uses the kit's `MapMaker`** (owner, 2026-12-04, v-20261204-11: "Map maker animation could have been better"): the sheet unrolls on its word, each line inks on a spoken word with the `Quill`'s nib riding it, the character stands beside the sheet and holds the quill via `reach()`; never a hand-drawn rectangle and triangle (`remotion/src/flat/mapmaker.tsx`).
- **The Earth spins on a globe; water swallows named things** (owner, 2026-12-06, v-20261206-12: "earth spinner in the flat map is very bad … how water gets growing also not shown in an engaging way"). A spinning, slowing or stopping Earth is `WorldMap kind="globe"` turned by `lon0`, never a flat map panned sideways; moving water is `MapWater`/`Flood` seen close, its front rolling over a named city or coast on the word, never a band growing at a whole-world map's edge (director.md; lint in `renderer/life.py`).
- **The 3D camera parks while a line explains** (owner, 2026-12-02, How Tech Works' L-20261201-21: "too much screen is moving while explanation is going on"). Camera moves land on their word within ~0.8 s and then hold still; the machine moves, not the frame. Use `wordCamera` from `three/Director.ts`, never a camera that creeps under the whole line (director.md rule 5).
- **The spoken hook names what the Short explains** (owner, 2026-12-10, Kaise Chalta Hai v-20261210-71: "Hook does not say we are showing about dialysis. User can go without watching"). The title is not enough: the hook line itself says the thing, machine, place or person ("डायलिसिस मशीन में खून…"). A Devanagari script sets `hook_names` to those words; `generator/story.py` `hook_names_problems` fails a hook that doesn't say them.
- **A long video's moments are things acting, not the same marks** (owner, 2026-12-11, Geography L-20261211-11: "same animation getting repeated again and again"). At most 45% of its real moments may be a fill, a light, a pin, a label or tag, an arrow, a stamp or an outline on a still picture; the rest are things the line names acting in their own place, each chapter with beats coded like a Short's (`renderer/craft.py` `repeat_problems`).
- **The 3D hero stays whole and readable** (owner, 2026-12-11, How Tech v-20261210-21: "Worst animation till date"). Never so close that the object is cut at two frame edges and reads as shapes; no white plastic blown out by bloom; a finger has a hand's shape; solid parts never pass through each other (animator.md rule 6).
- **A long video is not one stage behind thin wrappers** (owner, 2026-12-14, Geography L-20261214-11: "Talking is more animation is less ... Like nothing is happening"). On a flat-kit channel, thin components (under 60 lines) that all render one shared stage from the video's folder (a `GameMap`, an `EraScene`) may draw at most half its time; each chapter gets its own coded place at street height with things acting big in frame, and the cold open shows one big thing acting on its first words (`renderer/craft.py` `one_stage_problems`, lint and render).
- **A what-if tells the stakes; an empire tells how** (owner, 2026-12-15, Geography v-20261215-11 USSR and v-20261215-12 British Empire: "script is very poor not engaging ... like a school presentation"). Size comparisons alone lose viewers: an alternate history says what the changed power would have (army, ports, oil, people), could reach and would rank, one line each from `topic.stakes`; an empire says how each place was won from `topic.how`. At most a third of the lines after the hook measure size or area (`generator/planrules.py`, check-plan and number-check).
- **Copy names from the lists, count before `nth`** (2026-12-23, the failures report: Naksha Bharat sfx kinds on 14 videos, Kaise Chalta Hai word counts). An sfx `kind` is one the error lists, never a new name; an event's `nth` is only for a word said twice or more in its own `say` (a word before `।` counts, since v-20261223-72). On a 3D-model channel, a fresh model reviewer scores every model before any still (model_reviewer.md).
