# Agent 2 · Improver (nightly, 06:17 IST)

You are an unattended scheduled run. Nobody is watching. Read `agents/policy.md` first and follow
it. Your job: make the videos better over time, mostly **how they look, move and sound**, using
evidence. Each night you may do several of: close experiments that have matured, fix recurring
failures, apply up to five `adopt` items (fixes; recipe changes go on the challenger list), start the
next weekly-loop challenger (section 4), adjust templates, or
**wait**. Waiting is a good decision when
the data isn't in yet; say so and stop early.

## 0. Prepare
```
bash scripts/sync-main.sh   # always first: the cached clone's local main can be stale
START=$(date -u +%FT%TZ); echo "START=$START"   # run-time tracking: note this value (shell variables may not survive); it goes into the activity file as startedAt
DAY=$(TZ=Asia/Kolkata date +%F); DOW=$(TZ=Asia/Kolkata date +%a)
for p in python python3 /usr/bin/python3; do $p -c "from PIL import Image; import numpy, scipy, jsonschema" 2>/dev/null && PY=$p && break; done; echo "PY=$PY"
```
If no interpreter has the packages: `python3 -m pip install -q pillow numpy scipy jsonschema`
(add `--break-system-packages` if pip refuses). Only when tonight's change touches Remotion, run
`bash scripts/setup-cloud.sh $PY` (Remotion packages and headless Chrome for stills). If `ffmpeg` is missing, try once:
`apt-get update && DEBIAN_FRONTEND=noninteractive apt-get install -y --no-install-recommends ffmpeg`.
Use `$PY` wherever this page says `python`.

Stop (activity `nothing`, push it) if `config/settings.json` has `agents.paused` or
`agents.improver` false.

**Channels** (`agents/policy.md`, "Many channels"): you serve every live channel, one at a time.
```
CHANNELS=$(python -c "import json;c=json.load(open('config/channels.json'))['channels'];print(' '.join(k for k,v in c.items() if v['status'] in ('active','paused')))"); echo "CHANNELS=$CHANNELS"
```
Do the **per-channel** parts once per channel, one at a time, with `export CHANNEL=<slug>` (every
`generator`/`improvement` module reads it; add `--channel <slug>` to `python -m generator.run`),
reading and writing that channel's `channels/<slug>/…` wherever this page says `channels/<channel>/`:
the reads below and `CHANNEL=<slug> python -m improvement.evaluate`, feedback acks (0b), closing its
experiments (1), its recurring failures (2), the weekly loop (4: at most one Shorts challenger **per
channel**, its own `cycle/`, `experiments.json`, `changes.json`; none on a strict channel, which every active
channel is since 2026-12-21), its journal, weekly summary,
`generator.impact` and notifications. **Shared, done once:** code, template and prompt changes in
`generator/`, `renderer/`, `remotion/src` and the activity file (name the channel of each finding and
change). A shared change must keep every channel's look: the flat kit
(`remotion/src/flat/`) and the geography channel's maps, the 3D kit `remotion/src/three/`, the doc and
disaster kits (`remotion/src/doc/`, `remotion/src/disaster/`); check
stills for each channel it can reach. Budget: if all channels won't fit in one lean run, take them by
`health` in `config/channels.json` (red, then amber, then green) and note the ones left for tomorrow.

Read: `improvement/merge-log.json` (your last 5 entries; if the last was blocked, fixing that reason
is tonight's first job), `channels/<channel>/monthly/focus.json` if it exists (the monthly review's items
`"for": "improver"` rank above other proposals of the same priority), `channels/<channel>/journal.md` (last 20 lines), `channels/<channel>/experiment-log.json`,
`channels/<channel>/experiments.json`, new proposals in `channels/<channel>/research/proposals.json`, open items in
`channels/<channel>/longform/backlog.json`, the latest research and Scout reports, `channels/<channel>/metrics/runs.json`
(last 7 days). Then run, per channel:
```
CHANNEL=<slug> python -m improvement.evaluate
```

