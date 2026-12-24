# Facebook image posts and Stories (owner, 2026-12-18)

**One image post (a single picture, never an album) and one image Story (the `fact`) a day** on each Page in
`config/facebook.json`, next to the Reels (owner, 2026-12-24; from 18 Dec it was 2 posts and 3 Stories, which is why ids
and times still have five places: `state` asks for the post at the Page's first time, or its second when the first has
passed, in the format furthest behind, and for Story 4). **Images only: no
video, no video clips, no video screenshots.** All 4 Pages go live together. Nobody reviews a post before it goes out,
so the checks below are the review.

## What a post must be
- One idea, clear in 2 seconds on a phone; a reason to share it (surprise, pride, "I never knew that").
- A real question people can answer. Never "comment YES", "share if you agree", "tag a friend" (engagement bait).
- Art made new for it on the channel's kit. Photo-real 3D or a finished map, not a slide with text.
- Every fact sourced (official or reputable page, opened that day); the source in the foot. Figures copied unchanged
  from the source or computed by code from sourced inputs. Can't be sourced → another idea.
- KCH and Naksha Bharat: words in simple Hindi, Devanagari. A Billion Switches and The Why Atlas: English.
- Naksha Bharat and any map showing India: India's official map only (`flat/india.tsx`). No party politics, no state
  insulted, no religion or caste.
- KCH: real Indian infrastructure and landmarks only (owner, 2026-12-18).

## Formats (role → formats)
| Page (slug, short code) | post 1 | post 2 |
|---|---|---|
| kaise-chalta-hai (`kch`) | `cutaway` a big Indian structure cut open | `why_built` why it is built like this |
| india-maps (`nb`) | `rank_map` a map ranking every state | `guess_place` guess the state or district |
| how-tech-and-ai-actually-work-chips-ai-p (`abs`) | `cutaway` an everyday machine cut open | `part_for` what is this part for? |
| geography-maps-geopolitical-mysteries (`wa`) | `size_map` a surprising size or border map | `map_puzzle` a map puzzle |

Stories, every Page: `quiz` (picture, question, 3 choices), `fact` ("did you know"), `answer` (that day's quiz answered).
A quiz post (`guess_place`, `map_puzzle`, `part_for`) puts its answer in the caption after three blank lines, never on
the picture.

## The social day
Social day D runs from 09:00 IST on D to 08:59 on D+1. `config/facebook.json` `pages.<slug>.social`:
`{ "posts": { "enabled": true, "times": ["09:00","16:00"] }, "stories": { "enabled": true, "quiz": "10:00", "fact": "14:00", "answer": "21:00" } }`.
A time before 09:00 belongs to the next calendar date. Times (IST):
kch posts 09:00 16:00, quiz 10:00, fact 14:00, answer 21:00 · nb 09:30 17:00, 10:30, 14:00, 21:30 ·
abs 18:30 22:30, 19:30, 08:30, 04:30 · wa 18:30 03:30, 19:30, 00:00, 07:30.
One cloud run a day (14:37 IST) makes social day D+1 for all pages.

## Contract
- **Item id** `S-<YYYYMMDD of D>-<code>-<n>`: n 1, 2 the posts; 3 quiz, 4 fact, 5 answer.
- **Art** `remotion/src/social/items/<id>.tsx`, default export `SocialItem` (`src/social/kit.tsx`); drawn by
  `cd remotion && npx tsx scripts/social.ts --items <ids> --out <dir>` → `<id>-<slide>.jpg` + `report.json`. Post 1080×1350,
  Story 1080×1920. Item files older than 30 days are deleted by the daily run.
- **Day file** `channels/<slug>/social/<YYYY-MM-DD of D>.json`:
```json
{ "version": 1, "channel": "<slug>", "day": "2026-12-19", "release": "social-2026-12-19",
  "items": [ { "id": "S-20261219-kch-1", "kind": "post", "format": "cutaway", "slot": "2026-12-19 09:00",
    "title": "short internal title", "topic": "few words for the repeat check", "caption": "full caption with hashtags (posts; empty for Stories)",
    "alt": "what the picture shows", "images": ["S-20261219-kch-1-1.jpg"],
    "facts": [ { "claim": "…", "value": "…", "source": "…", "url": "https://…", "checked": "2026-12-18" } ],
    "quizOf": "S-20261219-kch-3", "score": { "surprise": 9, "clarity": 9, "share": 8, "mean": 8.7 }, "passed": true } ] }
```
  `quizOf` only on `answer`. An item that isn't `passed: true` is never published. `slot` is the IST date and time.
- **Images** are assets of one GitHub release per day, tag `social-<YYYY-MM-DD>` (all pages), never committed.
- **Database** `SocialPost` (id = item id, channelId, kind, format, title, caption, slot, fbId, permalink, postedAt, tries,
  error) and `SocialStat` (postId, at, reach, views, reactions, comments, shares, clicks; null where refused).
- **Publishing** `workers/social.ts` in `facebook.yml` (hourly, after the Reels): reads the day files in the checkout, posts due slots
  (3 h catch-up; `answer` only if its quiz went out), 3 tries, an alert on failure. One photo → `/photos`; album → unpublished
  photos + `/feed` `attached_media`; Story → unpublished photo + `/photo_stories`. The Reels step must never fail because of it.
- **Off switch** per Page for posts and for Stories: `Channel.settings.socialPosts` / `socialStories` (default true) on the dashboard's
  Facebook page, and `enabled` in the config. Off in either = nothing goes out. A paused channel posts nothing.
- **Stats** `workers/social-stats.ts`; mirrored to `channels/<slug>/metrics/social.json`:
  `{ "at": iso, "posts": [ { "id","kind","format","title","postedAt","reach","views","reactions","comments","shares","clicks","at48h": {…same numbers} } ] }`.
- **Weekly choice** `generator/social.py weights`: after 4+ posts of a format older than 48 h, the share of each format moves toward
  the best by shares, then reach (weight 0.5 to 2). KCH stays on its two infrastructure formats.
