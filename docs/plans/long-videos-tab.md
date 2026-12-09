# Long videos tab (`/long`)

Owner, 2026-12-09: "a dedicated tab for long videos, with all the important analytics (total views,
impressions …), detailed and eye pleasing." Design mockup (two artboards, illustrative numbers):
https://claude.ai/artifact/LmGHYhzAAENssDEx1PiLcG

## Why a separate page

`/analytics` already has a Shorts/Long switch, but it is built around Shorts: the hook is 3 s, the
funnel starts at the Shorts feed, realtime and breakouts mix both formats. Long videos are judged on
different things: **impressions and click-through** (they live or die on the thumbnail and title),
**watch time** (the only thing that counts toward monetization), **retention by chapter**, traffic
from suggested and browse, TV viewers, and the long stop rule in `research/formats.json`. One page that
answers "are the long videos working, and what do I fix?" at a glance.

## Where it lives

- Route `apps/dashboard/src/app/long/page.tsx`, nav item **Long videos** in the Insights group after
  Analytics (`components/nav-items.ts`, icon `MonitorPlay`, shortcut `g m`).
- Follows the channel switcher like every other page. A channel with `longPerWeek` 0 and no long
  video ever shows one empty state ("This channel doesn't make long videos yet", link to Settings).
- Header: title, freshness line (YouTube Analytics through, reach report through, live counters age),
  range control **7 d · 28 d · 90 d · 365 d · Lifetime** (Lifetime is new; the API maps it to all days).
  Range and tab are kept in the URL (`?tab=reach&range=28`), as on Analytics.
- Six tabs: **Overview · Videos · Retention · Reach · Audience · Pipeline**.

## Overview tab

1. **Headline cards** (six `HeroStat`s with sparkline and change against the previous period):
   Views · Watch hours · Impressions · Click-through rate · Average view duration (with average %
   viewed under it) · Subscribers net (gained and lost under it). CTR shows the long median as context.
2. **Chips row** (`MiniStat`): long videos out in range, median views per video, engaged views %,
   likes per 1K views, comments, shares, playlist adds.
3. **Over time** (2/3 width): area chart with a metric switch (views, watch hours, impressions, CTR,
   subscribers), dashed previous-period line, and a dot on every long-video publish day whose hover
   shows the thumbnail, title and its first-7-day views.
4. **Road to monetization** (1/3): two rings, public watch hours (of 4,000 in the last 365 days) and
   subscribers (of 1,000), the date we cross at the last 28 days' pace, and how many hours came from
   long videos vs Shorts outside the feed. Labelled an estimate: YouTube's own figure is in Studio.
5. **Latest long video spotlight**: big 16:9 thumbnail with length, title, verdict badge (hit, okay,
   miss against the long median at 48 h), format chip; four numbers (views, CTR, average view, held
   30 s); the **launch curve** (cumulative views by hour since publish, from `LiveSnapshot`) against our
   typical long launch; the auditor's one-line verdict when there is one.
6. **From impression to subscriber** funnel: impressions → views from impressions (CTR) → still
   watching at 30 s → reached the end → subscribed, each step's rate against the one before.
7. **Best long videos in range**: four poster cards (rank, thumbnail, length, views, CTR, average view).
8. **Long stop rule**: one bar per video counted by `longStop` (first 4 since `since`), 7-day views
   against the 2,000 line, status in words: safe, at risk (two judged, both under), or paused. Reads
   `longStop` from the channel's `research/formats.json` through `lib/channel-pack.ts`.

## Videos tab

Table of every long video (reuse `ContentTable`, long columns): thumbnail + title + format, published,
length, views 7 d, views in range, impressions, CTR, average view duration, average %, held 30 s,
reached end, watch hours, subscribers, likes per 1K, verdict. Green/red heat against the long median
as today. A **Grid** toggle shows the same as cards (thumbnail, mini retention line, views vs median
bar). Filter by long format (`long_elimination`, `long_world_rule`, `long_map_history`). Row opens
`/videos/[id]`.

## Retention tab

1. **Compare retention**: choose up to four videos; curves over our typical long curve; x axis in
   minutes or % of the video; the steepest drop of each marked with its spoken line (`Upload.drops`).
2. **Chapters: who is still here**: for one video (picker, latest by default), a bar per chapter with
   the share still watching at its start and how many it lost. Needs chapter start times (Data work 1).
3. Three numbers: held 30 s (target 70%, as the Analytics page uses), steepest drop time, watched the end card.
4. **Hook and end hold, video by video**: two small trend lines, oldest to newest.
5. **Long formats side by side**: per long format, videos made and median 7-day views, CTR, average %.
   Reuses `whatWorks` grouped by the plan's `story`.

## Reach tab

1. **Shown vs clicked**: scatter of impressions (x) against CTR (y), split at the long medians into
   four labelled corners: working (make more), shown not clicked (fix the thumbnail and title), clicked
   not shown (give it time), neither. Each dot opens its video.
