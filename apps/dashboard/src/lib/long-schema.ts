/**
 * The Long videos tab (owner, 2026-12-09; docs/plans/long-videos-tab.md): the payload of /api/long.
 * Long videos only, for the channel in the switcher. Built by lib/long.db.ts (Postgres) or
 * lib/long.sample.ts (no database). Every number here is computed by code from YouTube's data.
 */
import { z } from "zod";

import { AiVideoSchema, ContentRowSchema, DropSchema, SliceSchema, TotalsSchema } from "./studio-schema";

export const LONG_RANGES = ["7", "28", "90", "365", "all"] as const;
export type LongRange = (typeof LONG_RANGES)[number];
export const LONG_TABS = ["overview", "videos", "retention", "reach", "audience", "pipeline"] as const;
export type LongTab = (typeof LONG_TABS)[number];

const Curve = z.array(z.tuple([z.number(), z.number()]));   // [[share of the video 0..1, audienceWatchRatio], ...]

/** One day of the long format's channel totals, with the reach report's impressions and CTR (null until it arrives). */
export const LongDaySchema = z.object({
  day: z.string(), views: z.number(), engagedViews: z.number(), watchMinutes: z.number(), avgViewPct: z.number(), avgViewSec: z.number(),
  likes: z.number(), comments: z.number(), shares: z.number(), subsGained: z.number(), subsLost: z.number(),
  impressions: z.number().nullable(), ctr: z.number().nullable(),
});
export type LongDay = z.infer<typeof LongDaySchema>;

/** A long video's row: the Analytics content row plus what the long page needs. */
export const LongRowSchema = ContentRowSchema.extend({
  story: z.string().nullable(),            // the long format (script.story), e.g. long_elimination
  viewsRange: z.number(),                  // views inside the selected range
  views7: z.number().nullable(),           // views in its first 7 days (null until 7 days old)
  watchHours: z.number(),                  // lifetime
  likesPer1k: z.number().nullable(),
});
export type LongRow = z.infer<typeof LongRowSchema>;

