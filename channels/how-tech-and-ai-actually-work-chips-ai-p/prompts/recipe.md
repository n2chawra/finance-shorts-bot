# Champion recipe: How Tech Works

The writer follows this over the shared prompts' defaults (which often use money stories, a 28–35 s
length and money figures as examples). The hard rules do not change: true, sourced facts; figures from code or from a
sourced `facts` entry; one narrator; captions of every word. Sources: `research/advice.md`,
`research/style.json`, `style-study/2026-11-18-references.md`.

## The story

- **One thing, all the way down.** Every video follows one real thing (a chip, a phone, a cable, a model)
  or one everyday action (tap to pay, ask an AI, send a message) down to the mechanism, never skipping a
  causal step. If a step can't be shown accurately, the video doesn't promise it.
- **Topic kinds (Shorts)** (owner, 2026-12-09; replaces the 2026-12-05 "machines 3 in 5" mix). The mix is
  set per 14 Shorts by each format's `mix` in `research/formats.json` (counted from 2026-12-10, `mixSince`)
  and enforced through `state.formats_due`: the planner takes the most-behind format. Within a format the
  topic score (`state`'s `topic_feed.topic_fit`) still picks the topic. **Final since 2026-12-21** (owner: testing
  and judging are over; `research/formats.json` `strict`, only the owner changes the mix): `machine_works` 8 and
  `tech_icons` 6; every other format is mix 0.
  - **8 in 14: `machine_works`**, famous named machines and vehicles first (Paris Metro on rubber tyres,
    maglev, container ship stacks, a tunnel boring machine, a starter motor).
  - **0 in 14: `gadget_inside`** (off since 2026-12-21), phones, gadgets and consoles with a part that visibly moves (a camera
    stabiliser, a haptic motor, a fan) and everyday objects nearly everyone has used (elevator, car key,
    toilet flush, zipper, lock).
  - **0 in 14: `ai_robots`** (off since 2026-12-21: 3 of 3 under 200 views), AI you can watch move: humanoid robot hands, Waymo's lidar, a robot vacuum
    mapping a room, warehouse robots, data-centre robot arms.
  - **6 in 14: `tech_icons`**, famous tech hardware, a brand plus a moving part: NVIDIA, SpaceX's booster
    catch and Starship, ASML, Apple, Tesla, Sony.
  - `invention_story`, `zoom_inside` and `ai_skit` get no Shorts (mix 0). No Shorts cut from the week's long
    video.
  - `earlyStop`: a format whose first 3 Shorts since 2026-12-10 all stay under 700 views at 48 h pauses; off for
    `machine_works` and `tech_icons` since 2026-12-21 (`earlyStopOverride`).
  - **Why** (our Shorts, 22 Nov–7 Dec): machines median 1,208 views (13 of 15 over 1K), everything else
    median 220 (4 of 9 over 1K), but the non-machine Shorts with a brand and a physical part did as well
    (NVIDIA's first chip 1,502, the brick phone 1,417, Tesla's battery can 1,250, Dyson 1,227, DLSS 1,021);
    the flops were pure signals (internet cable twice, iPhone IR dots, QR code, a power station). Nothing
    passed 1,750, and machines are the niche's most crowded lane (630 videos from 24 channels in 30 days,
    `research/families.json`), while AI-how-it-works is a gap (hit rate 0.34, rising). All-machine Shorts
    also built a gearhead audience that skips our chips/AI long videos (4–161 views).
- **Prefer a visible payoff** (owner, 2026-12-05, kept 2026-12-09 in every format; never a hard rule): the
  thing the Short explains moves on screen (wheels, a hull, a brake, a fan, a piston, a robot hand closing,
  a lidar sweeping, a booster's chopsticks closing). So far an invisible signal alone (electricity, data,
  light in a fibre, radio, codes, IR dots) has done far worse, so `facets.visible` "signal" ranks lower in the
  topic score for as long as our own Shorts say so. Every Short's plan carries its facets (check-plan) so
  the score keeps learning.
- **Every topic carries an `oddity`**: what looks wrong in frame 0 (a metro on rubber tyres, a train
  floating above its track). The first frame shows it.
