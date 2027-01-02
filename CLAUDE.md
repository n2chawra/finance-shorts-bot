# Faceless Video Platform

Automated pipeline that makes unique, narrated, motion-graphics videos for several YouTube channels
and uploads them: **Shorts** (vertical) and **long videos** (landscape). Each channel has its own
niche, recipe, look, voice and schedule; the platform (planner → writer → checks → director → render →
QA → ship → upload → stats → self-improving agents) is shared. A dashboard shows everything.

Owner: Naishadh (full-stack, Next.js/TypeScript/Node/Python). Prefers direct, concise communication.
Read `PLAN.md` for milestones and current status. Update its checkboxes as work lands.

## Channels

Every channel lives in `channels/<slug>/` and is listed in `config/channels.json` (written by ingest
from the `Channel` table; `status` setup, review, active, paused or deleting). Code reads channel paths through
`generator/channels.py` and `workers/lib/channels.ts`; every `python -m generator.run` command takes
`--channel <slug>`. The **default channel** is `how-tech-and-ai-actually-work-chips-ai-p`.

| Slug | Channel | Look (`channel.json` → `look`) |
|---|---|---|
| `how-tech-and-ai-actually-work-chips-ai-p` | How Tech Works | 3D studio explainer (`look.engine: three`, `remotion/src/three/`) |
| `built-like-that` | Built Like That | giant American structures, 3D daylight kit, with characters (`look.engine: three`) |

What belongs to one channel is in its folder, not in this file:

- `channel.json`: language, voices, currency, numbers mode (`finance` | `simple` | `none`), disclaimer,
  `stories` (true or declared fiction), look, sound, upload category, length (`python -m generator.pack show <slug>`).
- `profile.md`: who it's for, what it covers and never covers, where facts come from, its field's rules.
  Every agent reads it first.
- `prompts/recipe.md`: the **champion recipe** (topic kinds, the first second, length and pace, the
  look, the ending). Where a shared prompt (`generator/prompts/*.md`, `agents/*.md`, template READMEs)
  gives a default, the channel's recipe and pack win. `prompts/lessons.md` and `prompts/studied.md`
  are its lessons from its own and studied videos.
- Settings (Shorts a day, upload times, long videos a week and days, length, pauses) are per channel on
  the dashboard (`Channel.settings`, mirrored into `config/channels.json`); `config/settings.json` holds
  the platform defaults.
- Also: `research/` (formats, shapes, topic feed), `longform/`, `cycle/` (weekly loop), `videos/`,
  `history/`, `metrics/`, `analysis/`, `notifications/`, `feedback-acks/`, `market.json`, `experiments.json`.

**Adding a channel**: the `/new-channel` skill (`.claude/skills/new-channel/`, `docs/guide/13-new-channel.md`,
`docs/plans/multi-channel.md`): verdict → research → build the pack → samples → owner review → Launch →
routines. **Deleting a channel** (owner, 2026-11-23): Channels page → Delete → `POST /api/channels/[id]/delete`
sets status `deleting`; `.github/workflows/delete-channel.yml` (`workers/delete-channel.ts`) purges its
database rows, release videos and repo folder, and the channel's routines disable themselves at their
next run. Two earlier channels were removed this way on 2026-11-23, and Naksha Bharat (`india-maps`), Craze & Crash and Disaster Desk on
2026-12-26; their drawing kits (`remotion/src/doc/`, `remotion/src/disaster/`, `flat/india.tsx`) stay, as active channels use parts of them.

---

## Hard constraints (every channel)

