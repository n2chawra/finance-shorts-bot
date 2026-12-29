# Build plan

Work one milestone at a time. Each milestone ends with its done-criteria checked and a short
note under "Log". Don't start the next milestone until the current one is done.

## M1 — Render engine + first templates
- [x] Scaffold repo layout from CLAUDE.md; download Poppins (OFL) into `assets/fonts/`
- [x] Split `reference/rahul_vs_amit_v2.py` into `renderer/engine/` (drawing, easing, characters,
      camera punch/shake, confetti, audio synth, ffmpeg mux) + `templates/two_friends_race/`
- [x] Each template has `schema.json`; `cli.py` validates script JSON against it
- [x] Music generator with variety: key, tempo, genre presets, seeded
- [x] Build 3 more templates: `myth_vs_fact`, `money_leak_meter`, `quiz_countdown`
- [x] Preview mode: contact sheet of key frames

Done when: `python renderer/cli.py examples/<template>.json` renders a valid 45–60 s mp4 for all
4 templates, and two scripts with different seeds produce visibly different style and music.

## M2 — Generator + checks
- [x] `generator/history.py` (history.json read/write), `variety.py` with unit tests
- [x] `numbers.py`: SIP, lumpsum, inflation, EMI, CAGR, FD; Indian formatting; tests
- [x] Prompts for planner, writer, fact reviewer, QA reviewer, template builder
- [x] `generator/run.py`: one full generation run end to end, writing `videos/<id>/` and
      a Release asset via `gh`

Done when: running the generation flow manually in a Claude Code session produces one complete
video folder + release asset, with all three checks recorded in the manifest.

## M3 — Routine
- [x] Write the routine prompt (`generator/prompts/routine.md`), self-contained
- [ ] Create the routine at claude.ai/code/routines, every 6 h at :07, attached to this repo
- [ ] Run it 3 times; measure Pro usage per run; tune (fewer retries, smaller previews) if heavy

Done when: 3 consecutive unattended runs each produce a valid, distinct video.

## M4 — Database + ingest
- [x] Supabase or Neon Postgres with pgvector; Prisma schema from CLAUDE.md; migrations
- [x] `workers/ingest.ts` + `.github/workflows/ingest.yml` (after each video release, plus every 6 hours)

Done when: new manifests appear in Postgres as `queued` within an hour of a routine run.

## M5 — YouTube publishing
- [x] Google Cloud project, YouTube Data API v3, OAuth consent screen set to Production,
      refresh token script (`workers/auth.ts`, run once locally)