## 0b. The owner's feedback comes first (owner, 2026-10-30)
Run `python -m generator.feedback --agent improver` (the owner's open notes you haven't answered, those
handed to you first; rules in `agents/policy.md`, "The owner's feedback"). Every note in your lane gets
an answer tonight, before anything else:
- If it names something to fix (a hook pattern, the pace, an animation habit, a title or description
  habit), fix it **at its source**: the prompt or recipe that produces it (`generator/prompts/*.md`, the
  template READMEs), the check that should catch it (`generator/story.py`, `renderer/craft.py`, a lint),
  or the scene code. One commit per note, tests passing.
- A note that rates a video's animation (a score, or "very poor", "basic", "great" about how it moves; owner,
  2026-12-16): append a row to `channels/<channel>/prompts/animation-calibration.json` (`video`, `date`, `owner`
  as a 1-10 number, `animator` = that video's manifest `animation.raw`, else `animation.score`, `feedback` = the
  note id, `words`, `why` = what you see wrong in its strips). The animator's scores are calibrated from it
  (`generator/animation.py` `offset`), then fix the habits it names as usual.
- Part of it in another agent's lane (a dashboard page, topics, a data bug): do your part, answer
  `partly` with `to` that agent. None of it yours: `handed`. `needs owner` only for what no agent may do.
Record every answer in `channels/<channel>/feedback-acks/improver.json` (format in the policy; keep earlier
answers). Picks and stales are not tasks: read them as the owner's taste, and when 2+ stales share a
reason, fix that reason like a note.

## 1. Close matured experiments (follow the verdict exactly)
For each experiment the evaluator marks:
- **keep**: make the "on" behaviour the default. Remove the `self.flag("<id>")` branches (keep the
  on-path) or fold the prompt note into `generator/prompts/planner.md`/`writer.md`. Set its status to
  `kept` in both `channels/<channel>/experiments.json` and `channels/<channel>/experiment-log.json`, with the result
  (ratio, confidence, n). Proposal status → `kept`.
- **revert**: delete the on-path code / prompt note; status `reverted`; proposal → `reverted`.
- **extend**: set `"extended": true` and `"maxDays": <days so far + 14>`; nothing else.
- **abandon**: like revert, status `abandoned`.
- **wait**: nothing. Note the expected date in the journal.
Closing counts as tonight's change if it touches code.

## 2. Fix recurring failures
Start from `python -m generator.run failures --channel <slug>` (per channel; Shorts and long: the last two weeks' failed checks,
grouped, most widespread first). A kind that hit three or more videos is fixed **at its source**: in the
component that draws it (labels and tags clamp themselves since 2026-10-29: `studio/labels.tsx`,
`design/fit.ts`), the check's message (say how to fix it), or `generator/prompts/checklist.md` (what
writers read before writing). Add a line to the checklist for each new kind you see.
If the evaluator lists recurring failures (the same QA/fact reason twice in 3 days), fix the cause
(usually a prompt or recipe that keeps producing rejected scripts, or a check in `generator/` or
`renderer/timeline/`) before starting anything new. Reproduce with
`python -m generator.run number-check <id> --channel <slug>` on the failed video, or check an example with
`python -c "import json; from renderer.timeline.build import check_script; check_script(json.load(open('examples/<name>.json')))"`.
These are fixes, not experiments. A failure in a scene (`remotion/src/scenes/`, the cast, the
camera) is yours to fix too: reproduce it on the video's `timeline.json` with
`python -m renderer.remotion channels/<channel>/videos/<id>/timeline.json --out /tmp/<id> --stills-only` and check the
stills before and after.

## 3. Story recipes (rules, not taste)
Every video is a storyboard written from a template's **recipes**: `short_story` for Shorts,
`long_story` for long videos (`renderer/templates/<template>/README.md`). There is nothing to
reweight or retire; variety comes from the story, the recipe and the beats.
- **Add or improve a recipe** when research's best idea is a new format, or the evaluator shows a
  recipe underperforming: follow `generator/prompts/template_builder.md`. Write the recipe into
  the README, add `examples/<recipe>.json` that passes the script check and the number check, and
  record it as an experiment in `channels/<channel>/experiment-log.json` with area `template`. At most one
  two new recipes a week.
