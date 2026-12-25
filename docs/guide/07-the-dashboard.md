# 7. The dashboard

*What each page shows and does. Live at https://courageous-granita-bb8b51.netlify.app (password
protected). Code: [`apps/dashboard/`](../../apps/dashboard).*

## Getting around

- **Sidebar** grouped by job: *Every channel* (All Facebook pages), *Pipeline*
  (Overview, Queue, Calendar, Videos), *Insights* (Analytics, Categories, Study), *Autopilot* (Agents,
  Notifications, Feedback), *Configure* (Channels, Settings). Collapse it to icons with the panel button.
  On a phone, the ☰ button opens it as a slide-out menu.
- **Top bar**: where you are, plus the **Live** indicator (green pulsing dot, "updated 12s ago").
- **Command palette**: `Ctrl K` (or `⌘ K`, or `/`): jump to any page, find a video by title or id,
  pause/resume uploads or generation, switch theme, sign out.
- **Keyboard**: `G` then a letter jumps to a page: `G O` Overview, `G Q` Queue, `G C` Calendar,
  `G V` Videos, `G A` Analytics, `G S` Settings.
- **Theme**: light, dark or match system (bottom of the sidebar).
- **Live data**: every page refetches every 30 s while the tab is visible, and right after any
  action you take.

## Pages

The YouTube analytics pages (All channels, Scorecard, Analytics' YouTube view, Long videos, Growth loop)
were removed on 2026-12-25 (owner); their old links redirect.

### Overview
Only **made today** against the daily target, **backlog** against its cap, the **next upload** with a live
countdown, **daily output** (14 day-blocks, coloured by whether the target was met) and what each **agent**
did last night.

### Queue
The upload order. Drag rows (desktop) or use the arrows; the ⋯ menu has *Open*, *Upload now*,
*Skip to end* and *Delete*. Shows the date each video would go out, and the uploads on/off switch.

### Calendar
Facebook only: the Reels, long videos, image posts and Stories posted each day with their plays and likes,
the Page's coming slots, and the month's and each week's totals.

### Videos
Every video the routines made. Tabs by status with counts, search (title, topic, id), filters by
template and topic. Click a row to open it.

### Video page
- **Download** the mp4, **Mark as uploaded** (paste the YouTube link; can be added later), and
  the ⋯ menu (Upload now, Skip, Delete).
- **YouTube details** tab: title, description (copy includes hashtags), tags (copy for the Tags
  box or as hashtags) with character counts, and the settings to pick in Studio.
- **Performance** tab: live views, likes, comments; watch % and subscribers; views per day.
- **Checks & run** tab: number check, fact review and QA notes; the run timeline; the contact
  sheet QA reviewed.
- **Script** tab: the inputs the code computes from, and the on-screen text in order.

### Analytics
The channel's Facebook Page, in tabs, over 7, 28 or 90 days. **Overview**: views, reach, watch time and new followers against the
days before, over time. **Reels**: every Reel in a table that sorts by any column, with search and filters. **Audience**: followers by
country and city, and views by followers and by everyone else. **What works** and **Posts & Stories**. Facebook gives no viewers'
country, age, gender or traffic source. **All Facebook pages** shows every Page side by side.

### Categories
The channel's fixed mix: how many of every 14 Shorts each category gets.

A video's Performance tab adds its retention curve over its own key frames with the steepest drops
pinned to the line being spoken, its first 48 hours by hour against typical, sources, countries,
searches, devices, comments and the AI verdict.

### Settings
Generation (pause, backlog cap, template runs per day, maximum templates), uploads (pause, upload
time), video rules (length range, disclaimer), Telegram alert preferences. A bar appears when you
have unsaved changes. Workers read these on every run; routines get them via
`config/settings.json` on the next ingest.

## How it's built

| Piece | Choice |
|---|---|
| Framework | Next.js 15 (App Router), React 19, TypeScript strict |
| Data fetching | TanStack Query: 30 s polling, refetch on focus, cache invalidation after every write |
| UI | Tailwind CSS 4 with design tokens (light and dark), Radix UI primitives (dialogs, menus, tabs, switches, sliders, tooltips, toasts), `cmdk` command palette, Motion animations, Lucide icons, Geist font |
| Charts | Hand-written SVG: area chart with crosshair tooltip, sparkline, day tracker |
| Validation | Zod on every API payload, both ways |
| Database | Prisma over the `pg` driver (one network round trip per query) with JOIN-loaded relations |
| Auth | Single owner password (`DASHBOARD_PASSWORD`), HMAC-signed session cookie (`SESSION_SECRET`), checked in middleware for every page and API route |
| Media | `/api/media/<id>/<kind>` serves thumbnails and contact sheets from the repo and redirects video requests to a short-lived GitHub Release URL |
| Hosting | Netlify (functions in us-east-2), builds only when `apps/dashboard` changes |
| Sample mode | Without `DATABASE_URL` it runs on built-in sample data (handy for local UI work) |

### API routes

| Route | Does |
|---|---|
| `GET /api/overview` | counts, backlog, generation mode, next upload |
| `GET /api/queue` · `PATCH /api/queue/order` | queue and reorder |
| `GET /api/videos?status&template&category&q` · `GET /api/videos/<id>` | list and detail |
| `POST /api/videos/<id>/<skip\|delete\|upload-now>` | queue actions |
| `POST /api/videos/<id>/manual-upload` | mark uploaded by hand `{ youtubeId, publishedAt }` |
| `GET/PATCH /api/templates`, `GET /api/runs`, `GET /api/facebook`, `GET /api/calendar`, `GET/PATCH /api/settings` | the rest |
| `POST/DELETE /api/login` | sign in / out |
| `GET /api/health` | public, data-free: server region and one database round trip in ms |