- [ ] Apply for the API audit (so uploads aren't stuck private)
- [x] `workers/publish.ts` + `publish.yml` (daily): oldest queued → upload private with
      publishAt 19:07 IST, thumbnail, title, description, tags; retries; status updates
- [x] `workers/stats.ts` + `stats.yml` (daily)
- [ ] `workers/watchdog.ts`: Telegram alerts

Done when: one video goes out on schedule unattended and its stats show up the next day.

## M6 — Dashboard

Backend (Next.js route handlers + Prisma, Zod-validated):
- [x] Auth: single-owner login (password or Google), every route protected
- [ ] `GET /api/overview`: counts by status, backlog size, next upload, recent failures
- [ ] `GET /api/videos` (filter: status, template, topic, date; search), `GET /api/videos/:id`
- [ ] `POST /api/videos/:id/skip | delete | upload-now`, `PATCH /api/queue/order`
- [ ] `GET/PATCH /api/templates` (enable/disable, weight), `GET /api/runs`
- [ ] `GET /api/analytics` (views/subs over time, top/bottom videos, best weekday)
- [ ] `GET/PATCH /api/settings`: upload time, backlog cap, length range, disclaimer text,
      alert preferences, global pause. Workers read settings from the DB, not hard-coded values
- [ ] Publisher retries a failed upload max 3 times (`Upload.attempts`), then `failed` + alert

Frontend (mobile-first). Ticked pages run on in-memory sample data until M4 lands:
- [x] Overview page: status counts, backlog, next scheduled upload, failure list
- [x] Calendar of scheduled/published uploads (past + upcoming)
- [x] Video list with search + filters
- [x] Video detail: player, thumbnail, key-frame contact sheet, scene-by-scene script, the three
      check results, agent run timeline, YouTube link, stats chart
- [x] Queue controls: skip, delete, drag to reorder, upload now, pause all uploads
- [x] Templates page: avg views per template, enable/disable, weight, sample preview video
- [x] Analytics page: views + subscribers over time, best/worst videos, best upload days
- [x] Studio-grade analytics (2026-11-03): 8 tabs (overview, realtime, content, reach, engagement,
  audience, what works, AI insights), per-video retention over key frames with drops matched to the
  script, hourly snapshots, `stats-deep.yml`, the auditor's AI analysis in `improvement/analysis/`
- [x] Runs page: every routine run, result, duration, errors, link to the Claude session
- [x] Settings page (fields above)
- [x] Deploy to Netlify (`netlify.toml`; builds skipped when `apps/dashboard` is unchanged)

Done when: everything above works on a phone.

## M7 — Feedback loop
- [x] Weekly analyst routine: superseded by the improver's Sunday summary and the monthly review
- [ ] Template builder runs when backlog is full
- [x] Growth loop (2026-10-17): A/B variants recorded again (lost in the Remotion switch), improver
      owns the video's look behind flags, Scout's findings reach the improver, evaluator per format
      with retention for look changes, monthly review with one-click setting proposals, daily market
      data and comments, channel profile
- [x] Study page (2026-11-13): the owner links YouTube videos; Gemini watches them and ours, code
      compares, techniques go to the writer and the biggest look difference to the weekly loop
- [ ] Owner: cloud environment network access for research page reads (claude.ai → Environments)
- [ ] First monthly review (1 Nov 2026) read and its proposals decided

## M8 — Remotion rebuild (approved 2026-10-17)
Full plan: `~/.claude/plans/i-want-to-create-frolicking-music.md`. All video drawing moves to Remotion
(Shorts + long-form, all voiced); Python keeps numbers, timing, voice and music. Rollout per format
after the owner approves samples; Shorts keep shipping on Pillow until then.
- [x] Topic variety by story + title shape; trending topics first, one extra video, queue jump,
      ~4.5 h publish lookahead; midday trend run prompt; `L-` id fix in ingest and the dashboard
- [x] Phase 0: feasibility spike (Kokoro word timings; Remotion render time locally and in a cloud routine)
- [x] Phase 1: foundations (`remotion/`, timeline contract, layout + liveliness gates, guard + CI)
- [x] Phase 2: cast and character rig (owner approves character sheet + acting test)
- [x] Phase 3: long-form on Remotion (sample approved; Studio hold lifts when the branch is live)
- [x] Phase 4: Shorts on Remotion (approved without per-format samples); Pillow engine removed
- [ ] Phase 5: news event days and recipe growth done; Hinglish A/B waits for a voice that speaks it well

## M9 — Directed 2D shots (owner, 2026-11-13: "I absolutely loved this… now new videos are made like this")
- [x] Flat 2D kit `remotion/src/flat/` (stage, camera, shapes, glows, money things, displays, isometric
      city, the cast as `Char` with drawn faces, real-person photo heads) and its README
- [x] `directed` scene: per-beat code in `remotion/src/videos/<id>/`, its own camera, no HUD, big captions
- [x] Script check for directed params; craft gates read places, sizes, moments and things; code check
      allows the kit, fails a typed figure and a missing beat file; tests (`renderer/tests/test_directed.py`)
- [x] First owner-approved reference video (script + code; removed with its channel on 2026-11-23)
- [x] Director step and prompt (`generator/prompts/director.md`); writer, routine, QA, checklist,
      templates, Studio (long videos), improver, reviewer, policy and CLAUDE.md moved to it
- [ ] First routine-made directed Short reviewed by the owner
- [ ] First directed long video (Studio) reviewed by the owner
- [ ] Lip sync for a speaking cast member from the voice's phonemes (`talkAt` is a stand-in)

## M10 — Multi-channel platform (`docs/plans/multi-channel.md`)
- [x] `channels/<slug>/` layout, `Channel` table, `--channel` on every command, per-channel settings,
      routines and YouTube connection (2026-11-17)
- [x] `/new-channel` skill: verdict → research → pack → samples → review → Launch → routines
- [x] Channels live: Geography (default), How Tech Works, Craze & Crash, Disaster Desk
- [x] Kits per channel: flat, 3D (`remotion/src/three/`), documentary (`remotion/src/doc/`), disaster
- [x] Delete channel (dashboard + delete-channel.yml); Paisa Panchayat and Going Down removed 2026-11-23

## M11 — Geography categories (owner, 2026-12-08)
40 Shorts of one kind ("one place, one question", 60-80 s) all stopped at about 1,000-1,400 views. The channel
now tells 14 formats on a mix, each with its own length, judged per category by the weekly loop. Since 2026-12-21
(owner: testing is over) it is strict with 3 final formats: `what_if_world` 6, `map_experiment` 4, `maps_through_time` 4 (reset the same
evening after a live YouTube demand check: `maps_through_time` 5, `what_if_world` 4, `map_experiment` 3,
`every_continent` 1, `flag_lookalikes` 1).
- [x] Formats and families relabelled: 14 format ids in `research/formats.json` with `mix`, `length`, `group`,
      `rules`; `ranking_map` and `place_resources` retired; the stories known to `generator/variety.py`
- [x] Mix rule and per-format length in code (`generator/formats.py`: `formats_due`, group caps war ≤ 3 and
      trial ≤ 1 per 14, check-plan, the render's length band)
- [x] Conflict checks: `topic.conflict` and `topic.claims` in check-plan; profile war rules; fact review neutrality
- [x] Categories scorecard (`improvement/categories.py` → `analysis/categories.json`, in `state`, applied by the
      improver; the war ad-suitability notification)
- [x] Physics kit for map experiments (renderer simulation, `remotion/src/flat/physics.tsx`)
- [x] Map pieces: choropleth and find-yours, claim zones, country unions, shape cutouts, military markers
- [ ] Topic feed seeded: at least 3 unused topics per non-trial format

## M12 — Geography long videos (owner, 2026-12-08; `research/long-2026-12-08.md`)
Three a week, 4-6 min, only the families where most videos passed 10K from small channels.
- [x] Three long formats in `research/formats.json` (`long_elimination`, `long_world_rule`, `long_map_history`), in turn
      (`longRotation`, `state --format long` → `long_formats_due`, check-plan); never in the Shorts mix
- [x] Recipe's "Long videos" section; profile's long note (Scout's demand rule for this channel)
- [x] Long feed seeded: 6 topics, 2 per format (`longform/topics.json`), `longform/backlog.json`
- [x] Stop rule in code (`longStop`, `generator/formats.py` `long_stop`): flop kills topic and angle; first 4 under
      2,000 views at 7 days pauses long videos with one owner notification; the guard keeps the floors and the owner's keys
- [ ] Owner: settings longPerWeek 3, 240-360 s, upload days Tue/Thu/Sat; Studio and Scout routines for the channel
- [ ] Kit pieces: survivors counter and region grey-out, a cartogram (`longform/backlog.json`, route template)

## M13 — Long videos tab (owner, 2026-12-09; `docs/plans/long-videos-tab.md`)
A dashboard page for long videos only: reach, watch time, retention by chapter, monetization progress, the stop rule.
- [x] Step 1: `/long` route, nav, `/api/long`, Overview on existing data, Videos tab
- [x] Step 2: Retention, Reach and Audience tabs
- [x] Step 3: new data (chapter starts, launch curves, Lifetime range), monetization rings, stop-rule card, Pipeline tab

## M14 — Animator in the video run (owner, 2026-12-11: "we don't compromise on animation")
A fresh agent after the director's stills, every Short on every channel: sees each beat as a dense strip, scores it,
reworks the weakest, records `animation.json`; QA can't pass without it.
- [x] `strips` command + motion flags (jerk, zooms, still, crowd, dead), `generator/animation.py`, QA gate, manifest field
- [x] `generator/prompts/animator.md`, routine step 5b, director and QA hooks
- [x] Animation score in ingest and on the dashboard
- [ ] First week: compare its scores with the owner's notes; tune the checklist

## M15 — Story editor in the video run (owner, 2026-12-16: "never deliver a great topic with a poor script")
A fresh agent picks the strongest of three angles at plan time, then scores the script on seven dimensions and rewrites
it until it is at least 8 (3 rounds; 7+ ships, under 7 fails). Every Short on every channel from 2026-12-17.
- [x] `generator/story_review.py`, `angles.json` + `story.json` checks, fact-review gate, manifest `story`
- [x] `generator/prompts/story_editor.md`, routine steps 2a and 3a, planner angles, writer + reviewer hooks, `story-lessons.md` per channel
- [x] Story score in ingest and on the dashboard
- [x] Tested on the Soviet Short (v-20261215-11) and calibrated on the geography channel's best and worst Shorts
- [ ] First week: does the score predict stayed-to-watch? Tune the rubric
- [ ] Long videos (Studio) once it works on Shorts

## M16 — Room first on How Your House Works (owner, 2026-12-29: "technical visualization rather than interestingly visual")
Four Reels kept 96-99% at 3 s, 39-55% at 10 s, 5-16% to the end. Frame 0 becomes the room as people see it, the wall
opens at 3-5 s, four places after 10 s, the harm at room size with a person acting, no diagram symbols, ground only underground.
- [x] Written rules: the channel's `prompts/recipe.md`, `director.md`, `lessons.md` 10, 12-17, `profile.md`, `research/advice.md`
- [x] `generator/prompts/storyboard_reviewer.md`, routine step 3b-1, director pointer
- [ ] Gates: `params.view`, `"reveal": true`, places after 10 s, banned pieces (`renderer/craft.py` `lived_problems`), `generator/storyboard.py`
- [ ] Kit: `remotion/src/flat/home/` (rooms as seen, reveals, room-size water, light, acting people)
- [ ] Owner confirms the pilot stills, then `channel.json` `lived.since` is set
- [ ] Judge after about 8 Reels: still watching at 10 s against 39-55%

## Later (not scheduled)
- Edit title/description of a queued video before upload
- Thumbnail A/B testing
- "Generate a video on this topic" request from the dashboard (fires the routine's API trigger)
- Cross-post to Instagram Reels

## Log
- 2026-11-13: Study page. A fully automatic competitor finder was built and dropped the same day: YouTube
  blocks cloud browsers, and on our topics the most-watched Shorts were mostly talking heads, so the
  owner now picks the videos to learn from. Gemini watches public YouTube links itself (free tier,
  about 20 requests a day a model).
- 2026-10-13: Prototype renderer (`reference/rahul_vs_amit_v2.py`) produced a 60 s Short with
  synthesized music + SFX. Starting M1.
- 2026-10-13: Repo scaffolded, Poppins added, local toolchain set up (Python 3.14 venv at
  `C:\venvs\finance-shorts-bot`, ffmpeg 9.0.2). Prototype renders on Windows unchanged apart from
  the font path: 1080×1920, 30 fps, H.264 + AAC, 60.0 s, peak −1.0 dB, mean −18.7 dB, 142 s to
  render. To fix during the engine split: the "...then STOPS at 35" pill sits ~70 px from the
  bottom edge (rule is 120 px).
- 2026-10-13: Engine split out (`renderer/engine/`), `two_friends_race` template, `cli.py` with schema
  validation, `--preview` and `--frames`. Engine output checked against the prototype: soundtrack
  sample-identical, result frame (confetti + flash) pixel-identical. Deliberate changes: text kept
  120 px clear of the bottom, minimum 44 px text, exact disclaimer wording, over-wide lines shrink to
  fit. Script text may not contain typed digits or ₹; numbers come from placeholders. Full render
  takes ~150 s locally. Still fixed in this template: palette, music, scene timings.
- 2026-10-13: M1 done. Four templates (`two_friends_race` 60 s, `myth_vs_fact` 50 s,
  `money_leak_meter` 54 s, `quiz_countdown` 48 s) render to valid 1080×1920 H.264 + AAC mp4s at
  −1 dB peak and −17.6 to −19 dB mean. Style (six palettes, character looks, five music genres, key,
  80–120 BPM) is resolved from the seed unless the script pins it; seeds 3 and 4 of the same script
  give ocean/cinematic vs plum/lo-fi. 107 tests, including a layout-rule check (44 px minimum,
  bottom 120 px clear, nothing off-screen) run through every second of every example. Not done by
  ear or eye: nobody has listened to the four new genres or watched the new templates in motion.
  Not varied yet: SFX set, scene timings.
- 2026-10-13: M2–M5 skipped for now at Naishadh's request; starting M6 on in-memory sample data.
- 2026-10-13: M6 started on sample data. `apps/dashboard` has all nine pages, Zod schemas for every
  payload, and the route handlers from the backend list (overview, videos, video actions, queue
  order, templates, runs, analytics, settings) backed by an in-memory store in `src/lib/store.ts`.
  Backend boxes stay unticked: no Prisma, no auth, no real publisher. Checked in the browser at
  desktop and 375 px: every page loads, queue reorder and pause work. `next build` not run yet.
  Found while building: the variety rule "same template not used in the last 5 videos" cannot be
  met with four templates; it needs at least six, or the rule needs relaxing.
- 2026-10-13: M2 done except the real GitHub upload. `generator/` has history, variety rules
  (template window scales with template count), the number check (closed-form formulas cross-check
  each template; unsupported numbers in titles and descriptions are rejected), five prompts and
  `python -m generator.run` for the code steps. 148 Python tests. One real end-to-end run with four
  subagents produced `videos/v-20261013-01/` (myth_vs_fact): QA review rejected the first render
  because a number the template draws sat in the middle of a sentence, the writer rewrote it, and
  number check, fact review and QA review then passed. Fix from that run: every template README
  now lists which numbers appear beside each script line. The release upload ran as a dry run:
  `ship --release` needs the `gh` CLI, a GitHub repo and a sign-in.
- 2026-10-13: Two gaps closed. `generationPaused` stops routines entirely; `templateWork.maxPerDay`
  (1) and `templateWork.maxTemplates` (10) cap template work. Both are in `config/settings.json`,
  `generator.run state`, and the dashboard Settings and Overview pages.
- 2026-10-13: Dashboard restyled with Radix UI (dialog, select, switch, slider, accordion, tooltip,
  toast, progress, toggle group), Motion animations, lucide icons and a light/dark/system theme
  switch. `next build` passes. Open notes from reviewers: the title of v-20261013-01 says "stays
  safe", which could be read as bank safety rather than buying power; myth_vs_fact shows the gap
  from unrounded values, so it can differ by 0.1 L from subtracting the two rounded finals.
- 2026-10-13: Code is on GitHub as the private repo `n2chawra/finance-shorts-bot`. The first video
  is uploaded as Release `video-v-20261013-01` (`video.mp4`, 6.2 MB) and its manifest records
  `uploaded: true`. That completes M2. Local `git push` from a non-interactive shell needs
  `gh auth setup-git` (git here uses Git Credential Manager, which wants a prompt).
- 2026-10-13: M3 started. `generator/prompts/routine.md` written; setup steps for the routine and its
  cloud environment are in `generator/README.md`. In a run the main session plans and writes, and
  only the two reviewers are subagents, to keep Pro usage down. Unverified until the first cloud
  run: whether `gh release create` can upload the mp4 through the GitHub proxy
  (`uploads.github.com` is not on the default network allowlist), and how long a render takes on
  the 4-vCPU cloud VM.
- 2026-10-13: First cloud routine run (after a setup-script fix) planned, wrote, fact-reviewed (one
  rewrite), rendered and QA-passed `v-20261013-02` in the cloud, then could not ship: cloud sessions
  get `403 Creating, editing, or deleting releases is not permitted for this session type`, and the
  push failed because the Claude GitHub App has no write access to the repo. That video was lost.
  Fix for releases: `ship --media-branch` pushes `media/<id>` (HEAD plus `video.mp4`) and
  `.github/workflows/release-video.yml` creates the release and deletes the branch. Verified with a
  `media/selftest` branch pushed from this machine: release `video-selftest` was created with the
  6.2 MB asset and the branch was removed. Still needed: install the Claude GitHub App on the repo.
- 2026-10-13: Second cloud run succeeded unattended: `v-20261013-02` (money_leak_meter, cab rides)
  passed all three checks first time, pushed to `main`, and the workflow created Release
  `video-v-20261013-02` (7.2 MB) and deleted `media/v-20261013-02`. That is 1 of the 3 consecutive
  runs M3 needs. Follow-ups applied: the routine now picks whichever Python has the packages (the
  VM had 3.11 and 3.13), and the money_leak_meter compare bar is labelled "If invested" instead of
  "Invested". The manifest's `release.uploaded` stays false on this path; the release itself is the
  record, and ingest (M4) should check for it.
- 2026-10-13: Three consecutive unattended cloud runs each shipped a distinct video, which meets the
  M3 done-criterion: `-02` money_leak_meter/spending/ember/synthwave, `-03` two_friends_race/sip/
  forest/lo-fi, `-04` quiz_countdown/fd/plum/pop. With `-01` that is all four templates, four
  categories, four palettes, four genres and four hook styles in four videos. Each has a Release
  with its mp4 and no media branch left behind. Still open in M3: the routine is on a daily
  schedule, not every 6 hours, and Pro usage per run has not been measured. The next run (the 5th)
  will be template work.
- 2026-10-13: M4 mostly done. Supabase (Singapore) has the schema; `workers/ingest.ts` run locally put
  the four videos in as `queued` with checks and run steps, is a no-op on a second run, and wrote
  backlog 4 to `config/settings.json`. The dashboard reads Postgres when `DATABASE_URL` is set
  (label "Live data") and sample data otherwise; all API routes return real rows. Not done: the
  `ingest.yml` run on GitHub failed because the `DATABASE_URL` and `DIRECT_URL` secrets are saved
  empty, so the done-criterion (a routine's video appearing as queued on its own) is unverified.
  Notes: API calls take 1.5–3 s locally (remote pooler, several queries each); cloud-made videos do
  not play in the local dashboard because their mp4s exist only in Releases; a wrong database
  password shows up as "can't reach database server" because the pooler answers slowly.
- 2026-10-13: M4 done. With the secrets set from the env file, `ingest.yml` succeeds on GitHub
  (migrations current, nothing new, settings unchanged). Pushing a `media/selftest` branch ran
  Release video and then Ingest automatically 18 seconds later, so a routine's video will be
  ingested within about a minute of its release. Not yet seen with a real new video, because the
  next routine run is template work.
- 2026-10-13: Reset at Naishadh's request: the four test videos' folders and `history/history.json`
  were cleared from the repo (still in git history), and `workers/reset-data.ts` added to empty the
  database's generated rows. Routine schedule changed to three runs a day (06:07, 14:07, 22:07 IST;
  cron `37 0,8,16 * * *` UTC). `templateWork.everyNthRun` set to 0 so every run makes a video until
  the backlog reaches the cap; template work then happens only when the backlog is full.
- 2026-10-13: Schedule is now 01:07 and 04:07 IST (overnight) and 14:07 IST (cron `37 8,19,22 * * *`
  UTC). Template building turned up: while there are fewer than 8 templates, a run builds a new one
  after every 2 videos (`everyNthRun` 3, at most one a day), counted from the last template run
  rather than from history length. The template window now reaches 6 videos at 8 templates. The
  unattended template-builder path has never run; its first run is the test.
- 2026-10-14: First unattended night: the 01:07 run's video failed QA twice (pink amount on a pink
  bar in the plum palette; bar value labels now use the text colour), the 04:07 run's video went
  through release and ingest with nobody involved. M5 code written: `workers/auth.ts` (one-time
  sign-in; stores the refresh token in `.env` and the GitHub secret without printing it),
  `publish.ts` (10:07/13:07/16:07 IST; one video for today's 19:07 slot, upload-now first,
  3 attempts then failed), `stats.ts` (08:47 IST, Analytics per day up to yesterday), and marking
  videos published once YouTube shows them public. Plain fetch + Zod, no new packages. Both
  workflows do nothing until the YouTube secrets exist. Not yet run against YouTube.
- 2026-10-14: YouTube connected to the channel DevDomain (consent screen in Production; homepage and
  privacy policy published from the public repo `n2chawra/finance-shorts-site`). The publish
  workflow uploaded `v-20261014-02` as YouTube video FJQ_HqX5ly0: processed, 51 s, Education, not for
  kids, private with publishAt 19:07 IST today. It stays private until the API audit is approved.
  Windows note: PowerShell here blocks npm.ps1, so local commands use `npm.cmd`.
- 2026-10-14: Dashboard live on Netlify behind an owner password. Two of three runs had failed QA on
  template bugs (pink label on pink bar; "Year N" pills beside month-by-month amounts, also in
  myth_vs_fact and two_friends_race). Fixed. Runs now make `dailyVideoTarget` (3) videos per IST
  day before any template work, repair `[template]` QA failures in place, and start a second video
  with another template if the first still fails. Routine now fires 5 times a day
  (`37 1,8,15,19,22 * * *` UTC = 07:07, 14:07, 21:07, 01:07, 04:07 IST); runs after the target is
  met do one template-work run, then idle in a minute.
- 2026-10-14: Dashboard redesign after a review of shadcn/ui, Tremor, Linear and Vercel dashboards:
  collapsible grouped sidebar, Ctrl/Cmd+K command palette with G-then-letter navigation, Geist
  type, neutral theme with one accent, KPI cards with period change and sparklines, a 14-day
  output tracker against the 3-a-day target, status tabs and a real table for videos, tabbed
  video page, analytics range switch, settings with an unsaved-changes bar. Wrote the project
  guide in `docs/guide/` (overview, architecture, daily timeline, generation run, renderer,
  publishing, dashboard, data model, operations, FAQ).
- 2026-10-15: Self-improving agents. Research (00:07), improver (05:17) and dashboard (06:47) routines,
  all in the owner's night window; spare video run moved to 08:37. A/B flags
  (`generator/experiments.py`, `config/experiments.json`, `Video.flag()`), deterministic verdicts
  (`improvement/evaluate.py`: keep +10% @80%, revert −10% or QA regression, 8 per arm / 14 days),
  template portfolio rules, guard + `agent-merge.yml` (allow-lists, hard-rule invariants, limits,
  tests, Playwright smoke), metrics export in ingest, `Notification` / `AgentActivity` / `RepoDoc`
  tables, hourly `watchdog.yml`, dashboard Agents and Notifications pages with a bell, settings
  switches. Template work moved out of the video routine into the improver.
- 2026-10-15: Auditor agent (23:00 IST) and nightly data audit (22:30 IST, `data-audit.yml`):
  dashboard numbers vs YouTube vs database into `metrics/data-audit.json` (rules in
  `workers/lib/data-audit.ts`, tested); the auditor fixes data and code bugs anywhere (now including
  `workers/` and `live-stats.ts`) and makes one covered refactor a night. Guard: per-agent unlocks,
  owner-only list (uploads, sign-in, settings, the audit), no deleting tests, no upload-schedule
  edits; merge workflow tests by area. Dashboard: Data audit card, auditor on Agents/Overview/Settings.
  Live view counts fixed the same day (wait for refresh, never go down, all-time views on Overview).
- 2026-10-15: Re-timed every routine around Pro-plan 5-hour usage windows: auditor 23:00 and research
  23:47 (window A, non-critical), video main 04:07 (fresh window B), improver 06:17, dashboard 07:37,
  spare 09:07 (fresh window C). Research dates its report by the following morning; the watchdog's
  "nothing made today" alert waits until 11:00.
- 2026-10-16: Night of 15->16 Oct broke on the cloud environment's cached clone (local main unrelated
  to GitHub's): no videos from the 04:07 run, auditor and dashboard pushed to claude/ branches. Fix:
  scripts/sync-main.sh first in every routine, agents push HEAD:refs/heads/agent/<name>/<date>,
  agent-merge also takes claude/agent-* branches, scripts/tests/test_routine_prompts.py keeps it so.
  Stranded auditor and dashboard work re-pushed and merged.
- 2026-10-16: Run-time tracking. Agents write startedAt/finishedAt into their activity files;
  AgentActivity gets both columns; Agents page shows run times; watchdog raises `schedule-overlap`
  (workers/lib/schedule.ts). First measurement (docs/guide/12-run-times.md): no overlaps, schedule
  unchanged; the night was disrupted, so recheck after a week of real data.
- 2026-10-16: Voiceover allowed (owner's decision) and started as the `voiceover` A/B experiment on
  half of new videos: offline Kokoro voices (Indian-English alpha + 5 American, picked by ear),
  one line per scene with code-filled numbers spoken as words, per-scene windows that keep
  countdowns and reveals silent, ducked mix, fact/QA review of narration, voice recorded in the
  manifest, metrics and dashboard. Research studies voice type and pace nightly.
- 2026-10-16: Research routing and the topic feed. Research routes every finding (video / adopt /
  experiment / template / owner, with priority breaking / high / normal) and scans money news
  nightly; video ideas go to `improvement/research/topics.json`, which `state.topic_feed` gives the
  planner (breaking topics are enforced by check-plan; each topic used once via history). New
  `money_news` template for news: sourced facts copied from the feed (number check compares them,
  fact reviewer confirms each against its URL), plus a computed "what it means for you" example.
  Feed-only templates don't widen the variety window. Improver applies `adopt` directly and treats
  high-priority `template` proposals as template work. Agents page shows the feed.
- 2026-10-16: Faster videos (owner: "very slow paced"). Engine-wide `TEMPO` 1.35: templates keep
  their 48–60 s story timeline, the video plays it 1.35× faster (frames, cuts, SFX, ducks, voice
  windows), so Shorts are now 35–45 s. Voice base speed 1.12–1.22 (max 1.38); length range 30–45 s
  in code defaults and the live settings; example narration rewritten for the shorter windows.
- 2026-10-16: Long-form videos. The renderer is no longer vertical-only: frame size and layout rules
  are a per-video `Frame` (SHORT/LONG), so camera, effects, preview, mux and the layout checks follow
  the format and the Shorts templates are untouched. New `renderer/engine/longform.py` blocks and the
  `long_explainer` template (sections + a `maths` block; every figure computed and independently
  rechecked; always narrated, slower voice; a section under 55% narration fill fails the render; a
  designed thumbnail). The pipeline is format-aware end to end: `state --format long` (weekly target,
  own backlog, own history and topic feed), `L-` ids, `format` on manifests, history and `Video`
  (migration `20261016180000_video_format`), long upload slots (20:07 IST Tue/Thu/Sat, own queue, no
  #Shorts tag), dashboard badges and settings. Two agents: **Scout** (daily 09:37, long topics and
  long-form craft) and **Studio** (Mon/Wed/Fri 14:37, one video end to end). The renderer prints
  percent complete; a long render is about 20 minutes.
- 2026-10-17: Owner approved the Remotion rebuild (M8) after a side-by-side test. First chunk: 8 of
  the last 11 Shorts told one story ("what ₹X becomes in N years") in different categories, so plans
  now name a `story`; the same story can't repeat within 3 videos, projection stories are capped at
  half of the last 20, and titles can't repeat a shape within 10. Research adds `trending` topics
  (must be taken next, one extra video a day, front of the upload queue) and a 60-day money
  calendar; publish fills a slot only ~4.5 h ahead (new 17:37 IST retry run) so a midday trend gets
  the evening slot; a midday trend run prompt (`generator/prompts/trend_run.md`) is ready. Fixed
  `L-` ids being rejected by ingest's manifest schema and the dashboard media route.
- 2026-10-17 (branch `rebuild/remotion`): cast approved (Rohan, Priya, Sharma, Sikka; IK rig,
  11 expressions, visemes). Long-form pipeline built: `renderer/models/maths.py` computes,
  `renderer/timeline/build.py` fills placeholders, speaks each beat with Kokoro word and phoneme
  timings (lines cached by text) and mixes the audio; Remotion draws `timeline.json` (13 scenes,
  camera, transitions, thumbnail); `renderer/remotion.py` renders in 60 s chunks, muxes, and gates
  liveliness. First sample, `examples/long_story.json` (credit card minimum due, 34 beats, five
  chapters): 4:00, peak −1.0 dB, mean −17.0 dB, liveliness median 1.36, 6.6% still, longest still
  4.0 s (at the limit); 19 min to render locally at concurrency 3. Waiting on owner approval.
- 2026-10-17: Owner liked the sample but found it slow ("flawless at 1.5x"). Long videos now play at
  tempo 1.5: Kokoro speaks at 1.5x and every pause, animation, transition and camera move runs 1.5x
  faster with it (scenes run on a story clock in Remotion). Same length target, so a 4–6 min video
  needs ~850–1,300 words. The sample was not re-rendered.
- 2026-10-17: Owner approved the long-form sample (pace fixed to 1.5x). Long-form automation on the
  branch: `long_story` number check recomputes every figure in closed form (the card's minimum-due
  payoff as a geometric phase plus an annuity phase, matching the month-by-month simulation to 1e-9);
  `check_script` validates a script without speaking it (`generator.run figures` for reviewers);
  Studio writes `long_story` scripts and renders in the background, resuming from finished chunks;
  `render.json` carries YouTube chapters; `scripts/setup-cloud.sh` prepares a routine session
  (voice, npm packages, headless Chrome, ffmpeg); `remotion.yml` CI. Studio stays on hold until the
  branch is merged and the routine environment runs the setup script.
- 2026-10-17: Phase 4 started (branch). `short_story`: the same story pipeline in 1080×1920 at tempo 1.3
  (Pillow Shorts run 1.35). Word-by-word captions built in Python from the written line, so figures
  show as on screen (₹60,000) timed by the words that speak them; drawn outside the camera at 0.6 of
  the height. Vertical layouts for statement, split, calendar and the end card (Shorts sizes, 44 px+).
  `examples/short_story.json` (39 s) checked as stills only; registered for render and number check,
  not offered to the planner until the owner approves Shorts samples.
- 2026-10-17: Owner liked the first Remotion Short and dropped per-format approval; asked for no
  on-screen captions (voice is enough; caption data kept for YouTube subtitles). `short_story` is
  wired into the Shorts routine behind `config/renderer.json` (`{"short": "remotion"}` switches Shorts;
  Pillow Shorts drop out except `money_news`; deleting the file rolls back). Writer contract with five
  story recipes; routine prompt runs `setup-cloud.sh` and renders in the background. Fixed: first
  frame shows the hook, Rohan's height in vertical reveals, the calendar smear. The switch file is
  not created yet (owner's call).
- 2026-10-17: Owner: no engine switch, no old engine. Removed the Pillow engine (`renderer/cli.py`,
  drawing modules, the six Pillow templates and their examples and tests) and the voiceover A/B test;
  every video is a voiced Remotion storyboard: `short_story` and `long_story`. News moved to sourced
  `facts` (`{fact1}`) shown by a new `headline` scene with its source line. Guard invariants now
  check `remotion/` design rules, the end card and the liveliness gate. Prompts (writer, planner,
  fact reviewer, routine, recipe builder, improver, research, scout, policy), CLAUDE.md, README and
  the renderer guide rewritten for the single engine. Projection stories capped at a quarter.
- 2026-10-17: Layout gate: stills rendered with a probe log every visible text box (glyph box after
  camera and animation, effective font size); `renderer/gates.py` fails text under the format's minimum,
  in the bottom zone or off the frame. First run found the chart legend cropped by the camera push and
  the long chart's axis title in the bottom margin (fixed); all three examples now pass. Event-day flow:
  research writes `improvement/events/<date>-<slug>.json` the night before, `generator/prompts/event_day.md`
  ships the announced figure into the 12:37 slot (needs a one-off routine per event). QA reviewer
  prompt updated for storyboards (`[scene]` problems go to the owner).
- 2026-10-17: Growth-loop review (design ~60%, working ~25%) and fixes: the dead voiceover A/B closed;
  stale agent instructions fixed, with a test that every path they name exists; A/B variants travel
  script → timeline → render.json → manifest again (empty since Remotion); the improver may change
  `remotion/src` behind `flag(tl, id)` (layout probe locked); Scout's long-video items routed to the
  improver; evaluator judges per format, look/sound changes on % viewed, ranks story, title shape and
  upload hour; monthly review agent + Approve/Decline proposals on Notifications; `market.yml` and the
  `market-data` branch; `channel/profile.md` and the new-channel guide. Found: research page fetches
  fail (cloud network), the 16 Oct auditor run was refused for usage.
- 2026-10-18: Channel goes global (owner): English-speaking viewers anywhere, India about one video in
  five; the name and the cast stay. Scripts carry a `currency` (USD default; GBP, EUR,
  INR for a country's story): Money formatting in Python and Remotion (parity tested), the voice reads
  dollars/pounds/euros and millions, maths, facts and the number check follow it; plans must name
  one. Profile, prompts, research, Scout, Studio and the market searches rewritten for a global
  audience; `examples/short_story_usd.json`. Old rupee scripts unchanged.
- 2026-10-23 **Global first.** "Why billionaires never sell their stock" got 1,121 views; local Shorts
  26-349. Every plan and feed topic has `topic.reach` (`global`: USD, anyone in the world can relate;
  `local`: one country, needs an occasion within two weeks or a 1M+ local reference). At most one local
  Short a day and 4 in any 11 (`generator/reach.py`, check-plan). New formats `billionaire_question`
  and `money_scale`, global references added; unused feed topics cleared and reseeded (8 of 10 Shorts
  and 3 of 3 long topics global); market scan on global queries.
- 2026-10-26 **Depth and a picture that follows the words.** Shorts stalled at ~1.1K views, losing
  most viewers right after the hook. Now 45–75 s on a story spine (promise by 6 s, levels with a
  climbing number, a turn, the payoff; `generator/story.py`), `build` beats made of each video's own
  drawn props whose actions fire on the words (`remotion/src/studio/build.tsx`, `draw.tsx`,
  `worlds.tsx`, `hud.tsx`), coded Hook/Turn/Payoff per video, and gates for visual gaps, literal
  match and prop reuse. Reference remake: v-remake-billionaires (47 s, picture changes 5.5 per 10 s
  vs 1.8, motion 9.6). Length setting 45–75 s in the database.
- 2026-10-29 **Fewer retries, one researched long thumbnail.** The last 33 videos took up to twelve
  failed steps each (147 of ~200 render failures were words off the frame). Labels and tags are now
  drawn after the camera, clamped and fitted (`studio/labels.tsx`, `design/fit.ts`); the devices fit
  their words and decorative props drop their lettering; the HUD counter gives way on its own; actors
  and multiplied rows stay inside the frame; titles and descriptions take `{placeholders}`; ids may hold
  digits; a maths entry's inputs are readable (`@home.amount`); errors list the valid keys. New:
  `generator.run lint <id>` (every check without voice or pixels, ~20 s), `generator.run failures` (what
  failed lately, grouped, with the fix) and `generator/prompts/checklist.md`. Long videos get one
  thumbnail, coded per video (`videos/<id>/Thumb.tsx`, kit `studio/thumb.tsx`) from the topic's most
  viewed thumbnails, which the market job searches weekly per open topic (`thumb-refs.json`;
  `python -m renderer.thumbs refs <id>`); Test & Compare variants are gone. Length settings now
  35–50 s and 400–600 s (owner, dashboard); docs read the settings.
- 2026-10-30 **Best video first, and the owner's voice in the loop.** Views stall at ~1.1K: our own
  daily numbers show YouTube pushes several Shorts at once and Shorts die on no-upload days too, so
  frequency isn't the cause, but the owner runs a one-week test (Mon 2 – Sun 8 Nov): one Short every
  48 hours at 19:07 IST, 2 made a day. New: `shortEveryDays` and `dailyVideoTarget` settings; the
  editor step ranks the ready Shorts (`generator/editor.py`, `generator/prompts/editor.md`,
  `improvement/editor/ranking.json` → queue order); the owner picks, reorders, marks stale (status
  `rejected`) and leaves feedback on the dashboard (Queue, video page, Feedback page); feedback reaches
  the routine (`state.owner_feedback`), the editor, research and the improver, which answers every
  note (`improvement/feedback-acks.json`). Review on Sun 8 Nov.
- 2026-11-02 **The board: rooms, cards and real facts.** The 48-hour test ended early (owner): 3 Shorts
  made and 2 auto-uploaded a day (12:37, 19:07 IST), one long video a week (Studio Wed, out Sat),
  Scout Mon/Thu. After a frame-by-frame study of The Curious Plot (`improvement/style-study/2026-11-02-the-curious-plot.md`)
  and four owner-reviewed demo takes (`v-remake-salary`, local): the `board` scene (questions in a
  room, answers on labelled cards: documents, sums, terms, chips, charts, things that turn into and
  feed each other), sentence subtitles with the speaker's name, story checks (a question every 12 s,
  one sentence and a new picture per beat, labelled cards, no hedges or warm-ups), clause coverage
  ≥ 90%, the mute review, sourced facts in every video (`rate` maths, `year` facts), shapes
  `question-chain`, `ladder`, `true-history`, rotating looks, quieter music dropping before reveals,
  Shorts 60–90 s. The travelling-money motion and the pulsing cinematic bed are adopted for every Short.
- 2026-11-11: **Full review after one month** (`docs/plans/2026-11-11-review.md`). 14 subscribers, 50
  Shorts with ~13,500 views, 4 long videos with 25. Findings: no Short ever passed YouTube's first
  test (~1,200 views); Studio shows 55–76% of people shown a Short swipe away, the October hits
  included; strategy changed every few days (Shorts length 10 times in 22 days); the 48-hour variant
  verdicts were noise; nine routines on one Pro plan starved the video run (six days with no video);
  ~160 checks failed 27% of steps. Side by side with MoneyTalk (518 subscribers, 20–80K views a Short)
  and The Curious Plot, the gap is the title and the first three seconds, not the animation.
  Changed: a 14-day fixed run (variant system frozen, Shorts A/B tests paused, every Short at the
  October voice pace with one narrator); the hook states the fact with the name and the figure instead
  of "You think X? It isn't."; style checks became notes (`renderer/advice.py`); the one-explaining-voice
  rules removed; trap and which-one-are-you formats back for one Short in three; captions moved above
  YouTube's bottom overlay; "$500M" instead of "$500.0M"; one upload category; no "india" tag.
  Review on 2026-11-26 on stayed to watch (engaged ÷ views).
- [x] Settings for the fixed run (2026-11-11): 2 Shorts a day at 12:37 and 19:07 IST, `longPerWeek` 0, the
  dashboard, monthly, scout and studio agents off, `maxActiveExperiments` 0
- [x] Routines (2026-11-11): research 22:17, auditor 22:02 and improver 22:33 IST nightly (improver: fixes
  only, `agents/policy.md`), the dashboard agent Sundays 23:00 IST; scout and studio stay paused
- [x] New banner uploaded (`assets/channel/banner-global-v2.png`)
- 2026-11-12: **The weekly loop replaces the 14-day freeze** (owner: the automation must judge and
  improve itself, weekly, without reviews). One Shorts challenger at a time judged by code on pooled
  stayed to watch or held after the hook; the improver applies verdicts and starts the next from
  `improvement/cycle/backlog.json`; the auditor's weekly animation tally; three openings per Short with
  a fresh judge; long videos back at 3–4 minutes; 3 Shorts a day; the October voice pace adopted.
  Cycle 1 (from 13 Nov): the real person's photo or the company's logo in the first frame.
  The 26 Nov review routine is disabled.
- 2026-11-12: Watched our best Shorts frame by frame with the owner: the first frame named nobody, the
  real story came at 5 s, the examples were made up ("an illustrative billionaire"), reaction-face
  close-ups, textbook payoffs. Now: no invented examples (hard rule), no reaction shots and a shareable
  payoff (notes + QA), `generator/prompts/lessons.md`, and the **reviewer** agent (Tue and Fri) that
  repeats this review on new videos and keeps the lessons current.
- 2026-11-13: The owner watched a Short remade in flat 2D, directed shot by shot (a place for
  every line, the cast acting, the figure on a thing in the place, a moving camera, changes on words),
  and said "I absolutely loved this… now new videos are made like this… also fix in long video same
  thing". Every new Short and long video is now directed 2D (M9): director step, flat kit, checks, prompts.
- 2026-11-23: The owner deleted the first finance channel and a dive-kit channel from the platform (Delete
  channel on the Channels page → `delete-channel.yml` purges rows, release videos and the folder; their
  routines disable themselves). The default channel became `geography-maps-geopolitical-mysteries`
  (since 2026-12-29 `how-tech-and-ai-actually-work-chips-ai-p`);
  CLAUDE.md is the platform's brief, each channel's strategy lives in `channels/<slug>/`.
- 2026-12-10: 3D look upgrade, owner-applied to every 3D video (no weekly-loop test): ambient occlusion,
  soft PCSS and contact shadows, a richer code-made studio light, AgX colour with a per-channel grade
  (`remotion/src/three/grade.ts`), lens fringe and seeded grain, depth of field on by default, surface wear on
  every kit material (`materials.ts`) and bevelled boxes (`Bevel.tsx`). Stills render about 2.5-3x slower on
  software WebGL; watch the first cloud runs' render times (How Tech Works, Disaster Desk, Kaise Chalta Hai).
- 2026-12-21: **Testing and judging of Shorts formats is over** (owner: make only what viewers already prefer). Every
  active channel's `research/formats.json` is now `strict` (as Kaise Chalta Hai since 2026-12-18): no weekly-loop
  challenger (geo-figures-as-quantity-2, tech-figure-close-first and im-claim-hook-2 stopped without a verdict), no
  category verdicts, no early stop (`earlyStopOverride` on each kept format), no new formats; only the owner changes
  the mix. Final Shorts per 14: geography `what_if_world` 6, `map_experiment` 4, `maps_through_time` 4; How Tech
  `machine_works` 8 (revived), `tech_icons` 6; Naksha Bharat `size_battle` 5, `india_and_world` 5, `what_if_swap` 4
  (changed by the owner the same evening to `every_state` 4 pop-only, `what_if_swap` 3, `india_and_world` 3,
  `borders_strategy` 2, `size_battle` 2, after a live YouTube demand check and the first Instagram day);
  Kaise Chalta Hai `how_it_works` 7, `famous_inside` 5, `film_vs_real` 2; every other format 0. The same evening (owner,
  live YouTube demand check) geography went to `maps_through_time` 5, `what_if_world` 4, `map_experiment` 3,
  `every_continent` 1, `flag_lookalikes` 1; How Tech to `machine_works` 8, `tech_icons` 4, `gadget_inside` 2; Kaise
  Chalta Hai to `how_it_works` 6, `famous_inside` 5, `defence_inside` 2, `film_vs_real` 1. Paused channels and
  long videos unchanged.
- 2026-12-21: **Long videos reset** (owner; How Tech longs 0.7–1.6% click-through, geography 2.2–4.0% and 26–45% left at
  30 s, views only from related videos and subscribers). Geography and How Tech make 2 a week (Tue/Sat, Wed/Sat; was 3).
  Geography alternates `long_elimination` and `long_world_rule` (`long_map_history` dropped; the long stop pause is off,
  kills stay); How Tech alternates the new `long_famous_machine` with `inside_when_you` on visible moving things
  (`how_ai_works`, `how_network_works` retired for long). Cover rule (the named thing big, 2–4 plain words that answer the
  title, no riddle words, bright on contrast) and first-30-seconds rule in the long_story README, Studio, Scout, QA, the
  checklist and both channels' recipes; Studio asks the owner to link each new long from 2–3 Shorts on its subject.
- 2026-12-24: **Long videos back to 3 a week** on geography and How Tech (owner). Geography out Tue/Thu/Sat 04:37, Studio
  Mon/Wed/Fri 09:35; How Tech out Mon/Wed/Sat 19:37, Studio Sun/Tue/Fri 08:50 (dashboard settings and both Studio routines
  changed). The 21 Dec cover, first-30-second and format rules stay. Scout keeps two usable topics per long format.
- 2026-12-22: **Database egress cut from about 156 to about 65 MB a day** (owner's limit: 80 MB a day; free plan 5 GB a
  month). Measured on a copy of the database with a byte counter, times the real runs of 14-21 Dec. Every agent merge
  started Ingest's full export (9.3 MB, 9-12 a day: more than half); it is a light run now (0.6 MB). KB a run: publish 347 to
  19, stats 3,335 to 37, watchdog 107 to 16, snapshot 43 to 15, facebook 88 to 21. The jobs count their egress (`RepoDoc`
  `egress`), the watchdog warns, Ingest's full export has a brake. Open: the dashboard's home page (3.7 MB a load), Data
  audit (8.6 MB a day), Ingest's exports and light runs, and Stats deep, which GitHub has cut off at its 20-minute limit on
  every run since at least 5 Dec.
- 2026-12-23: **Topics judged on YouTube and Facebook together; research shortlists before it picks.** A review of every
  Short of 29 Nov to 20 Dec: 21-37% flopped (under half the channel's median), the reference video's views did not predict
  ours (rank correlation -0.28 to +0.18), and two never-shown Shorts drove the learning (Longwa, 3 views, gave Naksha
  Bharat's border topics the full +1.5; Siachen, 34 views, put Kaise Chalta Hai's defence topics at -1.5; now +0.61).
  Built: Reel numbers in the full export (`fb*` keys), `generator/results.py` (one result per video, not-shown rule), read by
  the topic score, topic fit, the editor and early stop; research's nightly post-mortem, shortlist of twelve, five-question
  card and prediction (`generator/shortlist.py`). Open: the export's query has not run on the real database yet; Facebook
  counts per channel only from 5 shown Reels; `FB_MIN_SHOWN` 150 is uncalibrated; viewer search terms reach the repo for
  Geography and How Tech only, comments for no channel; judge the flop rate and research's hit rate around 2027-01-06.