export const LongSchema = z.object({
  range: z.enum(LONG_RANGES),
  hasLong: z.boolean(),                    // false: the channel has never published a long video (empty state)
  totals: TotalsSchema, previous: TotalsSchema.nullable(),   // previous = the same length of time just before (null for "all")
  counts: z.object({ videosOut: z.number(), medianViews: z.number().nullable(), engagedRatio: z.number().nullable(), likesPer1k: z.number().nullable(), playlistAdds: z.number() }),
  daily: z.array(LongDaySchema),
  previousDaily: z.array(LongDaySchema),   // same length as daily, aligned by index (empty for "all")
  publishDays: z.array(z.object({ day: z.string(), videoId: z.string(), title: z.string(), thumbnailUrl: z.string(), views7: z.number().nullable() })),
  medians: z.object({ ctr: z.number().nullable(), avgViewPct: z.number().nullable(), views7: z.number().nullable(), hookHold: z.number().nullable(), endHold: z.number().nullable() }),

  /** YouTube Partner Program progress, an estimate (Studio has the official figure). */
  ypp: z.object({
    watchHours: z.number(), longHours: z.number(), otherHours: z.number(), goalHours: z.number(),
    subscribers: z.number().nullable(), goalSubs: z.number(),
    hoursPerDay: z.number(), subsPerDay: z.number().nullable(),   // the last 28 days' pace
    etaHours: z.string().nullable(), etaSubs: z.string().nullable(),   // ISO day at that pace, null if never or already
  }).nullable(),

  latest: z.object({
    row: LongRowSchema, ageHours: z.number(),
    launch: z.array(z.number()),          // cumulative views at each hour since publish, 0..min(age,72)
    typicalLaunch: z.array(z.number()),   // the median of earlier long videos' launch curves, 0..72
    ai: AiVideoSchema.nullable(),
  }).nullable(),

  funnel: z.object({
    impressions: z.number().nullable(), viewsFromImpressions: z.number().nullable(),   // null until the reach report
    views: z.number(), held30: z.number().nullable(), reachedEnd: z.number().nullable(), subscribed: z.number(),
  }),
  top: z.array(LongRowSchema),             // best 4 by views inside the range

  stopRule: z.object({
    status: z.enum(["safe", "at_risk", "paused", "off"]), override: z.boolean(),
    since: z.string(), first: z.number(), days: z.number(), minViews7d: z.number(),
    videos: z.array(z.object({ videoId: z.string(), title: z.string(), publishAt: z.string(), views: z.number(), views7: z.number().nullable(), judged: z.boolean() })),
    note: z.string(),                      // the status in words
  }).nullable(),                           // null: the channel's formats.json has no longStop

  content: z.array(LongRowSchema),         // every published long video, newest first

  curves: z.array(z.object({ videoId: z.string(), title: z.string(), durationSec: z.number(), curve: Curve, drops: z.array(DropSchema), hookHold: z.number().nullable(), endHold: z.number().nullable() })),
  typicalCurve: Curve,
  chapters: z.array(z.object({
    videoId: z.string(),
    chapters: z.array(z.object({ title: z.string(), startSec: z.number(), startShare: z.number().nullable(), endShare: z.number().nullable() })),
  })),
  formats: z.array(z.object({ story: z.string(), n: z.number(), views7: z.number().nullable(), ctr: z.number().nullable(), avgViewPct: z.number().nullable(), hookHold: z.number().nullable() })),
  holdTrend: z.array(z.object({ videoId: z.string(), title: z.string(), publishAt: z.string(), hookHold: z.number().nullable(), endHold: z.number().nullable() })),

  reach: z.object({
    daily: z.array(z.object({ day: z.string(), impressions: z.number().nullable(), ctr: z.number().nullable() })),
    scatter: z.array(z.object({ videoId: z.string(), title: z.string(), thumbnailUrl: z.string(), impressions: z.number(), ctr: z.number(), views: z.number() })),
    traffic: z.array(SliceSchema), search: z.array(SliceSchema), suggested: z.array(SliceSchema), external: z.array(SliceSchema),
    bridge: z.object({ views: z.number(), share: z.number() }),          // long views from our Shorts (RELATED_VIDEO_SHORTS + SHORTS_CONTENT_LINKS)
    endScreens: z.object({ views: z.number(), share: z.number() }),      // long views from END_SCREEN traffic
    thumbs: z.array(z.object({ videoId: z.string(), title: z.string(), thumbnailUrl: z.string(), ctr: z.number(), impressions: z.number() })),   // best CTR first
  }),

  audience: z.object({ device: z.array(SliceSchema), country: z.array(SliceSchema), ageGender: z.array(SliceSchema), subscribed: z.array(SliceSchema), os: z.array(SliceSchema) }),
  breakdownScope: z.string().nullable(),   // which stored range the breakdowns came from (e.g. "channel:long:28")

  pipeline: z.object({
    slots: z.array(z.object({ at: z.string(), videoId: z.string().nullable(), title: z.string().nullable(), state: z.enum(["scheduled", "ready", "open"]) })),   // the next 14 days of long slots
    backlog: z.number(), backlogCap: z.number(), longPerWeek: z.number(), uploadDays: z.array(z.string()),
    nextFormat: z.string().nullable(),
    topics: z.array(z.object({ id: z.string(), title: z.string(), story: z.string().nullable(), demandViews: z.number().nullable(), demandUrl: z.string().nullable(), status: z.string() })),
    failed: z.array(z.object({ videoId: z.string(), title: z.string(), reason: z.string(), at: z.string() })),
  }),

  refreshed: z.object({ daily: z.string().nullable(), deep: z.string().nullable(), through: z.string().nullable(), reachThrough: z.string().nullable() }),
  missing: z.array(z.string()),            // what isn't arriving yet and why, in words
});
export type Long = z.infer<typeof LongSchema>;