- **The weekly loop** (owner, 2026-11-12). Each channel's Shorts improve themselves one tested change
  a week, with no owner review (`agents/policy.md` "The weekly loop", `agents/improver.md`):
  - **Off on every active channel since 2026-12-21** (owner: testing and judging are over). Each one's
    `research/formats.json` is `strict` (`scripts/guard.py` `_strict`; Kaise Chalta Hai since 2026-12-18): no
    challenger runs, no category verdict moves the mix, no early stop (`earlyStopOverride` on every kept format),
    no new format; only the owner changes the mix. The machinery below stays for a future restart.
  - One champion recipe (`prompts/recipe.md`), at most one Shorts challenger per channel
    (`scripts/guard.py`); half the Shorts get it. Challengers come from `channels/<slug>/cycle/backlog.json`
    (research, the auditor, studies and the owner's notes feed it); cycles alternate a first-second
    test and a look test.
  - **Judged by code** (`CHANNEL=<slug> python -m improvement.evaluate`): stayed to watch pooled per
    side (engaged views ÷ views) for the first second, title, topic and story; held after the hook for
    look, motion and sound. Kept at +5 points with 80% confidence, reverted at −5, from 8 Shorts a
    side within 7 days (extended once). Never judged on views alone. The improver applies the verdict,
    folds a kept one into the recipe, starts the next and logs the change in `channels/<slug>/changes.json`.
  - **The picture is read from where viewers leave**: the auditor ties each drop to the picture on
    screen (`analysis/pictures.json`), retires the worst look and queues a look challenger.
  - **Lessons**: the reviewer (`agents/reviewer.md`) watches recent Shorts frame by frame next to their
    drop points and writes each mistake that cost viewers into `prompts/lessons.md`; the writer follows
    it and QA enforces it.
  - **Study**: the owner pastes YouTube links on the dashboard's Study page; `study.yml`
    (`workers/study.ts`, Gemini free tier, `GEMINI_API_KEY`) turns them and ours into shot sheets
    (`workers/lib/sheets.ts`), writes techniques to `prompts/studied.md` and queues the biggest look
    difference as a challenger. Technique only: never their words, characters or art.
  - **Categories** (owner, 2026-12-08): on a channel whose formats carry `mix`, each format is judged too
    (`improvement/categories.py` → `analysis/categories.json`): keep, kill or extend after 4 Shorts at least 3 days old (owner, 2026-12-14); the
    improver retires killed formats and moves their mix. Off since 2026-12-21 (strict channels).
  - **Escalation**: three cycles under 45% stayed to watch, the next test is a format change; six, one
    owner notification (change niche or stop).
- **True stories** (owner, 2026-11-12). A channel whose `stories` is `true` tells sourced facts about
  real, named people, places, businesses or events: no invented example, no reaction shots, a payoff
  that is the story's most surprising fact (`generator/story.py`). A fiction channel says so in its
  disclaimer.
- **Directed shots** (owner, 2026-11-13). Every beat of every new Short and long video (a long video's
  `end` card aside) is `"scene": "directed"` (or the channel's engine: `"doc"` for `look.engine: doc`):
  a **place built for that line**, **something happening in it**, **the figure on a thing in that
  place** (a sign, a label, a screen; never a headline card), a **camera that moves** (at least three
  shot sizes) and **every change on a spoken word**, ending on a loop into the first frame. The
  **director** (`generator/prompts/director.md`, after the writer and the fact review) gives each beat
  its `params` (component, place, camera, moments, things, fig) and codes it in
  `remotion/src/videos/<id>/` on the channel's kit (`remotion/src/flat/` by default; `three/`, `doc/`,
  `disaster/`). Figures come from `params.fig` placeholders; the code check fails a figure typed into a
  file (`renderer/remotion.py`), the build fails a directed beat without params, the craft gates read
  its places, sizes and moments. A channel drawn on a kit adds the pieces a topic needs during the video
  run, additively (`generator/prompts/routine.md`), so a missing piece never fails a video. The older
  shot, build and board scenes stay only so old videos re-render.
- **Voiceover only from the offline voice engines** in `renderer/engine/` (owner, 2026-12-09): Kokoro
  (`voice.py`, Apache-2.0, `scripts/setup-voice.sh`) for every channel and every cast voice, and Indic
  Parler-TTS (`parler.py`, AI4Bharat, Apache-2.0, speaker Rohit, `scripts/setup-parler.sh`) for the Hindi
  channels (`kaise-chalta-hai`; narrator `"parler:Rohit"`), its word timings from the
  vakyansh wav2vec2 Hindi aligner (`align.py`, MIT). Model files are never committed. Each channel names its narrators in
  `channel.json` (one Shorts narrator; long videos may rotate). Numbers are spoken as words and only
  from code placeholders. No recorded, cloned or online voices. Every video is voiced, with captions of
  every word from the voice timings (`remotion/src/fx/captions.tsx`).
- **Every number on screen is computed by code**, never typed by an LLM. The one exception is a
  **sourced fact** (a script's `facts`): a figure published by an official or reputable source, put in
  the topic feed by research with its URL, copied unchanged into the script (the number check compares
  them; a calculation starting from one names it, e.g. `"facts": {"amount": 1}`), shown with
  "Data: <source> · <month>", and confirmed by the fact reviewer on the source page or, when that page
  can't be reached, by web search (the official source's own result, or two independent reputable
  outlets agreeing on value, unit and date). Otherwise the video fails. A failed video never ends a
  generation run; the run moves on.
- **All audio is synthesized in code** (music + SFX; each channel's beds and effects in
  `channel.json` → `sound`). No downloaded music, no copyrighted assets.
- **Real photos and logos** (owner, 2026-11-11): only freely licensed files from Wikimedia Commons
  (public domain, CC0, CC BY, CC BY-SA; never NC/ND, a search-engine image, a stock photo or a frame of
  another channel's video), fetched by `python -m generator.images fetch` into `remotion/public/real/`
  with author and licence in `credits.json`, cut out of their background, shown as a photo head on a
  cartoon body (a real person never speaks) or a die-cut sticker (`remotion/src/studio/photo.tsx`), and
  credited in the description at ship. Licensed stock footage for the doc kit comes only through
  `generator/media/` with its licence recorded. The renderer itself never uses the network.
- **Every video must be unique.** YouTube demonetizes repetitive, mass-produced content. The variety
  rules below are mandatory, and only ever get stricter.
- **Demand first**: every video tells a format people already watch in the millions in that niche
  (`channels/<slug>/research/formats.json`, `generator/formats.py`), named in the plan's `story` with a
  reference video in `demand`, arranged in a shape from `research/shapes.json` (`generator/shapes.py`).
  News is never a reason to make a video on its own. **Crowded stories rank lower, never blocked** (owner, 2026-11-28;
  reworked 2026-12-03): demand proves the format, not that the story is still open; `saturation.yml`
  (`workers/saturation.ts`, nightly 02:17 IST) counts each open topic's same-story videos of the last 7 and 30 days,
  their views and how many beat their channel's subscribers into `channels/<slug>/research/saturation.json`.
  `generator/saturation.py` turns that into the topic score's `crowd` part, weighed against the channel's own median
  views: a told story whose copies still beat us is demand, a burst of copies with few views sinks. A plan on a
  crowded story sets `topic.angle_vs_crowd` (check-plan); history keeps the crowd so our results can be read by it.
- **Categories** (owner, 2026-12-08). A channel's `research/formats.json` may give each format a `mix` (Shorts
  per 14), a `length` ([min, max] s, over the channel's length setting), a `group` and `rules`; the planner
  takes the most-behind format from `state.formats_due` (`generator/formats.py`), with group caps over the last
  14 Shorts: war at most 3, trial at most 1. **Final mixes** (owner, 2026-12-21; every active channel strict, only
  the owner changes them; every other format `mix` 0): (all reset the same evening after a live YouTube demand check)
  How Tech `machine_works` 8, `tech_icons` 4 (chips first),
  `gadget_inside` 2 (mechanical parts only); Kaise Chalta Hai `how_it_works` 6,
  `famous_inside` 5 (landmarks and famous Indian brand factories), `defence_inside` 2 (inside view only), `film_vs_real` 1. A plan on a war, empire or disputed place sets `topic.conflict` (and `topic.claims`, each side sourced) and is
  checked for neutrality by the fact reviewer; the war rules live in the channel's `profile.md`.
  **A slot is never lost to the mix or the feed** (owner, 2026-12-23): the mix only holds a slot for a format whose topic
  passes every other rule now (`generator/run.py` `stories_now`), else an over-quota format fills it; `state.next_up` dry-runs
  the next 6 videos, research closes its `gap` at night and a video run fills an empty feed itself instead of stopping.
  `mixSince` counts only Shorts from a date; `earlyStop` pauses a format whose first 3 Shorts since then all
  stay under 700 views at 48 h (owner: "I don't want my views to go down"); `earlyStopOverride` on a format resumes it
  (set on every kept format since 2026-12-21).
- **A topic is judged on YouTube and Facebook together** (owner, 2026-12-23: "my Shorts are doing good on Facebook, so
  judging from just YouTube would hurt"). Ingest's full export writes each Short's Reel numbers into `metrics/videos.json`
  (`fb*` keys, `workers/lib/facebook-export.ts`); `generator/results.py` turns both into one result per video: each platform
  against the channel's own median there, weighed by its share of the last 14 days' views (Facebook counts from 5 shown
  Reels; before that a channel is read as YouTube only). A flop is weak on every platform that showed it, a hit is strong
  on either, and a video under 150 views or plays was **not shown**: no result, and never a lesson on stayed to watch.
  The topic score, topic fit, the editor's ranking, early stop and research read this result
  (`python -m generator.results --channel <slug>`). `channel.json` `topics.reach` makes topic fit learn from views,
  `topics.shownOnly` drops not-shown Shorts from that too (Kaise Chalta Hai).
- **The Reel judge** (owner, 2026-12-25; `generator/reeljudge.py`, `channel.json` `topics.reelJudge`: every channel since 2026-12-30). These Pages are judged on Facebook alone against fixed bars (stuck under 3,000 plays, moving, breakout from
  20,000 since 2026-12-31, was 5,000; the pass bar was 1,000 until 2026-12-30, when 21 of the last 24 Reels cleared it; first read at 24 h, final at 48 h), because 7 of 28 Reels brought 97% of the plays and the Page's median called the stuck
  ones normal. Topics carry a **kind** ("huge structure against nature", `research/topic-kinds.json`): 3 stuck in a row rest a kind 30 days,
  then one try. Of 14 Shorts 8 come from proven kinds, 4 are relatives of a Reel that took off, 2 are new bets; under 10 judged
  Reels every kind takes turns. `state.reel_judge.next` is what to plan (check-plan enforces its top 3) and **replaces the formats' quotas there**: the owner
  let the system move the mix on these Pages (formats with `mix` 0 stay closed, variety rules stay). Ingest runs it every 6 h into
  `metrics/reel-judge.json` (dashboard, Facebook page); kinds change at most once a day; Sunday's summary is a notification. The nightly
  reviewer (`agents/reel_reviewer.md`, inside the research run) scores open topics; it ranks and never drops one (blind test: good at picking winners, not losers).
  **Only a take-off wins** (owner, 2026-12-31): a kind is proven and scored by how often its Reels pass 20,000 (3,000 only rests kinds, and stands in on a
  Page where nothing took off yet), then by the views they usually get (15K beats 5K and 8K); a relative is one of a Reel that took off; a topic reviewed under 5 waits while a better one can be told. The Overview shows the next 2 topics.
- **Research shortlists, then chooses** (owner, 2026-12-23; `agents/research.md` 0a and 2b step 3, `generator/shortlist.py`):
  each night a post-mortem of its own topics on both platforms (one line per hit and flop in `research/topic-lessons.md`),
  then twelve candidate subjects (siblings of our hits, small-channel breakouts, what viewers search for), the same
  five-question `card` on each, a `predicted` flop, normal or hit, and only the best three kept (more only for a
  `next_up` gap or a feed under 14 open topics; the bar never drops). `python -m generator.shortlist check` must pass;
  `scorecard` shows its predictions against the verdicts.
- **Never a gap.** Each channel makes its `dailyVideoTarget` Shorts a day and every ready one goes out
  in its upload slots; one long video per slot on its long days. Each format fills from its own queue,
  so a missing long video never costs a Short its slot. A long topic never needs one of our Shorts
  (`from_short` is optional; `scripts/guard.py` keeps a views gate out).
- **Best video first**: the **editor** step (`generator/prompts/editor.md`, `python -m generator.run rank`)
  ranks every ready Short into `channels/<slug>/editor/ranking.json`; ingest turns it into the queue
  order. The owner can pick, reorder, mark stale (status `rejected`) and leave **feedback** on a video
  or a channel (`Feedback` table → `channels/<slug>/metrics/feedback.json`). Every agent whose lane can
  fix a note answers it (`agents/policy.md`, `python -m generator.feedback --agent <name>`) in
  `channels/<slug>/feedback-acks/<agent>.json`.
- **Backlog cap**: generation keeps going to a backlog of at most **30 ready videos** per channel; when
  full, a run does recipe work instead.
- **Disclaimer**: every description carries the channel's disclaimer (`channel.json`), checked by
  check-plan. It is not drawn in the video (owner, 2026-11-20). Long videos keep the end card.
- **Variant system off** (`config/arms.json` → `frozen`); style checks are notes (`renderer/advice.py`).
  Captions end 340 px above a Short's bottom edge; one upload category per channel; no country tag on
  global videos.
- **Claude Code routines on a Claude Pro plan** (subscription usage, no API key). Keep runs lean. Never
  enable paid usage credits.

## Architecture

```
Claude Code routines (cloud, per channel: a video run makes the day's Shorts in one session;
                      a spare run makes up any shortfall; Scout + Studio make long videos)
  └─ planner → story editor (angle) → writer → number check → story editor (script) → fact review → director → stills → animator → QA review → render
  └─ commits channels/<slug>/videos/<id>/manifest.json + thumbnail.png
  └─ uploads video.mp4 as a GitHub Release asset (tag: video-<id>)
        │
        ▼
GitHub repo (handoff point; sessions never hold DB or YouTube credentials)
        │
        ▼
GitHub Actions (cron)
  ├─ ingest.yml   on push/release + every 6h   new manifests → Postgres (status: queued)
  ├─ publish.yml  hourly       fills each channel's slots from its queue → YouTube (private + publishAt)
  ├─ stats.yml    every 3h YouTube Analytics → VideoStat, retention + drop points
  ├─ stats-deep.yml daily  per video only (owner, 2026-12-25): traffic, searches, countries, devices, impressions/CTR, comments
  ├─ watchdog.yml hourly   public-counter snapshot → LiveSnapshot, alerts
  ├─ study.yml, market.yml, niche-scan.yml, data-audit.yml, agent-merge.yml
  └─ delete-channel.yml    purges a channel the owner deleted
        │
        ▼
Postgres (Supabase free tier) ◄── Next.js dashboard (Netlify)
```

Start zero-server (GitHub Actions + Netlify + free Postgres). Keep the worker code portable so it can
move to a VPS with BullMQ/Redis if free tiers get in the way.

**Routine times** follow the Pro plan's 5-hour usage windows (IST; `workers/lib/schedule.ts`): window A
23:00–04:00 holds non-critical work (auditor 23:00, research); the main video run at 04:07 opens window
B, followed by improver 06:17 and dashboard 07:37; the spare video run at 09:07 opens window C. **Owner's start times since 2026-12-26** (every Short ready by 09:00;
the routines at claude.ai are the truth): How Tech 20:00, Kaise Chalta Hai 21:45, How Your House Works 01:30 (since 2026-12-28), Why Planes Do That 19:00 (since 2026-12-30); auditor
21:02, improver 21:15, dashboard 22:00. Never move a Shorts run into the morning or afternoon (owner, 2026-12-28). A channel's video run starts its lead before every Short slot it
feeds (2 h; 6 h for a 3D channel): How Tech uploads at 03:37 and 07:37 (US evening, owner 2026-12-03), so its run is
at 20:00. A new
channel's routines come from `cd workers && npm run routines -- --add <slug>`; the Launch review refuses
a channel that doesn't fit. Routines of a paused channel exit in seconds; those of a deleted channel
disable themselves.

## Self-improving agents (`agents/`, `improvement/`)

Shared agents (auditor, improver, dashboard, monthly) work on every active or paused channel in turn
(`CHANNEL=<slug>`); per-channel agents (research, reviewer, scout, studio) work for the channel their
prompt names.

- **auditor** (21:02): compares the dashboard's numbers with YouTube and the database
  (`data-audit.yml` → `channels/<slug>/metrics/data-audit.json`), fixes data and code bugs, one refactor
  a night, writes a verdict per video (video page) into `channels/<slug>/analysis/`, runs the weekly
  picture tally. No channel analysis since the YouTube analytics pages were removed (owner, 2026-12-25).
- **research** (nightly, per channel): topic post-mortem, a shortlist of twelve with three kept, demand scan from `market.yml`'s `market-data` and the niche scan;
  reports, the topic feed and challengers, never code.
- **improver** (06:17): applies weekly-loop verdicts and kept changes, fixes recurring failures, changes
  scenes, kits, camera and design in `remotion/src` behind flags.
- **reviewer** (once a week, per channel): lessons from our own Shorts; its top lesson, beat 2, is a code rule
  (`renderer/craft.py` `second_beat_problems`, owner 2026-12-10).
- **dashboard** (Sundays): bug hunt and smoke tests.
- **scout** and **studio** (per channel with long videos): long topics, then the week's long videos.
- **monthly** (`agents/monthly.md`): off unless the owner turns it on.

Agents only push `agent/<name>/<date>[/<slug>]` branches; `.github/workflows/agent-merge.yml` merges them
only if `scripts/guard.py` (path allow-lists, hard-rule invariants, size/daily limits) and the tests pass.
They report to `improvement/activity/` (dashboard Agents page) and raise owner-only problems in
`channels/<slug>/notifications/`. Rules: `agents/policy.md`. Never weaken the guard, the policy or the
evaluator's rules to let an agent change through.

**Research routes every finding** (`research/README.md` in each channel): `video` → the topic feed
`research/topics.json` (the planner's `state.topic_feed`; a usable `breaking` topic first, a topic with
`facts` told as news); `adopt` → the improver applies it; `experiment` → the weekly loop; `template` → a
new format; `owner` → notifications.

## Facebook posts and Stories

(Owner, 2026-12-18; contract in `docs/plans/facebook-posts.md`.) Each Page in `config/facebook.json` gets **one image post (a single
picture) and one image Story (the fact) a day** next to its Reels (owner, 2026-12-24; was 2 and 3), **images only**. One cloud run (14:37 IST, `generator/prompts/social_run.md`) makes the
next social day (09:00 to 08:59 IST) for every Page: ideas → a fresh reviewer (`social_reviewer.md`: facts opened, score at least 7, no part under 6; owner 2026-12-21) → art in
`remotion/src/social/items/` → the reviewer on the finished pictures → `python -m generator.social
<state|check|publish|weights|prune>`. A slot without a strong idea stays empty. The run works side by side
(owner, 2026-12-24: it took 60 to 85 minutes, aim 30): one idea reviewer a Page, one art subagent an item, each picture reviewed as it lands,
`scripts/social.ts` builds only the items asked for; `state --day <today>` marks slots that can't be posted any more `late`. `publish` puts the images on Release `social-<day>`
(from a cloud session through a `social/<day>/…` branch and `release-social.yml`) and commits `channels/<slug>/social/<day>.json`; `workers/social.ts` posts what is
`passed`. Agents never edit these files (`scripts/guard.py`).

**Reach on Facebook** (owner, 2026-12-25; our Reels got about 1 share per 5,000 plays): every Short from 2026-12-26 speaks a line that
names who in the viewer's life it is about (`share` in the script) and never asks for a share, tag, like or comment, which Meta
demotes (`generator/sendable.py`, checked by check-plan and number-check). A Reel's caption opens on the description's first line,
the plain question people search, above the title (`workers/lib/facebook.ts` `searchFirst`).

**Facebook analytics** (owner, 2026-12-25; the dashboard's Analytics page): `workers/facebook-stats.ts` also stores each Page's numbers per
US Pacific day (`FacebookPageDay`, 90 days back on the first reading), where its followers live (`FacebookAudience`, countries and cities, newest
reading with a week-earlier count; none under about 100 followers) and each Reel's views by followers and by others (`workers/lib/facebook-page.ts`).
Facebook refuses viewers' country, age, gender and traffic source; `facebook-probe.yml` with `audience` ticked asks again.

**Facebook-only channel** (owner, 2026-12-24; `how-your-house-works` since 2026-12-26: American houses cut open, flat 2D, 2 Shorts a day; Body Opened Up, the first one, was deleted 2026-12-29): `Channel.settings.facebookOnly` true. It launches from any setup
stage without samples or YouTube, YouTube jobs skip it, `workers/facebook.ts` posts its queue at its Page's times (up to 13 h late; 3 h on a Page with two slots, so a new video never fills last evening's slot at night)
and marks the video `published`, and its results are Facebook's alone. `videoRunTime` ("19:00") fixes its video run, `reviewer: false` drops the reviewer.

**Why Planes Do That** (`why-planes-do-that`; owner, 2026-12-30): Facebook only, two 3D Reels a day, aircraft alone, run "like someone else doing it, not knowing
about A Billion Switches at all": `channel.json` `independent: true` leaves it out of the cross-channel duplicate check on both sides (`generator/crosschannel.py`), its
look, voice, topics and Reel judge are its own; only what A Billion Switches had learned about hooks, story and animation went into its first recipe. Run 19:00, Reels 07:00 and 22:30.

**Room first** (owner, 2026-12-29: "technical visualization rather than interestingly visual"; How Your House Works kept 96-99% at 3 s, 39-55% at 10 s).
Frame 0 is the room, yard or street as people see it with the odd thing at human size; the wall opens on a word by 5 s (`"reveal": true`); every beat names
`params.view` (`lived`, `cut`, `under`, `part`); from 10 s at least four places, each with its own light; the harm is in a `lived` beat, large, a person acting;
no "?", stamps, floating arrows or gauges; soil only in `under` beats; scripts tell one night in one house, then why. Before any beat is coded a fresh reviewer
scores six panels (`generator/prompts/storyboard_reviewer.md`, `generator/storyboard.py`, `python -m generator.run storyboard <id>`; mean 7, none under 6, 3 rounds).
Gates (`renderer/craft.py` `lived_problems`) count from `channel.json` `lived.since` (20261230: the owner approved the look from the pilot stills); pieces in `remotion/src/flat/home/`, the rest of that kit is the
improver's (`research/proposals.json`). A journey, not a lesson: four layers in turn (real world, hidden world, movement, close-up), never a line the picture can't show;
topics from three pillars (hidden systems, everyday machines, the network that feeds the house).

**Built Like That** (`built-like-that`; owner, 2027-01-01): giant American structures told through people, for US viewers. Facebook only, one Short a day: run 23:15,
out at 06:00 IST. A topic passes only on "I've been there" and "that's my
family"; fear is never the main reason. Since 2 Jan 2027 (owner, after the first Reel: 32% reached 3 s, and a third of those left as Dave was introduced):
the hook is the viewer's family + the structure by name + something that feels wrong; about 60% structure, 40% story, with one real explanation (what, why, without it);
nobody is introduced; 55 s stays (`structureMix` and `hookOpensOnFamily` in `channel.json`, `generator/story_review.py`). Dave, Ray and other **invented people** are
allowed there alone (`channel.json` `characters.invented`, `generator/pack.py` `invented_people`; the disclaimer says so); every fact stays sourced.

**The Why Atlas is closed** (owner, 2026-12-29): the channel, its data and its Facebook Page are deleted; its YouTube channel stays as it is. `dailyVideoTarget` 0
still pauses a channel's Shorts (`generator/run.py`), and a long with 1,000+ Facebook plays is never killed by the long stop rule (`minFacebookPlays`).

**A Billion Switches makes no long videos** (owner, 2026-12-30, to save credits; best average watch 43 s): `longPerWeek` 0, its Scout and Studio routines off.

**Long videos** (owner, 2026-12-24): a Page with `long: true` in `config/facebook.json` (A Billion Switches)
gets each long video as soon as it is ready, whatever its YouTube status: `facebook-long.yml` every hour (`workers/facebook-long-due.ts`
lists what is due from the last 14 days, `workers/facebook-long.ts` posts it with its cover; three tries, then it stops).

## Two formats

Every video has a `format`. The frame and its layout rules come from a `Frame`
(`renderer/engine/canvas.py`): `SHORT` is 1080×1920 with the Shorts safe zone; `LONG` is 1920×1080,
smaller minimum text, slower voice. Camera, music, voice, layout checks, number checks and variety rules
are shared.

**One engine: Remotion.** Python owns every number, the timing and the sound; Remotion only draws. A
script is a **storyboard**: beats, each with a scene, a spoken line, named events the picture reacts
to, and the camera. `renderer/timeline/build.py` computes the `maths`, speaks each beat with Kokoro (Parler on the Hindi channels)
(word and phoneme timings), mixes music + SFX + voice and writes `timeline.json`; `remotion/` draws it
(`renderer/remotion.py` renders, muxes and gates).

| | Shorts | Long-form |
|---|---|---|
| Made by | the channel's video routine | the **Studio** agent (`agents/studio.md`) |
| Topics from | the research agent's feed | the **Scout** agent's feed (`agents/scout.md`) |
| Template | `short_story` (1080×1920) | `long_story` (1920×1080, chapters) |
| Length / pace | the channel's length setting and recipe | the channel's long length setting |
| Ids | `v-YYYYMMDD-NN` (blocks per channel, `config/id-blocks.json`) | `L-YYYYMMDD-NN` |
| State | `python -m generator.run state --channel <slug>` | `... state --format long --channel <slug>` |

**Promo Shorts** (owner, 2026-11-25; Disaster Desk used it until 2026-11-29, no channel now): a channel with `channel.json` `cadence.promoOnly` makes every
Short a promo of one of its long videos (`cadence.promoShortPerLong`, 2 there): `state.promo.targets`, the plan's
`promo_of` and the long's `topic.feed_id` (`generator/promo.py`, checked by check-plan); the publisher sends a promo
only once its long is on YouTube, newest long first, with the long's link in the description, and asks the owner to
set the related video in Studio (`workers/lib/publishing.ts` `pickPromo`).

Three gates fail the render: **layout** (every visible text box, measured in the rendered stills by
`remotion/src/fx/probe.tsx`: at least the format's minimum size, clear of the bottom zone, inside the
frame), a long beat whose narration fills under 55% of its length, and **liveliness**
(`renderer/gates.py`: median frame change ≥ 1.2, under 15% still samples, no 4-second stretch with
nothing moving; a channel may tighten the gap in `channel.json` → `motion.maxGapSec`). The craft gates
(`renderer/craft.py`) fail empty frames, repeated pictures, one shot size or one place.

## Repo layout

```
apps/dashboard/          Next.js 15, App Router, TypeScript strict, Prisma, TanStack Query, Radix UI, Motion
workers/                 Node/TS scripts run by GitHub Actions: ingest, publish, stats, watchdog, study, delete-channel
renderer/                Python 3.12: numbers, timing and sound for the videos
  engine/                audio + music synth, Kokoro and Parler voices + aligner, money formatting, maths, style
  models/maths.py        named calculations
  timeline/build.py      storyboard script → timeline.json + audio.wav; check_script validates
  templates/<name>/      README.md: the writer's contract (short_story, long_story)
  remotion.py, gates.py  render with Remotion in chunks, mux, contact sheet, liveliness gate
remotion/                Remotion 4 + React: design rules, kits, cast, scenes, camera, compositions
  src/flat/              the flat 2D kit (directed beats)
  src/three/, src/doc/, src/disaster/   the 3D, documentary and disaster kits
  src/videos/<id>/       each video's own beat code
channels/<slug>/         one folder per channel (see Channels)
config/                  channels.json, settings.json, arms.json, id-blocks.json, channel-layout.json
generator/               routine-side logic: state, packs, history, variety rules, validation, number checks
  prompts/               planner, writer, fact reviewer, director, QA reviewer, editor, recipe builder
agents/                  the self-improving agents' prompts and policy
improvement/             evaluator, activity, merge log
assets/fonts/            Poppins (OFL)
.github/workflows/       ingest, publish, stats, watchdog, study, market, agent-merge, delete-channel …
```

## Database (Prisma, Postgres + pgvector)

- `Channel`: id (the folder slug), name, status, settings (jsonb, over the platform `Setting` rows),
  youtubeChannelId, refreshTokenEnc (encrypted), connectedAt
- `Template`: id, name, version, weight, enabled, lastUsedAt, createdAt
- `Topic`: id, channelId, category, title, embedding (vector), createdAt
- `Video`: id, channelId, templateId, topicId, status, script (jsonb), style (jsonb), fileUrl,
  thumbnailUrl, durationSec, title, description, tags[], queuePosition, createdAt
- `QaCheck`: id, videoId, checker (number_check | fact_review | qa_review), passed, notes (jsonb)
- `Upload`: id, videoId (unique), youtubeId, publishAt, state (pending | uploaded | scheduled |
  published | failed), error, attempts
- `VideoStat`, `Breakdown` (per video), `Comment`, `LiveSnapshot`, `Feedback`; `ChannelDay` and `Upload.launch` are no
  longer written (owner, 2026-12-25)
- `AgentRun`: id, videoId?, agent, status, log (jsonb), startedAt, finishedAt, routineSessionUrl
- `Setting`: platform-wide key/value (backlog cap, alert prefs, `templateWork`). Routines have no DB
  access, so ingest writes settings and backlog counts to `config/settings.json` and `config/channels.json`.

**Egress: no day over 80 MB** (owner, 2026-12-22). Supabase's free plan bills every byte the database sends (5 GB a
month; past it the database stops answering). The work of 21 Dec sent 180 MB; since the fix it sends about 67 MB. Most of
what is left: Ingest's scheduled exports (5-9 MB each) and light runs (0.6 MB each), the dashboard's home page (3.7 MB a
load) and Data audit (8.6 MB a day). When you change a query:
- Name the columns (`select`); on a write `select: { id: true }`, or Prisma sends the whole row back. Sum, count and
  compare in SQL, one batched statement instead of one per row, `settings->'x'` instead of a whole JSON column.
- A worker takes its client only from `newPrisma()` (`workers/lib/db.ts`): it adds what the database sent to the `RepoDoc`
  row `egress` (`{day: {job: [bytes, runs]}}`, UTC days), and the job's log ends with `database egress: N KB`. Not counted
  yet: the dashboard, Stats deep and Data audit (about 30 MB a day). From 45 MB counted in a day the watchdog tells the
  owner which jobs caused it; from 50 MB Ingest's full export waits for the next day (`workers/lib/egress.ts`).
- Ingest exports every video's numbers only on its 6-hourly schedule, or by hand with `full` ticked; never after a push, a
  release or an agent merge (that was the leak: 9 MB, ten times a day).

Video status flow:
`planned → scripted → verified → rendered → qa_passed → queued → scheduled → published`
Any step can go to `failed` (with reason). `failed` videos are never uploaded.

## Generation run (what each video routine does, `generator/prompts/routine.md`)

**Every run makes its full number of Shorts** (owner, 2026-12-26): `state` counts what this run shipped (`run_started`), never what the
day already has; only a pause or a full backlog stops it. The spare and trend runs pass `--day` to count the day.

**Two Shorts at once** (owner, 2026-12-23; `routine.md` 1b): a run keeps two videos in work, video 1 in front and
video 2 in every wait (reviewers, animator, voice, renders); video 1 ships first. `state.in_work` and `check-plan` count
a plan in work as told (`generator/run.py` `in_work`), so the second plan obeys the variety rules against the first.
Heavy jobs (`voice`, `render`, `strips`, `models`) take turns on the machine by a lock (`generator/turns.py`). Inside
one video the fact review runs beside the voice and the coding, and a 3D Short's models start after the angle pick,
one builder per model.

1. **Read state** (`python -m generator.run state --channel <slug>`): history, backlog, settings, topic
   feed, owner feedback, lessons. Backlog full → recipe work (step T) and stop.
2. **Planner (agent)**: topic + format + shape that pass the variety rules → `plan.json`; `check-plan`.
3. **Writer (agent)**: the storyboard `script.json` from the template's README and the channel's recipe.
   Numbers are inputs, not results.
4. **Number check (code)**: computes every displayed figure; rejects hard-coded results. Max 2
   rewrites, then failed.
4b. **Story editor (separate agent, every Short; owner, 2026-12-16)**: `generator/prompts/story_editor.md`. At plan
   time the planner drafts three angles (`angles.json`) and a fresh story editor picks the strongest; after the
   number check a fresh one scores the script 1-10 on hook, angle, insight, stakes, surprise, curiosity and specific
   (never the "school report": the Soviet Short that compared sizes instead of telling what would change), rewrites
   the weak beats (sourced facts from the web allowed, added to the feed topic) and re-scores, until the mean is at
   least 8 (at most 3 rounds; 7+ ships with its score, under 7 the video fails and the topic returns to the feed).
   Writes `story.json` (`generator/story_review.py`); the fact review can't pass a Short from 2026-12-17 without it;
   the score goes in the manifest and on the dashboard. It thinks per topic and audience, not by category rules, and
   keeps `prompts/story-lessons.md`, which the reviewer checks weekly against real stayed-to-watch.
   **Told as one story** (owner, 2026-12-24: "one-liners put together"): Shorts dated from 2026-12-25 also need `flow`
   in story.json (read aloud in one go: one thread, lines that need the line before, sentences running over two beats,
   mixed lengths, one teaser; at least 8 or another round) and `"flow": 1` in the script, which makes the voice pause by
   the sense (`renderer/timeline/build.py` `voiced`: a sentence over several beats is one take, a short breath before a
   connective, the full pause only at a turn). Scripts without it are timed as before.
5. **Fact review (separate agent, fresh context)**: checks every claim and sourced fact, the field's
   rules, tone and disclaimer.
5b. **Director (agent)**: every beat becomes a directed shot on the channel's kit, then `lint`.
6. **Stills (code)**: `python -m generator.run render <id> --preview` → voice + timeline, contact sheet,
   thumbnail, layout and length gates. Fast by design (2026-12-22): `run voice <id>` speaks the lines while the beats are
   coded; the render stops at the first failed gate (timeline, then empty frames, then layout) before drawing more; a
   software-GL 3D video's stills and final render are shared equally between 3 processes; unchanged pictures are reused.
6b. **Animator (separate agent, every Short; owner, 2026-12-11)**: `generator/prompts/animator.md`. Watches every
   beat as a dense strip (`python -m generator.run strips <id>`: ~4 fps per beat plus code motion flags for camera
   jumps, zoom count, frozen stretches, crowding and things that pop in and never move), scores each beat 1–10
   against the owner's animation notes, reworks the weakest (4 a round; kit pieces too) until the mean score is at least 7.5 (at most 6 rounds; owner 2026-12-12), writes
   `animation.json` and records `animator`. QA can't pass a Short without it; the score goes in the manifest and
   on the dashboard. Animation alone never fails a video.
   **Kaise Chalta Hai follows the same rule** (owner, 2026-12-30; its no-round-limit rule of 22 Dec used too many credits).
   Its models still come first (`channel.json` `models`, `generator/models.py`, `generator/prompts/model_reviewer.md`): built
   with real detail, drawn from six sides and scored above 7 by a fresh reviewer before any still renders.
7. **QA review (separate agent)** on the stills: contact sheet + audio levels + lessons. Rejects overlaps, cut-off or
   tiny text, empty scenes, unreadable contrast, a repeated lesson, length outside the settings. Every fix goes
   back to step 6. **Then the full render** (`render <id>`, mp4 + motion gate): it refuses until QA has passed the
   stills of exactly this script and beat code (owner, 2026-11-25), and ship refuses a script changed after QA.
8. **Ship**: manifest (title, description with the disclaimer and photo credits, hashtags, style,
   template, topic), history, commit to `main`, mp4 as a Release asset. Every step is logged as an
   AgentRun entry in the manifest.

**T. Recipe work** (backlog full, or every ~5th run): add or improve a story recipe in a template's
README with a checked example (`generator/prompts/template_builder.md`), limited by
`templateWork.maxPerDay` (default 1) and `templateWork.maxTemplates` (default 10). Video runs don't
change shared scene code (kit pieces aside, above); the improver may, behind flags. With
`generationPaused` a run does nothing.

Code steps: `python -m generator.run <state|check-plan|number-check|figures|record|render|ship|fail> --channel <slug>`;
agent steps follow `generator/prompts/*.md`.

## Variety rules (enforced in `generator/variety.py`, not just prompted)

- Each plan's `story` is a demand-proven format of the channel; the same format may follow itself on every channel
  (owner, 2026-12-31: "if one format is working we keep pushing that").
- Same topic category not in the last 3 videos; near-duplicate topics not within 60 days (word-overlap
  cosine > 0.6 until embeddings are used).
- Rotate per video: palette or look, hook style, music (key, tempo, genre from the channel's beds), SFX
  set, end CTA.
- Titles and descriptions must not reuse an opening phrase from the last 20 videos; neither the title
  nor the topic title repeats a **shape** from the last 3 (numbers and subject removed).
- The same story kind not in the last 3 videos.
- **Trends**: a `trending` feed topic is offered first, earns one extra video past the daily target and
  jumps the upload queue (manifest `priority`); `generator/prompts/trend_run.md`.

## Render engine conventions

- Shorts 1080×1920, long 1920×1080, 30 fps, H.264 + AAC, peak audio around −1 dB, mean around −18 dB.
  A beat lasts as long as its spoken line; the whole video plays at its format's tempo.
- The first frame hooks. A new picture every 3–5 s (Shorts), 3–6 s (long).
- Text: Shorts min 44 px, never within 120 px of the bottom edge, away from the right-edge buttons
  (`remotion/src/design/frame.ts`). Money in the script's `currency` with international grouping and
  K/M/B, rupees with lakh and crore (`renderer/engine/formatting.py` `Money`, `remotion/src/fmt/inr.ts`).
- Deterministic: same script + seed → same video.
- `python -m renderer.remotion <timeline.json> --out <dir> --stills-only` renders a contact sheet for QA.

## Secrets (GitHub Actions secrets, never committed, never given to routines)

`DATABASE_URL`, `YT_CLIENT_ID`, `YT_CLIENT_SECRET`, `YT_REFRESH_TOKEN`, `TELEGRAM_BOT_TOKEN`,
`TELEGRAM_CHAT_ID`, `GEMINI_API_KEY`. Each channel's own YouTube refresh token is stored encrypted in
`Channel.refreshTokenEnc` (Connect YouTube on the Channels page; key derived from `SESSION_SECRET`). The dashboard's env
vars live in Netlify: `DATABASE_URL`, `DIRECT_URL`, `DASHBOARD_PASSWORD`, `SESSION_SECRET`,
`GITHUB_TOKEN` (read-only), `GITHUB_REPOSITORY`, `YT_API_KEY`, `GITHUB_ACTIONS_TOKEN` (Actions read and
write: starts Publish on "Upload now" and from `apps/dashboard/netlify/functions/publish-heartbeat.mts`
when Publish hasn't run for 65 minutes, because GitHub's cron drops runs on busy days). The Google OAuth
consent screen must be in **Production** status, otherwise refresh tokens expire after 7 days.

## YouTube API facts

- Three daily buckets per project, reset at midnight Pacific: **Video Uploads** 100 calls
  (`videos.insert`), **Search Queries** 100 calls (`search.list`), **Queries** 10,000 units for
  everything else (`thumbnails.set` 50, lists 1). The quota keeper (`workers/lib/quota.ts`) counts each
  and stops uploads at 95 (`YT_QUOTA_UPLOADS`, `YT_QUOTA_SEARCHES`, `YT_QUOTA_UNITS`). All channels share
  the project's quota.
- Unverified API projects upload as private only.
- Schedule by uploading with `privacyStatus: private` + `publishAt` (ISO 8601).
- Shorts: vertical/square, up to 3 min.

## Coding conventions

- TypeScript strict, Zod for every external payload (manifests, YouTube responses).
- Python: type hints, no global state in templates.
- Small commits with clear messages. Tests for variety rules, number checks and money formatting.
- Watchdog alerts on Telegram: failed run, failed upload, backlog < 5, token errors.
