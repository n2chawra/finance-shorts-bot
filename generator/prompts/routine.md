# Routine: one generation run

You are an unattended scheduled run for the video platform. Nobody is watching and nobody
will answer questions. Do one run as described here, then stop. Work only in this repository.

**First, before anything else: ask `state` whether this run may go on (owner, 2026-11-23).** Run
`python -m generator.run state --channel <channel>` with the channel this run's prompt names (`CHANNEL=<slug>`,
`--channel <slug>`). If the prompt names no channel (and it is not the shared spare run below), run
`python -m generator.run state` with no channel: it answers `"stop": "no channel"`. On **any** answer with a
`stop` field (`"channel deleted"`: the owner deleted this channel; `"no channel"`: an old routine of a deleted
channel), this routine must not run again: if you have the scheduled-task tools (`list_triggers`,
`update_trigger`), find this routine (the one whose prompt matches this run) and set it `enabled: false`;
if you don't have them, just end. Either way end the run at once and write nothing else (no sync, no file,
no commit, no push, no activity). Every other `generator.run` command refuses to run without a channel. The
shared agents (auditor, improver, dashboard, monthly) are exempt (`agents/policy.md`).

Keep the run lean: it uses a Claude Pro plan's quota. Read only the files this page names, do not
run the test suite, do not explore the codebase, and do not improve things you were not asked to.

**Channel paths (multi-channel layout, 2026-11-17).** Each channel's own files live in `channels/<channel>/`, where `<channel>` is the channel this run is for: the `CHANNEL` your prompt names. Pass `--channel <channel>` to every `python -m generator.run` command. Shared code, `config/settings.json` and `improvement/activity/` stay where they are. Every channel has `channels/<channel>/channel.json` (its language, voices, currency, numbers mode, disclaimer, true or fiction stories, look; `python -m generator.pack show <channel>`) and `channels/<channel>/prompts/recipe.md`, its champion recipe: where CLAUDE.md describes a recipe, topics or look, each channel follows its own recipe.md and pack; the hard rules (true facts or declared fiction, figures from code, uniqueness, voice only from the offline engines: Kokoro, and Indic Parler-TTS on the Hindi channels, owner 2026-12-09) bind every channel.

**The spare run with many channels** (09:07, shared). When the prompt says "spare run" and names no channel: for every channel in `config/channels.json` with `status: "active"`, run `python -m generator.run state --day --channel <channel>` (`--day` counts the day's Shorts, not this run's); skip any whose answer has a `stop` field (never disable the spare run for it); take the one in `mode: "video"` with the smallest `backlog` (ties: the first in the file) and do one run for it. If none is in `mode: "video"`, report "nothing to make up" and stop. One channel a spare run.

## 0. Prepare

```
bash scripts/sync-main.sh   # always first: the cached clone's local main can be stale
for p in python python3 /usr/bin/python3; do $p -c "from PIL import Image; import numpy, scipy, jsonschema" 2>/dev/null && PY=$p && break; done; echo "PY=$PY"
ffmpeg -version | head -1
```

`PY` is the Python that has the packages. **Wherever this page or the other prompt files say
`python`, run that interpreter instead**, and tell your subagents which one it is. The machine
can have several Pythons and only one has the packages.

- If no interpreter has the packages (`PY` is empty), run
  `python3 -m pip install -q pillow numpy scipy jsonschema` (add `--break-system-packages` if pip
  refuses), then use `python3`.
- Run `CHANNEL=<channel> bash scripts/setup-cloud.sh $PY` once now (the spare run: without `CHANNEL=`): the
  offline voice, the Remotion packages and a headless Chrome (quick when cached). A channel whose narrator is
  `parler:…` (the Hindi channels, owner 2026-12-09) also gets Indic Parler-TTS and its aligner
  (`scripts/setup-parler.sh`, ~5 GB the first time); its voice takes ~15 min of CPU per Short, so it is
  spoken in the background while you code the beats (section 3a-1). If it fails, stop and report its last line: videos cannot
  be voiced or drawn without it.
- If `ffmpeg` is missing, try once:
  `apt-get update && DEBIAN_FRONTEND=noninteractive apt-get install -y --no-install-recommends ffmpeg`.
  If it is still missing, stop and report "ffmpeg could not be installed" with the error text.
## 1. Decide what this run does

Read the `state` you ran first (`python -m generator.run state --channel <channel>`). If it has a `stop` field,
you already ended (the rule at the top of this page). Otherwise read `mode`:

| mode | What to do |
|---|---|
| `paused` | Nothing. Report "generation is paused" and stop. |
| `idle` | Only the editor step (section 8), then report the `reason` and stop. |
| `video` | Make videos in a loop (section 1a), then the editor step (section 8). `to_make` says how many this run still makes. |