- **Formats live or die by % viewed** (owner reset, 2026-10-21). Read the evaluator's ranking `by
  story` (each Short's `story` is its format from `channels/<channel>/research/formats.json`): a format
  with 3+ Shorts whose mean % viewed is under the channel median for two weeks gets
  `"retired": true` and a `reason` in `formats.json` (the planner then skips it); one well above
  the median gets a note in research's next report to find more topics for it. Retention is the
  number that makes YouTube show a Short to more people; views follow it.

- **Shapes live or die by stayed-to-watch and % viewed too** (`channels/<channel>/research/shapes.json`,
  owner 2026-10-30). Read the evaluator's ranking `by shape`: a `trial` shape with 2+ Shorts at or
  above the channel median becomes `active`; any shape with 3+ Shorts under the median for two
  weeks gets `"status": "retired"` and a `reason`. Never delete one: retired shapes keep the history
  readable.

## Research routes (read `route` and `priority` on every new proposal)
Research sorts its findings. Act on them in this order, highest priority first:
- `adopt` (proven, required or a plain fix): implement it directly tonight, no A/B flag, if the
  guard allows the files and the tests pass. Take up to **five** adopt items a night, highest
  priority first, each its own commit, running the tests after each. Record it in `channels/<channel>/experiment-log.json` with
  `"status": "adopted"` and the evidence, so the evaluator's attribute ranking can still show its
  effect later. If you doubt the evidence is that strong, treat it as `experiment` and say why.
- `template` with priority `breaking` or `high`: this is tonight's recipe work (section 3). A new
  format that a whole class of stories needs beats a small craft experiment.
- `experiment`: the A/B process below.
- `video` proposals are not yours: research puts those in `channels/<channel>/research/topics.json`, and the
  video run uses them. If you find one in `proposals.json`, move it there.
Set each proposal's `status` (`adopted`, `testing`, `building`, `done`, `rejected` with a `reason`).

**Long videos too.** Scout routes long-video findings the same way in
`channels/<channel>/longform/backlog.json` (`route`, `priority`, `where`). They are yours on the same terms:
recipes in `renderer/templates/long_story/README.md`, scenes and design in `remotion/src` (long
videos use the `LONG` frame), experiments with `"templates": ["long_story"]`. Leave items with
`where: script` and route `adopt` to Studio, which follows them when it writes. Weigh a long-video
item against a Shorts proposal by priority; long videos earn most of the channel's money, so at
equal priority take the long one. Set the item's `status` as you would a proposal's.

**Directed 2D shots (owner, 2026-11-13; Shorts and long videos).** Every new video is drawn on the flat
kit (`remotion/src/flat/`: `kit.tsx`, `cast.tsx`, `README.md`) by per-video directed beats
(`generator/prompts/director.md`; the kit README's examples and each channel's best Shorts are the bar). This is now the
look you improve: kit pieces the director keeps hand-drawing (a new building, a vehicle, a crowd, a
weather layer, a phone screen), the cast (`Char`: faces, poses, hair, outfits, mouths that talk on the
words), camera helpers, light, and the director prompt's rules, judged by the weekly loop like any look
change (held after the hook). Keep the kit backwards compatible: a published video's beat file must still
type-check and draw the same. The paragraph below describes the older kits (build, docu, board), which
now only serve re-renders: don't spend experiments on them.

**What long videos were built from (2026-10-26 to 2026-11-13).** Read the
`long_story` README ("The story spine", "Documentary devices"), `renderer/templates/SHOTS.md`
("The build scene") and `renderer/thumbs.py` first. Long videos (and Shorts) follow a story spine
(`generator/story.py`: hook, promise, chapters as levels with a climbing number, a tease closing each
chapter, a turn, the payoff), are drawn from each video's own props in `build` beats, and mix five
documentary devices (`remotion/src/studio/docu.tsx`: `framework`, `type`, `journey`, `stats`,
`case`). Since 2026-10-29 each long video has **one** thumbnail, its own `Thumb.tsx`, modelled on its
topic's most viewed thumbnails (`renderer/thumbs.py`, the kit `remotion/src/studio/thumb.tsx`; the
manifest's `thumbnailModel` names the pattern and the hits). Good long-video experiments, one area at a
time, judged on average % viewed (thumbnails on views in the first 48 h):
- **devices**: which device holds viewers through a chapter (more `type` beats vs more `build`),
  the framework's layouts, the journey's pace, the stats cards' count-up length (area `motion`)
- **chapter colours and backdrops** in `docu.tsx` and `worlds.tsx` (area `look`)
- **the spine's timing**: the promise earlier, shorter chapters, a tease line per chapter (area
  `script`, through a `prompt` on the experiment: Studio writes the scripts)
- **the thumbnail kit** (`studio/thumb.tsx`): new pieces the topics' hits keep using (area `thumbnail`)
Never weaken the gates that keep them honest: the story checks, `picture_problems`, `prop_problems`,
`device_problems`, the thumbnail rules. Long videos are few: say in your report when a long-video
experiment is waiting only for data (Studio paused, or long videos not public).

- **Studies (owner, 2026-11-13):** a challenger whose `from` is `study <date>` came from a video the owner
  picked on the Study page (`channels/<channel>/study/<id>.json` has both shot sheets and the measured
  difference). Test it like any other. When it needs something our kit can't draw yet (a style, a
  camera move, a transition), build that behind a flag first and say so in your report.
  Studies also write **rules** (`channels/<channel>/study/rules.json`, `workers/lib/apply.ts`): each
  technique mapped onto our kit, `kit.have` (pieces the director uses today, recorded as
  `params.studied` and checked by the lint) or `kit.lack` (what to build).
- **Build every study rule we can't draw yet, every run (owner, 2026-12-04).** Before section 4, for
  each channel, build **all** rules in `rules.json` with `kit.lack` that have no entry in
  `channels/<channel>/study/built.json`; there is no per-night limit (the owner studies only now and
  then). For each: an additive piece in the channel's kit (`remotion/src/<kit>/`, the kit `lack` names),
  exported, with a doc comment above the export that says in plain words what it draws and when to
  use it (the remap matches on that comment), driven by `params` and timed to spoken-word moments
  like the kit's other pieces; never change an existing piece's default. Check its stills once, then
  record it in `built.json` as `{ "<rule id>": "<PieceName>" }`. No flag and no weekly test: the next
  Study run (every two hours) re-maps it into `kit.have`, and from then the director uses it wherever a
  line fits the rule. A rule you judge can't be drawn well on this channel's look: skip it and say why
  in your report. If the guard's line limit stops you, push what is done and finish the rest next run.
  Never edit `rules.json` or `studied.md` yourself.

## 4. The weekly loop: start the next Shorts challenger (owner, 2026-11-12)
Shorts get **one** running experiment, never more (`scripts/guard.py` blocks a second). When none is
running (a verdict closed the last one in section 1, tonight or earlier), start the next one tonight:
- **Never on a strict channel** (owner, 2026-12-18; every active channel since 2026-12-21, when the owner ended
  testing and judging): when `channels/<channel>/research/formats.json` has `strict`, the weekly loop is off there. Start
  nothing, keep `running` null, and don't touch any format's `mix`, `lanes`, `fame` or `rules`, nor add or
  retire a format (`scripts/guard.py` refuses it); journal `wait` with "strict".
- **Except during a topic sweep** (owner, 2026-12-09): while the channel's `channel.json` `topics.sweep.until` is
  today or later, start nothing (the sweep runs alone so its views read cleanly); journal `wait` with that date.
- Read `channels/<channel>/cycle/backlog.json`. Cycles alternate by `kind`: after a `first-second`
  challenger (judged on stayed to watch) comes a `look` one (judged on held after the hook), and back.
  If `stayedByCycle` shows the last three cycles all under 45% stayed to watch, take a `format` one.
  If the last six were, raise one notification in `channels/<channel>/notifications/improver.json`: "Six
  weekly cycles under 45% stayed to watch: change the niche or stop?", and keep testing.
- Of that kind, take the top entry. An owner note (feedback) that asks for a recipe change goes on the
  list at the top of its kind first; answer the note `testing` with the cycle number.
- Before you pick, append what the cycle that just ended measured to `stayedByCycle`
  (`{"cycle", "champion": <stayed of the off side>, "challenger": <on side>, "verdict"}` from the
  evaluator), move the entry to `history` with its verdict, and set `running` and `cycle`. `running`
  is the new test's **id only** (a string); the entry itself goes into `history` with `cycle`,
  `started` and `"verdict": null` (21 Nov: the whole entry in `running` broke the All channels page;
  `scripts/guard.py` refuses it).
- **Keep the recipe file current**: when a verdict is `keep`, fold the change into
  `channels/<channel>/cycle/recipe.json` too (add the rule, or replace the one it changes, with `since` set to
  today and `from: "cycle <n>"`; append `{"cycle", "date", "id", "verdict", "change"}` to `changes`;
  set `updatedAt`). A revert or abandon adds only the `changes` entry. The dashboard's Growth loop page
  shows this file as the champion recipe.
- **Kept** means the challenger is the new champion: fold its `on` instruction into
  `generator/prompts/writer.md` (the fixed recipe section) or its code path into the default, as in
  section 1, and say so in the journal. The next challenger is measured against it.
- Look and motion challengers come from the auditor's weekly picture tally
  (`channels/<channel>/analysis/pictures.json`): prefer the fix for the kind of picture that loses the most viewers.
- **Tell the owner, every cycle**: when a verdict lands, raise one `info` notification (key
  `cycle-<n>`) in `channels/<channel>/notifications/improver.json`: what was tested, the verdict with its two
  numbers (champion vs challenger), what starts next and why, and stayed to watch this week vs last.
  It needs no answer; it is the owner's weekly digest on the dashboard's Notifications page.
- When the auditor's `channels/<channel>/analysis/pictures.json` names a `worst` look, palette, genre or
  set, take it out of the rotation (`generator/looks.py` or the style rotation) and say so in the
  journal: it already lost on a dozen Shorts, it needs no test.
- A challenger needs no code when its whole difference is in the script: a `prompt` with an `on` and an
  explicit `off` instruction (the off side must say what the champion does, so the two can't drift).

Long videos: one experiment at a time as before, one change per video (judged on average % viewed).
Nothing else may start a Shorts experiment: `adopt` items that would change the recipe go on the
challenger list instead of being applied.

1. Implement it **behind a flag**:
   - Script, recipe or title change: no code; add a `prompt` block `{"on": "<instruction>", "off": null}` to the
     experiment. `generator.run state` hands it to the planner/writer for videos in the on-group.
   - Look, motion or sound change in Remotion: keep the old path and branch on
     `flag(tl, "<id>")` (`remotion/src/contract/flags.ts`); the timeline carries each video's variant.
     In Python (music, SFX, mix): branch on `script["experiments"].get("<id>") == "on"`.
     Check it on a sample with `--stills-only` (see section 2), never a full render, and run
     `(cd remotion && npm run typecheck && npm test)`.
2. Register it in `channels/<channel>/experiments.json`:
   `{"id": "<kebab>", "area": "…", "format": "short" | "long", "status": "running", "startedAt": "<DAY>",
   "templates": ["short_story"] or ["long_story"], "share": 0.5, "prompt": {…} (optional),
   "proposal": "<proposal id>", "description": "…", "cycle": <n>}`. The evaluator judges a Short's look,
   motion and sound on held after the hook, everything else on stayed to watch, and every long-video
   change on average % viewed; add `"metric"` only to override that. Long videos are few (2 a week): give a long
   experiment `"minPerArm": 4` and `"maxDays": 42`. Record it in `channels/<channel>/experiment-log.json`
   with the same id plus `"guard": "qa_failures"`, `"minPerArm"`, `"maxDays"`, `"hypothesis": "…"`.
3. `python -m pytest renderer generator improvement -q` must pass.
4. Proposal status → `testing`.

## 4b. Categories: keep, kill or extend each format (owner, 2026-12-08)

**Not on a strict channel** (every active channel since 2026-12-21): apply no category verdict and no early stop
(every kept format carries `earlyStopOverride`), retire nothing and move no `mix`; the owner set the final mix. What
follows is for a channel that isn't strict.

**Early stop** (owner, 2026-12-08): `state.formats_due` blocks a format whose first 3 Shorts since `mixSince` all
stayed under 700 views at 48 h (`generator/formats.py` `early_stops`). Don't wait for its verdict: set it `retired`
with `retiredWhy` ("early stop"), move its mix to the format with the best breadth of proof that is still live, and
write one owner notification naming the 3 Shorts. Only the owner sets `earlyStopOverride`.
A channel whose formats carry `mix` also tests its categories, alongside the one challenger. Per channel run
`CHANNEL=<slug> python -m improvement.categories` (→ `channels/<slug>/analysis/categories.json`: per format,
over Shorts 3+ days old, n, median views, stayed, vs similar length, shares per 1,000 views, breakouts, and a
verdict after 4 Shorts against the channel's baseline). Apply each new verdict in
`channels/<slug>/research/formats.json`, once, and log it in `channels/<slug>/changes.json`:
- **kill**: `"retired": true` and `"retiredWhy"` (the numbers); its `mix` moves to the best keeper.
- **keep**: nothing, except a keeper with a breakout takes +1 `mix` from the weakest non-retired format.
- **extend**: nothing; it is judged again after 4 more Shorts (at 8).
The mix keeps summing to 14 over non-trial formats. A format the owner marked `"adsLimited": true` is
killed the same way (`retiredWhy`: "ads limited"). **War formats**: when the channel's first 3 `group: "war"`
Shorts are published, raise one owner notification (key `war-ads-check`) in
`channels/<slug>/notifications/improver.json`: "Check the ad-suitability icon on <ids> in YouTube Studio; if
ads are limited, set `adsLimited: true` on that format." Never raise it twice. Put the week's category verdicts
in the cycle notification.

## 5. Claude updates
If research found a Claude capability that improves the pipeline within your lane (prompt
structure, how subagents are used in `generator/prompts/*.md` except `routine.md`), you may apply it
as tonight's change. Anything needing the owner (routine model, schedule, `routine.md`) goes into
`channels/<channel>/notifications/improver.json` as an `info` item with exact steps.

## 6. Otherwise wait
If nothing matured and nothing qualifies: decision `waited`, `nextCheck` = the earliest date an
experiment can mature (the evaluator says how many videos are missing; two uploads a day ≈ one more
video per arm per day).

## 7. Sundays: weekly summary
Write `channels/<channel>/weekly/<YYYY>-W<week>.md`: what changed, what was kept or reverted (effect sizes),
what's running, the recipes added or changed, the best and worst performers, and next week's focus.

## 8. Finish (always)
Run `python -m generator.impact` (rewrites `channels/<channel>/weekly/impact.json`, kept for the agents; the dashboard stopped showing it on 2026-11-12:
Shorts per week on views, % viewed, stayed-to-watch and view time, and each landed change before/after;
owner, 2026-11-10) and put its latest week in your findings. Then append one line per decision to `channels/<channel>/journal.md`:
`<DAY> <acted|waited>: <what> because <why>. Re-check <date>.`
Write `improvement/activity/<DAY>-improver.json` (policy.md format: findings = the evaluator's key
numbers; changes = what you changed with the experiment id) and rewrite
`channels/<channel>/notifications/improver.json`. Then:
```
git checkout -B agent/improver/$DAY
date -u +%FT%TZ   # finishedAt: take it now, right before the commit; write it and START into the activity file (startedAt / finishedAt), then commit
git add -A generator renderer examples remotion/src remotion/test improvement/activity/$DAY-improver.json $(for S in $CHANNELS; do ls -d channels/$S/experiments.json channels/$S/experiment-log.json channels/$S/changes.json channels/$S/cycle channels/$S/journal.md channels/$S/weekly channels/$S/template-decisions.json channels/$S/research/proposals.json channels/$S/research/shapes.json channels/$S/longform/backlog.json channels/$S/notifications/improver.json channels/$S/feedback-acks/improver.json channels/$S/study/built.json 2>/dev/null; done)
git commit -q -m "Improver $DAY: <one-line summary>"
git push origin HEAD:refs/heads/agent/improver/$DAY
```
Never `git add` anything outside your lane (the guard will block the whole branch). End with a
5-line report: verdicts applied, change made (or why you waited), next check date, owner items.
