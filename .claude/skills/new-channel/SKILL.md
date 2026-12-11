---
name: new-channel
description: Set up a new YouTube channel on the platform (docs/plans/multi-channel.md, step 3). Use when the owner says "/new-channel", adds a channel, or a channel on the Channels page is waiting for its next setup step (quick verdict, full research, build, samples). Runs on the owner's PC in the Claude desktop app, which has the browser.
---

# New channel setup

A channel moves through stages kept in `channels/<slug>/setup.json` (and on the Channels page):

`scanning → verdict → (owner: Continue / Stop) → research → build → samples → review → launched`

Each phase below is idempotent: read the stage first, do only the phase the channel is in, then
write the next stage to `setup.json` and commit. Ingest copies it to the dashboard (`workers/lib/setup-sync.ts`);
a stage past `verdict` only shows once the owner clicked Continue.

## 0. Find the work

```bash
python -c "import json;c=json.load(open('config/channels.json'))['channels'];print({k:v.get('setup') for k,v in c.items() if v['status']=='setup'})"
```

- No channel in setup and the owner gave a niche: create it on the dashboard (Channels → Add channel)
  or with `POST /api/channels`; never by hand in the database.
- `setup.decision.choice == "stop"`: do nothing for it.
- Pick the oldest channel that has work. One channel a session.

## 1. Scan (stage `scanning`, no `research/scan.json` yet)

The dashboard starts `niche-scan.yml` on "Add channel". If it didn't (no Actions token), start it:

```bash
gh workflow run niche-scan.yml -f slug=<slug>
```

Before that, if the owner's niche is broad, write `channels/<slug>/research/scan-request.json` with
3–6 searches that cover the niche's kinds of video (the niche in viewers' words, not ours), and the
reference channel links from the request. Wait for the run; `scan.json` lands on main.

## 2. Quick verdict (stage `scanning`, `research/scan.json` present, no `research/verdict.json`)

Read `research/scan.json` (aggregates) and the titles on the data branch:

```bash
git fetch -q origin niche-data && git show origin/niche-data:<slug>.json > .niche-data/<slug>.json
```

Score every point from the data, with the evidence (CLAUDE.md never lets a number be invented):

- **Demand:** Shorts and long medians (90 days), small channels with a 5× hit (`smallChannelsWithHit` of
  `smallChannels`), direction (>1 rising), crowding (`activeChannels30d`).
- **Money:** monetisation path (1,000 subs + 4,000 watch hours in 12 months, or 10M Shorts views in 90
  days: which fits the medians), advertiser-friendliness, RPM band for the niche (published creator
  reports; say it is an estimate and name the source), other income.
- **Doable by us:** can the flat kit (`remotion/src/flat/`), Kokoro voices, synthesized music and
  Commons photos make what the hits show? Real footage, gameplay, faces on camera or licensed music
  as the core of the hits → "not doable". Language voiced? True sources to cite? Policy: reused
  content, AI labelling, medical/financial claims, kids content.
- **Earnings at 6 and 12 months:** low / likely / high USD a month with the assumptions (videos a day,
  views, RPM, when the partner programme is reached). Estimates, never facts.

Write `channels/<slug>/research/verdict.json`:

```json
{ "call": "go | go-with-conditions | dont", "reason": "one line",
  "conditions": [], "for": ["three strongest, each with its number"], "against": ["three"],
  "earnings": { "m6": {"low":0,"likely":0,"high":0}, "m12": {"low":0,"likely":0,"high":0}, "assumptions": "" },
  "demand": { "shortsMedianViews90d": 0, "smallChannelsWithHit": "a/b", "direction": 0, "longMedianViews90d": 0 },
  "doable": { "look": "", "voice": "", "policy": "" }, "writtenAt": "<ISO time>" }
```

and `research/verdict.md` (the same, readable, with the evidence linked: video ids as
`https://youtube.com/watch?v=<id>`). Then `setup.json` → `{"stage": "verdict", "note": "Waiting for your Continue or Stop"}`.
Commit and push (`git add channels/<slug>`), then tell the owner the verdict in two lines.