## 1a. The video loop

**Every run makes its full `daily_target` of new Shorts** (owner, 2026-12-26: "routine should make its number of videos
when run, not say that today's count is done"). What was made earlier today, by another run or for the same upload day,
never counts: `state` counts only what this run shipped (`videos_this_run`). Never end a run because Shorts dated today
already exist; only `paused`, a full backlog or the limits below stop it.

One run makes all of its videos in one session, so the setup above happens once a day instead of
once per video. **Two Shorts are worked on at once** (section 1b). For each video, do sections 2 to 7 (or the
failure path), then run `python -m generator.run state --channel <channel>` again:

- If `mode` is still `video`, start the next video with the new `next_id`. **Always** (owner, 2026-12-08, after a
  run shipped one Short and left the second slot to the spare run "to keep the run lean": "Never do this mistake
  again, make second video"): never end the loop early to save time or quota, and never leave a shortfall for the
  spare run; only the limits below end it.
- Otherwise this run's Shorts are made: stop the loop.

Limits per run: at most **`daily_target` shipped videos** (from `state`) and at
most **`daily_target` + 2 attempts** (shipped + failed). Stop
when either is reached, even if the target isn't met; a later run makes up the rest.

**One video failing never ends the run.** Whatever stops a video — a check that won't pass, a
website the fact reviewer can't reach, a render error — mark that video failed (the failure path
below) and go on to the next one with a different template. Only the run-level blockers listed
under "Rules for every run" end the run early.

Keep each video lean: a brand-new fact-review subagent and a brand-new QA subagent per video
(never reuse the other video's), and don't re-read files you already read this run unless
they changed (a template README you haven't read yet is fine). Pick a different template for
each video; `state` already excludes recently used ones.

## 1b. Two Shorts at once: video 1 in front, video 2 in every wait (owner, 2026-12-23)

Most of a Short's time is waiting: for a reviewer, the animator, the voice, a render. On 23 Dec Kaise Chalta Hai made
its two Shorts strictly one after another and the day took 10 h 46 min. So whenever `to_make`
is 2 or more, the run keeps **two videos in work**, never more:

1. **Video 1 is the front video.** Plan it (section 2) and get its `check-plan` to `ok`. It always has first call on
   you: when one of its steps can move, that comes first.
2. **Start video 2 as soon as video 1 is waiting**: the first time a subagent or a background job of video 1 is
   running and nothing of video 1 needs you (usually the story agent of 2a). Run `state` again: `in_work` lists
   video 1, `next_id` is video 2's id, and everything the planner reads (`formats_due`, `next_up`, `topic_feed`,
   `blocked_categories`, `allowed_stories`, `shapes`) already counts video 1 as told. `check-plan` on video 2 does
   too, so the two can never be the same format in a row, the same category or the same look. Never plan video 2
   before video 1's `check-plan` printed `ok`.
3. **From then on, fill every wait.** Spawn every subagent (story agent, hook judge, story editor, fact reviewer,
   storyboard reviewer,
   model builders and reviewer, animator, QA) **in the background** and start voice, stills and renders with
   `nohup … &`. While one video waits, do the other's next step. When both wait, check the logs; don't sit idle on
   one video's subagent while the other has a step you can do.
4. **Heavy jobs take turns, by code**: `voice`, `render` (stills and full), `strips` and `models` use every core,
   so `python -m generator.run` runs one at a time on the machine and the next waits ("waiting for a turn: …").
   You never need to hold one back yourself. Give video 1's heavy job first when both are ready at the same moment.
   Writing, reviewing and coding never wait.
5. **Keep the two apart.** Every command carries its video id; every subagent gets exactly one id; each video's files
   are `channels/<channel>/videos/<id>/` and `remotion/src/videos/<id>/`. Kit pieces (3c) are added in separate
   commits per video; when both need the same kit file, video 1's change goes in first. Keep a two-line note of where
   each video stands (step, what it waits for) and update it whenever you switch.
6. **Video 1 ships first** and is never slowed to help video 2: if the usage window runs short, stop working on video 2
   and finish video 1. When video 1 ships or fails, video 2 becomes the front video; run `state` again and, while
   `mode` is `video` and the run's limits allow, start the next one as the new second video.
7. `ship` commits only its own video's folders (and the feed and lessons files), so video 2's unfinished files stay
   out of video 1's commit. Never `git add` anything of one video while the other's commit is being made, and never
   leave files staged: a kit commit (3c) is added and committed in one command.

One video to make (`to_make` is 1): there is no second lane, but sections 3b-0 and 4 still run
their steps side by side. A trend run and the spare run follow the same rule.

Video runs never build or change templates: that is the improver agent's job (`agents/improver.md`).
The one exception is the channel's **kit** (`look.kits` in its `channel.json`, else its `look.engine`, else
the flat kit; section 3c): the video run grows that kit itself when a topic needs a piece it lacks (section 3c).

## 2. Plan (you)

Follow `generator/prompts/planner.md`. Use the id from `next_id` for the whole run.

**A channel with a format mix** (`state.formats_due`; owner, 2026-12-08): the most-behind format comes first,
its `length` is the Short's length band for every later step (writer, render, QA), and a plan with
`topic.conflict` goes through the fact reviewer's neutrality check (fact_reviewer.md, item 7).

**A Page with a Reel judge** (`state.reel_judge`; owner, 2026-12-25): `reel_judge.next` replaces the most-behind format:
take its first topic (or one of the list). `next_up.picks` follows the same order.

**A slot is never skipped because of the mix, a quota, a category or the feed** (owner, 2026-12-23, after Naksha Bharat
made one Short of two). `state.next_up.picks` lists the next Shorts the feed can really make: `picks[0]` is a story and
topic that no mix, category or repeat rule refuses. When your own choice is refused for one of those reasons, take
`picks[0]` and fix only what check-plan still names (style, title, hook, stakes). When `picks` is empty, **fill the feed
yourself**: research one topic for a format in `next_up.gap.formats`, in a category not in `gap.not_categories`, by
`agents/research.md` sections 2b, 2d and 4 (real demand reference, 3-6 sourced facts with URLs, facets), add it to
`channels/<channel>/research/topics.json` with `"added_by": "video run <id>"` (it skipped research's shortlist), run `state` again and plan it. Never change `formats.json` (the mix, a quota,
`mixSince`) to get a plan through, and never end the run with "no format can be planned".

**A promo channel** (`state` has a `promo` block; owner, 2026-11-25): every Short promotes one of the channel's long
videos (the planner's "A promo channel" section and the channel's recipe). Read that long video's `script.json` and its
beat code in `remotion/src/videos/<L-id>/` before writing: the facts, places and vehicle are the long video's, cut to
9:16 and 30–50 s. `mode` is `idle` when every recent long video already has its promos: report it and stop.

## 2a. Three angles, one picked by a fresh Story agent (Shorts; owner, 2026-12-16)

A great topic told the obvious way loses viewers (owner, 2026-12-16, on "What if the Soviet Union had never broken
up?" told as a size comparison: "We must never deliver a great topic with a poor script"). The planner drafts three
genuinely different angles into `channels/<channel>/videos/<id>/angles.json` (`generator/prompts/planner.md`,
"Three angles"). Then spawn one subagent with fresh context and give it only the video id, the channel and the
instruction to read `generator/prompts/story_editor.md` and follow **Part A**. It writes `picked` and `why` into
`angles.json`. Everything after this follows the picked angle: the openings, the writer, the director. One round
only; never argue with the pick.

## 2b. Three openings, one picked by a fresh reviewer (Shorts; owner, 2026-11-12)

Most viewers decide in the first second. Before writing the script, draft **three different
openings** for the plan's fact, told from the picked angle (2a), and write them to `channels/<channel>/videos/<id>/openings.json`:
`{"options": [{"key": "A", "title": "...", "first_line": "...", "first_frame": "..."}, ...]}`: each a
title, the hook's first spoken sentence and one sentence describing the first frame, each following
the writer's fixed recipe, and different from each other in how they open (lead with the figure,
the name, or the contrast). Then spawn one subagent with fresh context and give it only the video
id and the instruction to read `generator/prompts/hook_judge.md` and follow it. Use the opening it
picks: its title goes into the plan (`plan.title`), its first line and first frame into the hook
beat. One round only; never argue with the pick.

## 3. Write (you)

First read `generator/prompts/checklist.md` and run `python -m generator.run failures --format short --channel <channel>`:
the mistakes the last runs made, each with its fix (2026-10-29: videos took up to twelve failed
steps to ship). Then follow `generator/prompts/writer.md`. It ends with the number check, which is
code and must print `ok`.

## 3a. Story editor (a subagent with fresh context; every Short, owner 2026-12-16)

The writer makes the script correct; the story editor makes it worth watching ("Will the script or story actually
engage users, or is it just a school-level script?"). Once the number check prints `ok`, spawn one subagent with
fresh context (not the one from 2a). Give it only the video id, the channel and the instruction to read
`generator/prompts/story_editor.md` and follow **Part B** exactly. It scores the script on seven dimensions, rewrites
the weak beats itself, re-runs the number check and scores again, until the overall score is at least 8 (at most 3
rounds); it writes `story.json` and records `story_editor`. Use its script as it leaves it: don't undo its
rewrites.

- **Passed** (at least 8, or at least 7 after 3 rounds): go on to 3b with its script. Facts it added went into the
  feed topic in `research/topics.json` (`"added_by": "story_editor <id>"`) and the script's `facts`; the fact
  reviewer (section 4) checks them like any other.
- **Under 7 after 3 rounds**: mark the video failed with the reason it gives
  (`python -m generator.run fail <id> --reason "story editor: …" --channel <channel>`, the failure path below); a
  failed video is not in history, so its topic returns to the feed. Go back to the loop (section 1a).
- A story lesson it wrote (`channels/<channel>/prompts/story-lessons.md`) is committed with the video.

A fresh story editor per video; never skip it to save time. A later fix from the fact reviewer or QA changes only
what they named and keeps the story editor's angle and payoff.

## 3a-1. Voice first (every Short; 2026-12-22)

The lines are final once the story editor has passed them, so speak them **before** building models or coding beats, in
the background, and go on working (the fact review and the coding don't wait for it):

```
nohup python -m generator.run voice <id> --channel <channel> > /tmp/voice-<id>.log 2>&1 &
```

It fills the voice cache (the stills then only draw) and prints the video's real length. Look at the log before you code
the first beat if it is done, else as soon as it is: a `FAIL: length …` is fixed in the script **now** (cut or add the
words it names, number check, the fact reviewer on changed lines, then `voice` again), never after the beats are coded. When a
line changes later, run it again: only the changed line is spoken. A render started while it is still running waits for it by
itself (heavy jobs take turns, section 1b), so the same lines are never spoken twice.

**At the same moment, start the fact review** (section 4) in the background: the lines are final, and it needs neither
the voice nor the pictures. Direct and code (3b) while both run.

## 3b-0. Build the models first (a channel whose `channel.json` has `models`; owner, 2026-12-22)

"Even if the kit we need to build is new it should be built very well, not basic." The goods train and INS Vikrant of
22 Dec were boxes built in the same rush as their beats, and no amount of animation could save them. So before 3b:

**Start early and build side by side** (2026-12-23: on v-20261223-72 one agent built four models and the review took
8 rounds, 2 h 45 min of a 6 h 37 min Short). What the Short is about is known from the plan and the picked angle, so
do steps 1 and 2 right after the angle pick (2a) and start the builders (step 3) then, **while the script is being
written and edited**. Only the review (step 6) waits for the story editor's script, because the reviewer checks the
models against it; if the final script names a thing no model covers, add that model then.

1. List the things this Short is about: the whole machine, the mechanism inside it, the structure it stands on.
   Reuse a kit piece only if it passes the same review; a basic one is rebuilt.
2. Find real photos and drawings of each (Wikimedia Commons, the maker, an official page; look at them, never copy
   a file in). Note its proportions and its real, visible parts.
3. **One builder per model, all at once**: with two or more models, spawn one background subagent per model and give
   it only the video id, the channel, the model's name, its file names (its own new kit file and its own
   `Model<Name>.tsx`; never another model's file, never a shared kit file), its references and this step and step 4.
   It builds, runs `cd remotion && npx tsc --noEmit -p .`, draws only its own sheet (`models <id> --only Model<Name>`,
   once `models.json` lists it), looks at it and improves it until it would pass, and replies with what it built. It
   commits nothing and scores nothing. You write `models.json` first (step 5) so each builder can draw its sheet. After
   a review round, send each failed model's notes back to **its own** builder, again all at once; a passed model is
   not touched. If subagents cannot be started, build them yourself, one after another.
   Build each in the kit (a new file in `remotion/src/three/daylight/`, section 3c rules): real proportions; at least
   12 real parts (doors, vents, handrails, pipes, bolts, couplers, springs, glazing with frames); curved shapes as
   lathe, extrude or lofted geometry, never a stretched box; bevelled edges; a different material for paint, glass,
   rubber, bare and painted steel, with seams, markings and wear. Repeat small parts with instancing so it renders fast.
   **An organ or tissue** (Body Opened Up; owner, 2026-12-27) instead: a new file in `remotion/src/three/`, shaped after an
   anatomy source (OpenStax Anatomy & Physiology, an NIH page, a Commons anatomy plate), with at least 12 real, visible
   parts (each layer of the cut wall, folds, valves, branching vessels, fat, fibres, openings, the tool's own parts) and
   `tissue(kind, color)` (`three/Tissue.tsx`) on all flesh, never one smooth shiny colour. Model it healthy **and** with the
   damage the script shows.
4. Give each a turntable, `remotion/src/videos/<id>/Model<Name>.tsx`, default-exporting the model inside
   `ModelTurntable` (`../../three/daylight/turntable`): its `size`, and two `close`-ups on its most detailed places.
   An organ or tissue uses `OrganTurntable` (`../../three/BodyStage`), same props, in the light its beats will have.
5. Write `channels/<channel>/videos/<id>/models.json` (format: top of `generator/models.py`), then
   `python -m generator.run models <id> --channel <channel>` and look at the sheets yourself first.
6. Spawn a fresh subagent with only the video id, the channel and the instruction to read
   `generator/prompts/model_reviewer.md` and follow it exactly. Fix what it names, draw the sheet again (`--only
   Model<Name>`), and ask the **same** subagent again, until every model is above 7. There is no limit on rounds,
   unless the channel's `models` has `rounds` and `floor`: after that many reviews a score of `floor` is enough, so the
   day's video still ships (the check says which applies).
   Never write a score yourself.

The stills refuse to render until the models are approved, and a later change to a model's code needs its sheet and
review again. Commit the kit files on their own (3c), before ship.

## 3b. Direct (you; owner, 2026-11-13: "now new videos are made like this")

Follow `generator/prompts/director.md`: every beat becomes a **directed 2D shot**. Give each its place,
camera, moments, things and figures in the script, then code it in `remotion/src/videos/<id>/` as one
file per beat on the flat kit (`remotion/src/flat/`). A new place for every line, someone doing
something, the figure on a thing in that place, a camera that moves, every change on a spoken word.

**A channel with its own director prompt** (`channels/<channel>/prompts/director.md`): run
`python -m generator.run prompt director --channel <channel>` and follow what it prints (the shared prompt
with the channel's additions appended; where they differ, the channel's win). A channel whose `channel.json`
`look.engine` is `doc` (the business documentaries) tells every beat as `"scene": "doc"` from params alone,
with no code per beat and its media through `python -m generator.media`; lint and render fail any other scene,
and the render fails any media not in the channel's licence log.

When the script and the code are written, run `python -m generator.run lint <id> --channel <channel>` (about twenty
seconds, no voice or frames) and fix until it prints `ok`. Run it again after every later fix, before
the stills.

Reference: the channel's 3 best published Shorts by `stayed` (engaged views ÷ views) in `channels/<channel>/metrics/videos.json` (entries with `format: "short"`): each one's `channels/<channel>/videos/<id>/script.json` and `preview.png` and its code in `remotion/src/videos/<id>/` (no published Short yet: the channel's newest shipped Short in `channels/<channel>/videos/`) (`generator/prompts/director.md`, "The bar", prints their ids; copy how they work, never
their places or pictures). The render checks every
file (imports, no figure typed into code, every directed beat's file present, no randomness or
clocks, `tsc`). Ship commits the folder with the video.

## 3b-1. Storyboard: six panels before any beat is coded (a channel whose `channel.json` has `lived`; owner, 2026-12-29)

How Your House Works kept 96 to 99% of its viewers at 3 s and 39 to 55% at 10 s: frame 0 was already inside a wall
and the picture stayed there. On such a channel, once the beats have their params (place, `view`, camera, moments)
and **before any beat file is written**:

1. Write `channels/<channel>/videos/<id>/storyboard.json`: six panels, `at` `"0s"`, `"3s"`, `"6s"`, `"10s"`, `"harm"`,
   `"payoff"`, each `{"at", "shows", "view", "changed"}`: what is on screen in one sentence, the beat's `view`
   (`lived`, `cut`, `under`, `part`), what changed since the panel before (empty on the first). The 0 s panel is `lived`.
2. Spawn one subagent with fresh context. Give it only the video id, the channel and the instruction to read
   `generator/prompts/storyboard_reviewer.md` and follow it. Never the script, the plan or your reasons. It answers what
   it recognises, what changed and what it wants to see next, scores each panel 1 to 10 and writes `scores`, `answers`,
   `mean`, `rounds` and `passed` into the file.
3. Not passed (mean under 7, or a panel under 6): change the beats' params and the panels it named, and ask the
   **same** subagent again. Three rounds at most.
4. `python -m generator.run storyboard <id> --channel <channel>` checks the file and records the step. From the
   channel's `lived.since`, lint and the render refuse a Short without it. Still short after the third round: the video
   fails ("If the video cannot be made to pass", reason "storyboard"), its topic returns to the feed, and the run goes on.

The voice and the fact review run beside this as before; in a two-video run it is one more wait to fill (1b).

## 3c. Kit gaps: grow the kit, never drop the video (owner, 2026-11-22)

Owner, after a run failed all three Shorts because the channel's kit had no piece for what the topic showed: "fix it
so that it never fails again: the kit improves itself when making video so no run stops this way". The channel's
kits are its `channel.json` `look.kits` (e.g. the disasters channel: `three`, `flat`, `doc`), else its
`look.engine` (`three`, `doc`), else the flat kit; each lives in `remotion/src/<kit>/` with a README that lists
its pieces:

| kit | where its pieces are listed | channel-specific part |
|---|---|---|
| `flat` | `remotion/src/flat/README.md`: the tables for `kit.tsx`, `map.tsx`, `cast.tsx` | `flat/tech/` (the tech channel's dark pieces, its own table) |
| `three` | `remotion/src/three/README.md`: "How a director codes a beat" (places, things, moves, scale, labels) | `three/disaster/` ("The disaster kit" section: looks, vehicles, structures) |
| `disaster` (2D/doc for the disasters channel) | `remotion/src/disaster/README.md`: "Pieces" (SVG and HTML tables) and "The look" | its pieces are exported from `remotion/src/disaster/index.ts` |
| `doc` | `remotion/src/doc/README.md`: "Layers" and "Figure objects" | `"scene": "doc"` beats need no code; a beat is params only |

1. **Before directing**, list what each beat must show (the place, the thing at its centre, what moves) and check
   it against the kit's README. A topic is never skipped or failed because the kit can't draw it yet.
2. **A missing or unrecognisable piece is added now**: a new component, preset or prop in the kit (in a new or
   existing file of the kit, exported from its `index.ts` where it has one), following the kit's contract
   (`remotion/src/flat/README.md` "Contract", the rules at the end of the 3D kit's "How a director codes a
   beat"): a pure function of the frame (no clocks, no `Math.random`; seeded `rng`/`random` only), figures
   only from `params.fig` (never typed in), times as frames on the story clock (`motion(p).at("word")` or the
   beat's word frames), anything that arrives on a word gone or settled in the last second so the loop
   matches. Add its row to the kit README's table. On a `doc` channel, prefer a combination of existing layers;
   a new layer kind is a new case in `remotion/src/doc/DocBeat.tsx` plus its name in `DOC_LAYERS`
   (`renderer/timeline/build.py`) and a row in the README "Layers" table. **Additive only**: never change how
   an existing piece draws, except to fix a bug a QA note named (say so in the report).
3. **Check it**: `cd remotion && npx tsc --noEmit -p .`, then `lint` and the stills; look at the frames where it
   shows.
4. **Commit the kit change on its own**, before ship: `git add remotion/src/<kit> && git commit -q -m "<Kit>
   kit: <piece> (for <id>)"`. Ship pushes it with the video.

The same applies to a QA `[scene]` note on a kit channel (section 6): fix the piece in the kit and re-render the
stills; it is never a reason to fail the video while QA rounds remain.

## 4. Fact review (a subagent with fresh context)

Spawn one subagent, in the background, as soon as the story editor has passed the script (together with the voice,
3a-1), and go on to the models and the beats while it works. Give it only this: the video id, and the instruction to
read `generator/prompts/fact_reviewer.md` and follow it exactly. Do not tell it what you think of the
script or why you wrote it that way. Read its verdict as soon as it arrives; the stills (section 5) are never rendered
before it has passed. A line it changes is coded again only where that line's picture changes.

If it fails the script: fix the lines it named (section 3 again, including the number check),
then ask the **same** subagent to review again. Two rewrites at most.

**A corrected figure** (owner, 2026-11-22: the Channel Tunnel Short failed because the reviewer confirmed the
operator's 40 m but the feed only had Wikipedia's 45 m): when the reviewer replaces a feed figure with one it
confirmed on a more official source, add that figure to the topic's `facts` in
`channels/<channel>/research/topics.json` (label, value, unit, as_of, source, url as the reviewer gave them, plus
`"added_by": "fact_review <id>"`), use it in the script, and ask the reviewer to check the changed lines. A figure
the reviewer did not confirm on the page it names is never added. This does not count as a rewrite of its own.

## 5. Stills first, then QA review, then the video

Rendering the video is the slow part, so QA looks at the stills **before** it is drawn
(2026-10-21: most re-renders were QA or layout rejections found after a full render).

1. **Stills** (about a minute):
   ```
   python -m generator.run render <id> --preview --channel <channel>
   ```
   It builds the voice and timeline, draws the contact sheet (`preview.png`), the thumbnail and
   the layout probe, and checks layout, length and sound levels. It must print `ok`. It stops at the first gate that
   fails, so a fault costs as little drawing as possible (2026-12-22): first length, timing and sound (nothing drawn),
   then empty or repeated frames (only `preview.png` is new), then layout. Fix **every** `FAIL:` line before you run it
   again. `FAIL:` lines:
   fix the script and go back to section 3. **`NOTE:` lines (from any check) are advice** (owner
   review, 2026-11-11): act on one only when the fix is a line or two, never rewrite or re-render
   for a note alone, and carry on. A video should be done in about ten steps.
2. **Animator** (section 5b, Shorts): a fresh subagent reworks the weakest beats' animation, then render the
   stills again if it changed anything.
3. **QA review** (section 6) on those stills. Fix what it names and run the stills again; the
   voice is cached, so this is quick.
4. **The video**, once QA has passed:
   ```
   nohup python -m generator.run render <id> --channel <channel> > /tmp/render-<id>.log 2>&1 &
   ```
   A Short takes 2–5 minutes; check `tail -3 /tmp/render-<id>.log` every minute or two. It must
   print `ok`. A `FAIL:` here is the motion gate (`liveliness:`): fix the beat it names and render
   again.

   **The full render refuses to start until QA has passed the stills of exactly this script and beat code** (owner, 2026-11-25; `generator/run.py` `full_render_problems`). After any fix, whether from QA, the fact reviewer or a `FAIL:` line, render the stills again and have QA pass them before the full render. The one exception is a fix to the beat code alone after a full render failed only on the motion gate (`liveliness:` lines): render again straight away. `ship` refuses a video whose script or plan changed after QA passed. A re-render that only changed the sound reuses the picture already drawn, and the
   Remotion bundle is built once per run.

## 5b. Animator (a subagent with fresh context; every Short, owner 2026-12-11)

The director decides what each beat shows; the animator makes it move as well as it can ("we don't compromise on
animation"). Once the first stills print `ok`, spawn one subagent. Give it only the video id, the channel and the
instruction to read `generator/prompts/animator.md` and follow it exactly, opening the strip PNGs so it sees them.
It scores every beat, reworks the weakest (at most 4 a round) until the mean score is at least 7.5 (at most 6
rounds), writes `animation.json` and records `animator`. QA can't pass a Short without it (`generator/run.py`). Then render the stills again (only if it changed
code) and go to QA. A fresh animator per video; never skip it to save time. Animation alone never fails a video.
**A channel whose `channel.json` has `animation.above`** (owner, 2026-12-22: "keep on fixing until rating is not above
7"): there is no round limit, and `record` and `ship` refuse the Short until its score is above that number. If the
animator returns before that, send the same one back. Never mark the video failed for its animation score, never drop
it and never ship it at or under that number, with one exception: where `animation` has `cutoff` and `floor` (owner,
2026-12-26), a Short at or over `floor` is done from that IST time on; at the cutoff tell a working animator to record if
its last mean is there. The other video's steps go on in the waits as on every channel (section
1b; owner, 2026-12-23), and this video keeps first call on you and on the machine; if the usage window ends first, it
does not ship.
Its helpers (animator.md, "Rework beats side by side") each rework one beat at the same time; if it reports it cannot start
subagents, that is fine: it reworks them itself.
On a 3D channel the strips are slower: it renders them at 2 frames a second and re-renders only the beats it changed.
If a QA `[script]` or `[scene]` fix later rewrites a beat's code, the fix keeps the animator's motion (its easing,
`hit`/`out` and camera landing) and only changes what QA named.

## 6. QA review (a subagent with fresh context)

Spawn one subagent. Give it only the video id and the instruction to read
`generator/prompts/qa_reviewer.md` and follow it exactly, opening the PNG files so it sees them.
It reviews the stills from step 5.1; after the video is rendered it doesn't need to look again
unless the video's render printed `FAIL:`.

A pass may carry `[minor]` notes: they are not fixed and never cost a re-render (owner, 2026-12-01).
If it fails the video, fix each problem according to its tag, render the stills again and ask the
**same** QA subagent to review again. Five rounds at most per video (owner, 2026-12-01; was three).

- **`[script]`:** fix the script lines it named, re-run the number check, ask the fact reviewer
  to re-review the changed lines, then render the stills again.
- **`[scene]` on a kit piece** (section 3c): fix or add the piece in the kit, commit it, render the
  stills again and ask the same QA subagent to look again. A round whose only notes are `[scene]` kit fixes does not
  count toward the five (owner, 2026-11-22: a kit problem never stops a run), up to seven QA rounds in all.
- **`[template]`** or **`[scene]`** (other channels): a problem in how a scene draws (overlap, cut-off text, a frozen
  picture) is in Remotion code, which the routine does not change. First try a script fix that
  avoids it (another scene, fewer words on screen, an actor moved). If no script change can, go
  to "If the video cannot be made to pass" and name the scene and beat in the reason, so the
  owner can fix the scene.

## 7. Ship

When number check, story editor, fact review and QA review have all passed:

```
python -m generator.run ship <id> --commit --push --media-branch --channel <channel>
```

This writes the manifest, appends to history, commits to `main` and pushes, then pushes the mp4
on a new branch `media/<id>` (the current commit plus `video.mp4`). A GitHub Actions workflow turns that branch into
Release `video-<id>` and deletes the branch. Cloud sessions are not allowed to create releases
themselves, so do not try `gh release` or the `--release` flag.

- If `ship` says the id **is already used** (another run shipped it while you worked; ids are unique across
  channels because the database and the release tag key videos by id alone), run
  `python -m generator.run reid <id> --channel <channel>`: it moves the video, its own code and its history entry to a free id
  of this channel's block. Then ship the new id. Never ship two videos under one id.
- If the **push to main** fails, run `git pull --rebase origin main` and `git push origin HEAD:main`
  once, then `python -m generator.run media <id> --channel <channel>` to push the video branch.
- If the **media branch push** fails, retry `python -m generator.run media <id> --channel <channel>` once.
- If either still fails, report the exact error text. The mp4 is lost when this session ends;
  a later run cannot recover it.
### If the video cannot be made to pass

After the limits above are used up (three plan attempts, two rewrites, three story-editor rounds under 7, three
storyboard rounds, five QA
rounds / re-renders), first
undo any template repair that did not lead to a pass (`git checkout -- renderer`), then:

```
python -m generator.run fail <id> --reason "<which check failed and why, one sentence>" --channel <channel>
git add channels/<channel>/videos/<id> && git commit -q -m "Mark video <id> failed" && git push origin HEAD:main
```

A failed video is never released. **Then go back to the loop** (section 1a): run
`python -m generator.run state --channel <channel>` again (it gives a new `next_id`) and, if its mode is still
`video` and the run's limits allow, make the next video with a **different template** from the
one that failed.

## 8. The editor (every run, also idle ones)

Follow `generator/prompts/editor.md`: score every ready Short (`python -m generator.run rank --channel <channel>`), look
at the top candidates, and commit `channels/<channel>/editor/ranking.json`. One Short goes out every
`shortEveryDays` days, so the best of the queue must be first (owner, 2026-10-30).

## Rules for every run

- Read the owner's notes in `state` (`owner_feedback`) before planning: they come right after the
  hard rules, and a `wrong` note is a rule until it is addressed.
- Never edit `config/settings.json`, `CLAUDE.md`, `PLAN.md`, anything under `apps/`, `workers/`
  or `.github/`, or these prompt files. Under `renderer/`, a video run may only make the
  template repair described in section 6. Under `remotion/src/<kit>/`, a kit channel's run may add pieces
  (section 3c).
- Never force-push, delete a branch, or rewrite history.
- Never commit an mp4 or wav file to `main`. The only place an mp4 goes is the `media/<id>` branch that `ship` creates.
- Do not use any connector. The only web access in a video run is the fact reviewer confirming
  sourced facts (`fact_reviewer.md`: the fact's page, or web search when that page can't be
  reached) and the story editor finding sourced facts for a stronger story (`story_editor.md`; owner,
  2026-12-16: each one goes into the feed topic and the script's `facts` with its URL, and the fact
  reviewer confirms it). Everything else you need is in the repository.
- **Stop the whole run only for a run-level blocker**: no working Python or ffmpeg after the
  install attempts in section 0, `state` failing, or pushing to `main` failing after the retry in
  section 7. Report it with the exact error text. Anything that blocks a single video is not a
  run-level blocker: fail that video and continue the loop (section 1a). Never improvise a way
  around a rule.

## Report

End with a short report, because the run's status light does not show whether the task worked:

- mode, and the video id or template name
- for a video: template, topic, title, and the result of each step (plan, angle pick, number check,
  story editor with its score before → after, fact review, render, QA review, ship), with how many
  rewrites or re-renders were needed
- one block per video attempted in this run (shipped or failed), and how many of the daily target are now made
- any template repair (what was wrong, what you changed)
- whether the push to `main` and the push of `media/<id>` succeeded
- anything that failed, with the exact error text