- **Topic kinds (long)** (owner, 2026-12-21; 2 a week, out Wed and Sat, was 3): `long_famous_machine` ("How a famous
  machine works inside, every part": a named vehicle, engine, aircraft, train or rocket people know, e.g. an F1 power
  unit, a Koenigsegg, the Ducati Desmo, the GE9X, the Shinkansen or a maglev, a Falcon 9 landing, cut open in 3D part by
  part) alternating with `inside_when_you` (what happens inside X when you Y), limited to physical things you can see
  move. No AI, chip-signal or network long video: `how_ai_works` and `how_network_works` are retired for long (AI, chip
  and network longs 1–48 views; the electron microscope 175 and the keyboard 135 did best; our Shorts audience watches
  famous machines, Koenigsegg 2,245, Paris Metro 1,790; in the scan the machine longs, "Inside the Formula 1 Engine: How
  It Works (3D Animation)" 19K and the McLaren MP4/4 engine 5.7K, beat the other tech longs, median 1.4K).
- **True:** every figure is a sourced fact (transistor counts, sizes, speeds, energy, dates) or computed
  from one by code. Comparisons ("as many as the stars in 300 galaxies") are computed from sourced figures.

## The first second

- **The subject is on screen and already moving at frame 0** (84% of the references show it by 2 s):
  a phone splitting into its layers, a chip seen as a city at night, the machine running in cutaway.
- **At most 2–3 words on screen** in the first second. Never a calm object resting on a plain backdrop
  (the weakest reference, 48K).
- The first spoken line names the thing and asks the question or states the surprising fact ("Inside this
  chip are 92 billion switches. Here's how one of them flips.").
- **No figure in the first 3 s unless it is the picture** (11% of the references); the first figure lands
  by about 10 s in a Short and 16 s in a long video, felt at body or city scale.

## Length and pace

- **Shorts: 45–60 s**, about 210 words a minute (owner, 2026-12-16: "increase the pace by 1.3x"; 160–210 words), a new picture every 3–5 s (the references
  median 5.6 s; we run faster), the payoff at about half to two thirds, the last line looping into the
  first frame.
- **Long: 7–8 minutes** (owner, 2026-11-18), about 155 words a minute. A big comparison within 10 s; a route map of the
  video by 60 s; 7–10 chapters of 40–145 s, each one scale deeper or one new part; a surprise at about 70%;
  climb back out to the opening action and loop to the first line. Chapter cards between chapters.
- **Long, the first 30 seconds** (owner, 2026-12-21; the long_story README's "The cover names the thing"): frame 0 is the
  machine already cut open and running in cutaway, the first line is the title's promise, no history, setup or "in this
  video" before 30 s, and the route map of the chapters is on screen by 30 s (sooner than the 60 s above).
- **Long, the cover** (owner, 2026-12-21; click-through was 0.7–1.6%, "GHOST KEYS" 0.9%, "SECRETLY TWO" 0.7%): the thing
  the title names is the main picture, big and recognisable on a phone (the keyboard cut open with the key going down, the
  F1 engine), lit bright on a contrasting ground, never dark-on-dark with a generic glow; 2–4 words that complete or answer
  the title's promise in plain words ("1 KEY = 3 SIGNALS"), never a riddle word ("GHOST KEYS", "SECRETLY TWO", "HIDDEN
  GRID"); title and cover one promise, not the same words. This wins over `style-study/2026-11-20-thumbnails.md`.

## The look (3D)

- **A lit 3D object on a dark studio stage** (reflective floor, soft key and rim light, one accent colour,
  bloom on glowing parts, depth of field), drawn with the 3D engine (`remotion/src/three/`). Flat cards
  (`remotion/src/flat/tech/`) only for lists, charts and sourced documents.
- **Every change on a spoken word**: a part lifts out, a cutaway opens, the camera dives, a label writes
  on, a signal travels a glowing path. The camera never stops; at least three shot sizes a video.
- **Scale dives** through levels (device → board → chip → core → transistor), each level with a scale
  badge and a familiar comparison.
- **Labels on the parts** (leader lines that write on), figures on things in the scene, from
  `params.fig`. "Illustration", "not to scale" or "3D recreation" tags where they apply.
- **No recurring cast**; a 3D character only in the AI-skit test. No footage, presenters or real clips.

## Sound

- The channel's own beds and effects (`channel.json` `sound`): a dark, low ambient bed well under the
  voice, soft whooshes, ticks and swells on the moments, the music dropping before each reveal.

## Words

- Plain words; a technical term the first time it's used comes with what it is ("a transistor, a switch
  with no moving parts").
- No "Did you know", no "Watch this", no hype ("revolutionary", "mind-blowing", "game-changer"), no AI
  script tics ("delve", "in today's world", "let's dive in", "it's important to note").
- Talk to the viewer about their own device once ("the phone in your hand").

## Every video its own device (owner, 2026-11-18)

Each video picks one main device, different from the last three, and names it in the plan (`device`):
**scale dive**, **explode and label**, **cutaway run** (the machine working, sliced open), **follow the
signal** (one bit or photon's journey), **look morph** (textured → wireframe → clay), **build it up**
(assembled part by part, as invented), **side by side at true size**, **counter** (a number climbing as
the machine works). The look and sound stay the channel's.