Do not copy titles into files on main beyond a few quoted examples in `verdict.md`: per-video
YouTube API data lives only on the `niche-data` branch (30 days).

## 3. Full research (stage `research`, after the owner's Continue)

About 2–3 hours, on the owner's PC (it has the browser). Write `setup.json` →
`{"stage": "research", "note": "<what you are doing>"}` and push at each part, so the Channels page
shows progress.

**a. Topic families (labels by Claude, ranking by code).** Get the raw scan
(`git show origin/niche-data:<slug>.json > .niche-data/<slug>.json`). Read every title and give each a
topic family: what the video is *about* and *how* it is told, 6–14 families for the niche (for
a geography niche these would be "what if a world changed", "why a country is shaped like that",
"borders", "rankings", "travel facts"…). Label every title, not a sample: an unlabelled
video can't count. Write `.niche-data/<slug>-labels.json` (video id → family; it holds no titles but stays
off main with the raw data).

**b. Watch the references in the browser** (the `yt-style` skill's method; nothing is downloaded).
From `scan.json`, take the reference channels' top 5 Shorts and top 3 long videos by outlier score,
the owner's favourite reference if named, and 10 more top Shorts and 3–5 long videos from other
channels (`shorts.topIds`, `long.topIds`). For each, write a shot sheet to
`channels/<slug>/research/sheets/<videoId>.json` in the `workers/lib/sheets.ts` `Sheet` format (follow
`SHEET_PROMPT` there): every shot with its kind, characters, camera, transition, text, figure on screen
and motion; every sentence with its job and a gist **in your own words** (never their script); the
hook (first frame, first line ≤15 words, when the subject is named and the first figure shown or
spoken); captions, music, SFX; the ending. Measure the sound as `yt-style` does (tempo, key, levels,
ducking) into `research/sound.md`.

**One pass, complete (owner, 2026-11-18: "make sure for any channel you don't need to research twice").**
The geography channel's references were watched once for the sheets (a frame every few seconds) and had
to be watched again after the owner rejected the first sample, because the sheets never recorded *how*
the picture is made or how it sounds. So this step also writes, in the same viewing, the channel's
**build spec** to `channels/<slug>/style-study/<date>-references.md`, which the pack and the director
use and nobody re-researches:
- **How the picture is made**, from 0.2–0.5 s frame bursts at 2–3 moments per reference: what is on
  screen before a line and what appears on its words (outlines drawing on, colours painting in, labels
  writing on, things dropping, erasing, morphing, lifting); the base look and its textures (flat,
  parchment, relief, satellite, grain, shadows, glows, tilt); colour use (every country coloured or one
  highlighted, border weight); the label font style; character size and where they stand.
- **How it sounds**, with the `yt-style` audio probe on at least two references: music under the voice
  (dB), music character (tempo, brightness, bass share), effects a minute and their kinds, ducking and
  drops. This becomes `channel.json` `sound` (genres, bedLevel, duck, sfx, transitionSfx, and optionally
  `sfxPerMinute` {short, long}, enforced, and `preRevealDrop` {db, sec, shortSec}) in the build; a channel
  never borrows another channel's beds or effects. Check the levels on a Kokoro build, not by formula: the
  duck's smoothing takes about 2 dB off −20·log10(1 − duck) (0.8 measures ~12.5 dB, 0.9 ~18), and
  bedLevel 0.22 with duck 0.8 put the bed 23.6–25.5 dB under the voice (`music_under_voice_db`, 2026-11-18).
- **Kit gaps**: what our kit can't draw yet, built during step 4, not after the first sample.

**c. The numbers.**

```bash
cd workers && npm run niche-research -- <slug>
```

writes `families.json` (tiers, direction, crowding, gaps), `style.json` (style targets, picture
language, cast or no cast, the first second) and `counts.json` (Shorts a day and long a week, each
with its reason, fitted to the quota left across channels), and puts the most-liked comments under
the hits in `.niche-data/<slug>-comments.txt`.

**d. Read the comments** for what viewers ask for next: 15–20 topic ideas in the audience's words
(paraphrased), plus the language and countries they show.

**e. Write `channels/<slug>/research/advice.md`**, shown on the Launch review:

- **Topic kinds to make**, ranked by `families.json` (core first), each with 2–3 example titles
  of our own, the niche hits it rests on (video ids) and its share of the first month.
- **Kinds to avoid**, with their numbers.
- **How many to post**: `counts.json`'s numbers and reasons; the owner's own numbers from the request
  next to them.
- **Shorts, long or both**, from `counts.json` and the long families.
- **The look**: the picture language and cast decision from `style.json`; anything in `notOurs`
  (footage, a person on camera) the channel replaces, and with what (places, objects, Commons photos).
- **The first second**: the opening rules from `style.json`'s `firstSecond` and the hooks you watched.
- **What the verdict got wrong**, if anything (for example the demand rests on one viral channel).

Also `research/report.md`: the niche report behind the advice (families table, style targets, sound,
comments' themes, gaps, risks turned into setup rules). Then `setup.json` → `{"stage": "build"}`,
commit (`git add channels/<slug>` — never `.niche-data/`) and push.

## 4. Build the channel pack (stage `build`)

```bash
python -m generator.pack scaffold <slug> --name "<working name>" --language <en-us|en-gb|hi|es|…> --numbers <none|simple|finance>
python -m generator.pack check <slug>      # repeat until it says OK
```

Scaffold makes the folders and starting files (never overwrites). Then fill, from the research:

- **`channel.json`**: language; voices (one Kokoro Shorts narrator speaking the channel's language, and
  long narrators); currency and currencies (if numbers aren't `none`); `numbers` (`finance` only for
  money maths, `simple` for counts and dates, `none` when the niche's hits show no computed figures);
  the **disclaimer** the niche needs (a fiction channel says the story is made up; health, legal and
  money niches say it is not advice); `stories` (`true` or `fiction`, from what the niche's hits are);
  `look.cast` (`none` when `style.json` says no cast, else the shared studio cast); `uploadCategory`;
  **`length`** `{"short": [min, max], "long": [min, max]}` in seconds from `style.json` and the scan's
  length bands. A channel never inherits another's length (owner, 2026-11-18): `config/settings.json`'s
  are the platform defaults; `generator/settings.py` reads the pack's, and the channel's own dashboard
  setting still overrides them.
- **`profile.md`**: who it is for, what it covers and never covers, where facts come from, the rules of
  its field, the risks from the verdict turned into rules. 150+ words.
- **`research/formats.json`**: the niche's formats from `families.json` (each: id, format short|long,
  name, hook, beats, tier core|low|avoid from the numbers, the hits it rests on as `demand`).
- **`research/shapes.json`**: keep the shared shapes the niche's hits use; drop the rest.
- **`research/topics.json`**: 15–20 first topics, the core families first; true channels carry sourced
  `facts` (value, unit, source URL, as_of) on each, exactly as the research agent writes them (`agents/research.md`).
- **`prompts/recipe.md`**: the champion recipe: length, topic kinds and their shares, the opening rules
  from `firstSecond`, the look and style targets from `style.json`, the ending. The writer and director follow it
  over the shared prompts' defaults.
- **`cycle/backlog.json`** `candidates`: what the research was unsure of, ranked, alternating
  first-second and look tests (the weekly loop's first challengers).
- **`market.json`** `queries`: the niche's searches for the daily market scan.
- **Branding kit** (`branding/`): 3 name ideas with their @handles checked on YouTube and searched for
  clashes, the description and keywords, and an avatar and banner drawn on the flat kit.

When `pack check` passes: `setup.json` → `{"stage": "samples"}`, commit and push.

## 5. Samples (stage `samples`)

Made last, by the channel's real pipeline, so they are exactly what the channel will publish. In this
stage `python -m generator.run state --channel <slug>` answers `"sample": true` and asks for sample N of
2 Shorts (owner, 2026-11-18: two are enough; and 1 long video when `research/counts.json` advises long videos); in any other setup stage it
answers `paused`. Run the normal generation routine (`generator/prompts/routine.md`) with `--channel <slug>`
on every command: plan → script → number check → fact review → director → stills → QA on the stills → full render → ship (the full render refuses before QA passes the stills). Ship marks
the manifest `sample: true`; ingest queues it, and the publisher never uploads for a channel that isn't
active, so nothing goes out before Launch.

**Sample 1 is a gate** (owner, 2026-11-17, after the geography channel's first sample came out as cartoon
scenes instead of animated maps): show the owner sample 1's **stills** (the contact sheet) and wait for
their OK before rendering the video; then show the **full video** and wait for their OK before starting
sample 2. Never make sample 2 on an unapproved first one: a wrong start costs both. Before
directing sample 1, read the build spec (step 3b) and compare its planned look with the references' `style.json` (`pictureLanguage.shotKinds`:
the kind of picture the niche is made of) and say how the beats match it.

Each sample follows one reference video (name it in the plan's `demand`). After it renders:

```bash
python -m generator.likeness <video id> --channel <slug>
```

writes `videos/<id>/likeness.json`: shot length, shots in the first 3 s, words a minute, the first
figure and the length against the references' `style.json`, each within 25% or not. Shot length and
pace must pass; if they don't, fix the beats (the director), render the stills, QA them, then render the video again before review. When every
sample is made and measured: `setup.json` → `{"stage": "review", "note": "Samples ready for your review"}`,
commit and push. Ingest puts the samples, their likeness, `advice.md` and `counts.json` on the
Channels page's Launch review.

## 6. Review (stage `review`, the owner's turn)

The owner watches the samples next to the measures, sets Shorts a day and long videos a week, and
clicks **I like it**, sends **notes**, or **Stop**. Read `config/channels.json` → the channel's `setup`
(ingest copies the review from the database; or `GET /api/channels`):

- **Open notes** (`review.notes` with `done: false`): fix each one where it belongs: a note on the
  look or voice changes the pack (`channel.json`, `prompts/recipe.md`), so later videos follow it too;
  a note on one video changes that video. Re-render the samples it touches, re-run likeness, mark the
  note done in `channels/<slug>/review-notes.json` (`[{"at": "<the note's at>", "done": true, "fix": "…"}]`),
  push. After three rounds of notes without an approval, ask the owner whether the niche or the
  reference should change instead.
- **Approved** (`review.approved`): the approved samples become the channel's reference videos (the
  director and QA work to them; name them in `prompts/recipe.md`). The owner then creates the
  channel on YouTube from the branding kit, clicks **Connect YouTube**, then **Launch**: the channel goes
  live with the accepted counts, and its samples are the first uploads. The Launch review shows the
  routine times the channel will get and refuses Launch when it doesn't fit (window A full, the spare
  run past 12:00, upload slots under 20 minutes apart).

## 7. Routines (right after Launch, status `active`)

```bash
cd workers && npm run routines -- --add <slug>
```

prints the channel's routines (research, video run, and Studio/Scout when long videos are on, the
reviewer), each with its IST time, days, UTC cron line and prompt, and any shared routine the channel
pushes later ("Also move the shared spare routine: 09:07 → 09:47"). Creating a routine is a standing
change to the owner's account: **list them for the owner and wait for a yes**, then create each with
the `schedule` skill (claude.ai → Code → Routines), the prompt exactly as printed, and edit the moved
shared routines' times. Every routine needs the repository as its source
(`session_context.sources: [{"git_repository": {"url": "https://github.com/n2chawra/finance-shorts-bot"}}]`)
and the environment `finance-shorts-bot (Hugging Face)`; without the source the run starts in an empty
folder and stops (the geography Studio and Scout, created 2026-12-09, missed their first runs this way).
After creating them, `get` each one and check `session_request.config.sources` names the repo and
`persist_session` is false. A routine with `persist_session: true` sends every run into its first
session, so adding the source later never reaches it: make a new routine instead. Then update `workers/lib/schedule.ts` `SCHEDULE` if a shared routine moved,
and `setup.json` → `{"stage": "launched"}`, commit and push. Routines of a paused channel keep firing
and exit in seconds, so pausing never needs rescheduling.

## Rules

- Technique only from other channels: never their words, characters, art or voice.
- Every figure in a verdict or advice comes from `scan.json`, `families.json` or a cited source.
- One channel's setup never touches another channel's folder.