2. **Impressions and CTR over time** (two axes).
3. **Traffic sources** for long videos with share of views and average % per source.
4. **Shorts → long bridge**: long views from `RELATED_VIDEO_SHORTS` and `SHORTS_CONTENT_LINKS`,
   i.e. what our Shorts bring to the long videos.
5. **Search terms**, **Suggested next to**, **End screens** (reuse the `RankList`s, long scope).
6. **Thumbnails by CTR**: thumbnails in a row, best to worst click-through.

## Audience tab

Devices by watch time (TV gets its own colour: it matters far more for long videos), world map and top
countries with average % each, subscribed vs not (share and average %), age and gender, operating
systems. All from the existing `channel:long:<days>` breakdowns.

## Pipeline tab

Next two weeks of long slots (Tue/Thu/Sat from settings) as a strip: ready, in Studio, topic picked,
open. Long backlog against `longBacklogCap`, next long format due (`longRotation`), Scout's open topics
with their reference video views, and long videos that failed lately with the reason.

## Data: what exists, what is new

Already there (no migration): `ChannelDay` with `format = "long"`, `Breakdown` scopes
`channel:long:<7|28|90|365>`, `VideoStat` per video and day (impressions and CTR when the reach report
arrives), `Upload.retention / relRetention / drops / hookHold`, `LiveSnapshot`, `Comment`, the auditor's
`AiVideo` verdicts, `getStudio(range, "long")` in `lib/studio.db.ts`.

New:

1. **Chapter starts.** Ingest copies each long video's chapter titles and start seconds from its
   timeline into a new `Video.chapters Json?` (migration). Chapter retention is computed from the
   stored retention curve; no new YouTube call.
2. **Lifetime range.** `getStudio` takes `"all"`; breakdowns fall back to the 365-day scope (labelled).
3. **Previous period for every headline**, impressions and CTR included (sum of `VideoStat` reach rows).
4. **Launch curves.** Hourly cumulative views from `LiveSnapshot` for the first 72 h of each long video
   (snapshots are kept 7 days, so the curve is stored once on the Upload as `launch Json?` by the
   watchdog at 72 h).
5. **Monetization estimate.** 365-day watch minutes from `ChannelDay` (long + Shorts outside the feed,
   using the `channel:short` traffic share that isn't `SHORTS`), subscribers from the channel's public
   counter (already read by the live counter).
6. **Long stop rule state** computed in the API from `longStop` and the first-7-day views.
7. **Pipeline** from what the Queue and Calendar pages already read (`lib/slots.ts`, `lib/posting-plan.ts`)
   plus `longform/topics.json` through the repo reader.

**Impressions and CTR need the YouTube Reporting API** to be on in the Google Cloud project (the
`stats-deep` worker says it is off). Until then every reach card shows one clear note, "Turn on the
YouTube Reporting API to see impressions and click-through", not zeros.

## API

`GET /api/long?range=28` → `LongStudio` (Zod schema in `lib/long-schema.ts`):
`{ range, totals, previous, daily, publishDays[], ypp, latest, funnel, top[], stopRule, content[],
curves[], chapters, formats[], reach: { scatter[], daily[], traffic[], bridge, search[], suggested[],
endScreens[] }, audience, pipeline, refreshed, missing[] }`. Built on `getStudio(range, "long")`
plus the new pieces; a matching `lib/long.sample.ts` for the sample store and the e2e tests.
TanStack Query, `staleTime` 5 minutes, one request per range; tabs never refetch.

## Look

The dashboard's own design system: `Card`, `HeroStat`, `MiniStat`, `Segmented`, `Tabs`, `Stagger` for
the entrance, category colours `--c1…--c8`, light and dark. Long-video thumbnails are the hero of the
page (16:9, rounded, length pill), numbers in tabular figures, one accent per chart. Every card has a
`Waiting` state that says what will fill it and when. At phone width cards stack, tables scroll in
their box, the tab list scrolls sideways.

## Build order

1. **Page and Overview on existing data** — route, nav, API, schema, sample, headline cards, over
   time, funnel, top videos, latest spotlight (without launch curve). Videos tab.
2. **Retention and Reach** — compare curves, hook/end trends, formats side by side, scatter, traffic,
   bridge, search, suggested, thumbnails by CTR. Audience tab.
3. **New data** — chapters (migration + ingest), launch curves (watchdog), Lifetime range,
   monetization rings, stop-rule card, Pipeline tab.

## Done when

- `/long` shows on every channel; empty and waiting states on a channel with no long videos.
- Every number matches `/analytics` with the Long switch for the same range (one e2e check).
- Works light and dark, at 390 px wide, with keyboard tabs; typecheck, lint, unit tests for the new
  calculations (funnel rates, stop-rule status, chapter loss, monetization pace) and an e2e smoke pass.
