/**
 * The Long videos tab from Postgres (docs/plans/long-videos-tab.md): long videos only, for the channel in the switcher
 * (lib/prisma.ts narrows every read). Built on the Studio analytics' readers (lib/studio.db.ts) plus ChannelDay "long",
 * the reach report on VideoStat, Breakdown `channel:long:<n>`, Upload.launch / LiveSnapshot, Video.chapters, the
 * channel's long rules (RepoDoc longRules, research/formats.json) and long topic feed (RepoDoc longTopicFeed).
 * Egress: whole scripts are never loaded (script->>'story' only) and the topic feed is read field by field in SQL.
 */
import { z } from "zod";

import { currentChannel } from "./channel-scope";
import { docKey } from "./channel-scopes";
import { istDay } from "./format";
import { liveCounters } from "./live-stats";
import {
  addDays, alignPrevious, BRIDGE_KEYS, breakdownDays, chapterShares, END_SCREEN_KEYS, fillSlots, funnel, launchArray, launchFromSnapshots, longSlots, medianLaunch,
  nextLongFormat, rangeWindow, reachByDay, reachTotals, shareOutside, stopRule, trafficShare, views7Of, WEEKDAY_NAMES, ypp, type LongStopConfig,
} from "./long-calc";
import type { Long, LongDay, LongRange, LongRow } from "./long-schema";
import { prisma, prismaAll } from "./prisma";
import { getSettings } from "./store.db";
import { DropSchema, type Day } from "./studio-schema";
import { analyticsDayOf, averageCurve, fillDays, latest, median, sumByDay, totalsOf, type Curve } from "./studio-calc";
import { aiDocs, benchmarked, contentRow, COUNTERS_WAIT_MS, loadVideos, safe, setting, slices, toDay, type Loaded } from "./studio.db";

const DAY_MS = 86_400_000;
const HOUR_MS = 3_600_000;
const dayKey = (d: Date) => d.toISOString().slice(0, 10);
const STORED_DAYS = [7, 28, 90, 365];

const emptyDay = (day: string): LongDay => ({ day, views: 0, engagedViews: 0, watchMinutes: 0, avgViewPct: 0, avgViewSec: 0, likes: 0, comments: 0, shares: 0, subsGained: 0, subsLost: 0, impressions: null, ctr: null });

// ---- the channel's long rules (research/formats.json → RepoDoc "longRules", workers/lib/agents-sync.ts longRulesOf)
const LongRulesSchema = z.object({
  longRotation: z.object({ formats: z.array(z.unknown()).catch([]) }).loose().nullish().catch(null),
  longStop: z.looseObject({}).nullish().catch(null),
  formats: z.array(z.object({ id: z.string(), retired: z.boolean().catch(false), bestViews: z.number().catch(0) }).loose()).catch([]),
}).loose();
const MIN_VIEWS = 100_000;   // generator/formats.py MIN_VIEWS: a long format without a reference at it is not plannable

async function longRules() {
  const row = await prisma.repoDoc.findUnique({ where: { key: "longRules" } });
  const p = LongRulesSchema.safeParse(row?.value);
  if (!p.success) return { found: Boolean(row), rotation: [] as string[], stop: null as LongStopConfig | null };
  const live = new Set(p.data.formats.filter((f) => !f.retired && f.bestViews >= MIN_VIEWS).map((f) => f.id));
  const rotation = (p.data.longRotation?.formats ?? []).filter((i): i is string => typeof i === "string" && live.has(i));
  const s = p.data.longStop;
  const stop: LongStopConfig | null = s ? {
    ...Object.fromEntries(["days", "minImpressions", "minCtr", "first", "minViews7d", "reachGraceDays"].flatMap((k) => (typeof s[k] === "number" ? [[k, s[k]]] : []))),
    override: s.override === true, since: typeof s.since === "string" ? s.since : undefined,
  } : null;
  return { found: true, rotation, stop };
}

/** The open topics of the long feed (longform/topics.json → RepoDoc "longTopicFeed"), a few fields each, in SQL so the
 *  ~35-180 KB feed never leaves the database whole. */
async function longTopics(slug: string): Promise<Long["pipeline"]["topics"]> {
  const rows = await prisma.$queryRaw<{ id: string | null; title: string | null; story: string | null; views: string | null; url: string | null; status: string | null; used: string | null; expires: string | null }[]>`
    SELECT t->>'id' AS id, t->>'title' AS title, COALESCE(t->'stories'->>0, t->>'story') AS story, t->'demand'->>'views' AS views, t->'demand'->>'url' AS url,
           t->>'status' AS status, t->>'usedBy' AS used, t->>'expires' AS expires
    FROM "RepoDoc", jsonb_array_elements(CASE WHEN jsonb_typeof(value->'topics') = 'array' THEN value->'topics' ELSE '[]'::jsonb END) AS t
    WHERE key = ${docKey("longTopicFeed", slug)}`;
  const today = istDay(new Date());
  const closed = new Set(["used", "done", "made", "killed", "rejected", "expired", "dropped", "retired", "failed"]);
  return rows
    .filter((r) => r.id && r.title && !r.used && !closed.has((r.status ?? "").toLowerCase()) && !(r.expires && r.expires.slice(0, 10) < today))
    .map((r) => {
      const v = r.views !== null ? Number(r.views) : NaN;
      return { id: r.id!, title: r.title!, story: r.story, demandViews: Number.isFinite(v) ? v : null, demandUrl: r.url, status: r.status ?? "open" };
    })
    .sort((a, b) => (b.demandViews ?? -1) - (a.demandViews ?? -1));
}

// ---- the channel's public subscriber count (YouTube Data API channels.list, 1 unit), cached an hour per server
const subsCache = new Map<string, { at: number; subs: number | null }>();
const ChannelStats = z.object({ items: z.array(z.object({ statistics: z.object({ subscriberCount: z.coerce.number().optional(), hiddenSubscriberCount: z.boolean().optional() }).optional() })).default([]) });

async function subscriberCount(slug: string): Promise<number | null> {
  const hit = subsCache.get(slug);
  if (hit && Date.now() - hit.at < HOUR_MS) return hit.subs;
  const key = process.env.YT_API_KEY;
  if (!key) return null;
  const ch = await prismaAll.channel.findUnique({ where: { id: slug }, select: { youtubeChannelId: true } });
  if (!ch?.youtubeChannelId) return null;
  const res = await fetch(`https://www.googleapis.com/youtube/v3/channels?part=statistics&id=${encodeURIComponent(ch.youtubeChannelId)}&key=${key}`, { signal: AbortSignal.timeout(2_500) }).catch(() => null);
  if (!res?.ok) return null;
  const p = ChannelStats.safeParse(await res.json().catch(() => null));
  const st = p.success ? p.data.items[0]?.statistics : undefined;
  const subs = st && !st.hiddenSubscriberCount && typeof st.subscriberCount === "number" ? st.subscriberCount : null;
  subsCache.set(slug, { at: Date.now(), subs });
  return subs;
}

type ChannelDayRow = { day: Date; format: string; views: number; engagedViews: number; watchMinutes: number; avgViewPct: number; avgViewSec: number; likes: number; comments: number; shares: number; subsGained: number; subsLost: number; playlistAdds: number };

export async function getLong(range: LongRange): Promise<Long> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const counters = Promise.race([liveCounters().catch(() => undefined), new Promise<void>((ok) => { timer = setTimeout(ok, COUNTERS_WAIT_MS); })])
    .finally(() => clearTimeout(timer));
  const now = new Date();
  const slug = await currentChannel();
  const since365 = new Date(now.getTime() - 400 * DAY_MS);
  const [videos, ai, dailyAt, deepAt, channelDays, otherDays, bRows, settings, rules, topics, subscribers, all] = await Promise.all([
    loadVideos("long"), safe(aiDocs(), { channel: null, videos: [] }), safe(setting("statsRefreshedAt"), null), safe(setting("statsDeepAt"), null),
    safe(prisma.channelDay.findMany({ where: { format: "long" }, orderBy: { day: "asc" } }) as Promise<ChannelDayRow[]>, []),
    safe(prisma.channelDay.findMany({ where: { format: { in: ["short", "all"] }, day: { gte: since365 } }, select: { day: true, format: true, watchMinutes: true, subsGained: true, subsLost: true } }), []),
    safe(prisma.breakdown.findMany({ where: { scope: { in: [...STORED_DAYS.map((d) => `channel:long:${d}`), "channel:short:365"] } } }), []),
    safe(getSettings(), null),
    safe(longRules(), { found: false, rotation: [] as string[], stop: null as LongStopConfig | null }),
    safe(longTopics(slug), []),
    safe(subscriberCount(slug), null),
    // every long video (made, queued, scheduled, failed…), for the stop rule, the rotation and the pipeline
    safe(prisma.video.findMany({
      where: { format: "long", deletedAt: null },
      select: { id: true, title: true, status: true, failReason: true, createdAt: true, queuePosition: true, upload: { select: { publishAt: true, state: true, youtubeId: true } } },
    }), []),
  ]);
  const stories = all.length
    ? await safe(prisma.$queryRaw<{ id: string; story: string | null }[]>`SELECT id, script->>'story' AS story FROM "Video" WHERE id = ANY(${all.map((v) => v.id)})`, [])
    : [];
  const storyOf = new Map(stories.map((s) => [s.id, s.story]));

  // launch curves: the stored one (watchdog, at 72 h), else the hourly snapshots (kept 7 days)
  const noLaunch = videos.filter((v) => !launchArray(v.upload!.launch) && now.getTime() - v.upload!.publishAt.getTime() < 8 * DAY_MS);
  const snaps = noLaunch.length
    ? await safe(prisma.liveSnapshot.findMany({ where: { uploadId: { in: noLaunch.map((v) => v.upload!.id) } }, select: { uploadId: true, hour: true, views: true }, orderBy: { hour: "asc" } }), [])
    : [];
  await counters;
  const fresh = videos.length ? await safe(prisma.upload.findMany({ where: { id: { in: videos.map((v) => v.upload!.id) } }, select: { id: true, liveViews: true, liveLikes: true, liveComments: true, liveAt: true } }), []) : [];
  const freshById = new Map(fresh.map((u) => [u.id, u]));
  for (const v of videos) {
    const f = freshById.get(v.upload!.id);
    if (f) Object.assign(v.upload!, { liveViews: f.liveViews, liveLikes: f.liveLikes, liveComments: f.liveComments, liveAt: f.liveAt });
  }
  const aiMap = new Map(ai.videos.map((a) => [a.videoId, a]));

  // ---- days: ChannelDay "long" when stats has written it, else summed from the long videos
  const statRows = videos.flatMap((v) => v.upload!.stats);
  const videoDays = sumByDay(statRows.map(toDay));
  const source: Day[] = channelDays.length ? channelDays.map(toDay) : videoDays;
  const lastDay = source.at(-1)?.day ?? null;
  const through = lastDay ?? addDays(istDay(now), -1);
  const firstDay = videos.length ? videos.map((v) => analyticsDayOf(v.upload!.publishAt)).sort()[0]! : null;
  const w = rangeWindow(range, through, firstDay);
  const reachDays = reachByDay(statRows.map((s) => ({ day: dayKey(s.day), impressions: s.impressions, ctr: s.ctr })));
  const withReach = (d: Day): LongDay => ({ ...d, impressions: reachDays.get(d.day)?.impressions ?? null, ctr: reachDays.get(d.day)?.ctr ?? null });
  const daily = fillDays(source.filter((d) => d.day >= w.from && d.day <= w.to), w.from, w.to).map(withReach);
  const prevSource = w.prevFrom ? source.filter((d) => d.day >= w.prevFrom! && d.day <= w.prevTo!) : [];
  const hasPrevious = Boolean(w.prevFrom) && prevSource.length >= w.days * 0.8;
  const previousDaily = hasPrevious ? alignPrevious(prevSource.map(withReach), w.prevFrom, w.days, emptyDay) : [];
  const reachFor = (ds: LongDay[]) => {
    const r = reachTotals(ds);
    return r.impressions ? { impressions: r.impressions, clicks: r.impressions * (r.ctr ?? 0) } : null;
  };
  const totals = totalsOf(daily, reachFor(daily));
  const previous = hasPrevious ? totalsOf(previousDaily, reachFor(previousDaily)) : null;
  const playlistAdds = channelDays.filter((d) => dayKey(d.day) >= w.from && dayKey(d.day) <= w.to).reduce((a, d) => a + d.playlistAdds, 0)
    || (channelDays.length ? 0 : statRows.filter((s) => dayKey(s.day) >= w.from && dayKey(s.day) <= w.to).reduce((a, s) => a + s.playlistAdds, 0));

  // ---- rows
  const base = benchmarked(videos.map((v) => contentRow(v)), aiMap);
  const byId = new Map(videos.map((v) => [v.id, v]));
  const content: LongRow[] = base.map((r) => {
    const v = byId.get(r.videoId)!;
    const days = v.upload!.stats.map(toDay);
    const watchMinutes = days.reduce((a, d) => a + d.watchMinutes, 0);
    return {
      ...r, story: v.script.story ?? null,
      viewsRange: days.filter((d) => d.day >= w.from && d.day <= w.to).reduce((a, d) => a + d.views, 0),
      views7: views7Of(days, analyticsDayOf(v.upload!.publishAt)), watchHours: watchMinutes / 60,
      likesPer1k: r.views > 0 ? (r.likes / r.views) * 1000 : null,
    };
  }).sort((a, b) => b.publishAt.localeCompare(a.publishAt));
  const rowById = new Map(content.map((r) => [r.videoId, r]));
  const active = content.filter((r) => analyticsDayOf(new Date(r.publishAt)) <= w.to);
  const published = content.filter((r) => { const d = analyticsDayOf(new Date(r.publishAt)); return d >= w.from && d <= w.to; });
  const nums = (xs: (number | null)[]) => xs.filter((x): x is number => x !== null);

  // ---- latest and its launch
  const launchOf = (v: Loaded): number[] => launchArray(v.upload!.launch)
    ?? launchFromSnapshots(snaps.filter((s) => s.uploadId === v.upload!.id), v.upload!.publishAt, now);
  const newest = latest(videos, (v) => v.upload!.publishAt, 1)[0];
  const latestBlock: Long["latest"] = newest && rowById.get(newest.id) ? {
    row: rowById.get(newest.id)!, ageHours: Math.max(0, (now.getTime() - newest.upload!.publishAt.getTime()) / HOUR_MS),
    launch: launchOf(newest),
    typicalLaunch: medianLaunch(videos.filter((v) => v.id !== newest.id && v.upload!.publishAt < newest.upload!.publishAt).map(launchOf)),
    ai: aiMap.get(newest.id) ?? null,
  } : null;

  // ---- retention
  const curveOf = (v: Loaded) => (Array.isArray(v.upload!.retention) ? (v.upload!.retention as Curve) : []);
  const newestFirst = [...videos].sort((a, b) => b.upload!.publishAt.getTime() - a.upload!.publishAt.getTime());
  const curves = newestFirst.filter((v) => curveOf(v).length).map((v) => {
    const d = z.array(DropSchema).safeParse(v.upload!.drops ?? []);
    const r = rowById.get(v.id)!;
    return { videoId: v.id, title: v.title, durationSec: v.durationSec, curve: curveOf(v), drops: d.success ? d.data : [], hookHold: r.hookHold, endHold: r.endHold };
  });
  const ChaptersSchema = z.array(z.object({ title: z.string(), startSec: z.number() }).loose());
  const chapters = newestFirst.flatMap((v) => {
    const p = ChaptersSchema.safeParse(v.chapters);
    return p.success && p.data.length ? [{ videoId: v.id, chapters: chapterShares(p.data, curveOf(v), v.durationSec) }] : [];
  });
  const storiesTold = [...new Set(content.map((r) => r.story).filter((s): s is string => Boolean(s)))];

  // ---- breakdowns: the nearest stored range at or above the page's ("all" → 365)
  const storedLong = STORED_DAYS.filter((d) => bRows.some((r) => r.scope === `channel:long:${d}`));
  const bd = breakdownDays(range, storedLong);
  const breakdownScope = bd ? `channel:long:${bd}` : null;
  const b = slices(breakdownScope ? bRows.filter((r) => r.scope === breakdownScope) : []);
  const shortTraffic = bRows.filter((r) => r.scope === "channel:short:365" && r.kind === "traffic");

  // ---- monetization: 365 days to `through`
  const in365 = (d: Date) => dayKey(d) > addDays(through, -365) && dayKey(d) <= through;
  const in28 = (d: Date) => dayKey(d) > addDays(through, -28) && dayKey(d) <= through;
  const offFeed = shareOutside(shortTraffic, ["SHORTS"]);
  const sumMin = (rows: { day: Date; watchMinutes: number }[], f: (d: Date) => boolean) => rows.filter((r) => f(r.day)).reduce((a, r) => a + r.watchMinutes, 0);
  const shorts = otherDays.filter((d) => d.format === "short");
  const allDays = otherDays.filter((d) => d.format === "all");
  const longSubs28 = channelDays.filter((d) => in28(d.day)).reduce((a, d) => a + d.subsGained - d.subsLost, 0);
  const subs28 = allDays.length ? allDays.filter((d) => in28(d.day)).reduce((a, d) => a + d.subsGained - d.subsLost, 0)
    : shorts.length || channelDays.length ? longSubs28 + shorts.filter((d) => in28(d.day)).reduce((a, d) => a + d.subsGained - d.subsLost, 0) : null;
  const yppBlock = channelDays.length || shorts.length ? ypp({
    longMinutes365: sumMin(channelDays, in365), shortMinutes365: sumMin(shorts, in365), shortsOffFeedShare: offFeed, subscribers,
    hours28: (sumMin(channelDays, in28) + sumMin(shorts, in28) * offFeed) / 60, subs28, today: istDay(now),
  }) : null;

  // ---- stop rule (generator/formats.py long_stop, the pause half): long videos made, in the order they were made
  const made = all.filter((v) => v.status !== "failed" && v.status !== "rejected");
  const stop = rules.stop ? stopRule(rules.stop, made.map((v) => {
    const r = rowById.get(v.id);
    return { videoId: v.id, title: v.title, createdAt: v.createdAt.toISOString(), publishAt: r?.publishAt ?? null, views: r?.views ?? 0, views7: r?.views7 ?? null };
  })) : null;

  // ---- pipeline: the next 14 days of long slots
  const longPerWeek = settings?.longPerWeek ?? 0;
  const uploadDays = settings?.longUploadDays ?? [];
  const slotTimes = longPerWeek > 0 ? longSlots(now, uploadDays, settings?.longUploadTimes ?? [], 14) : [];
  const scheduled = all.filter((v) => v.upload && v.upload.publishAt > now && (v.status === "scheduled" || v.upload.state === "scheduled"))
    .map((v) => ({ videoId: v.id, title: v.title, at: v.upload!.publishAt }));
  const ready = all.filter((v) => v.status === "queued").sort((a, b) => (a.queuePosition ?? 1e9) - (b.queuePosition ?? 1e9) || a.createdAt.getTime() - b.createdAt.getTime())
    .map((v) => ({ videoId: v.id, title: v.title }));
  const told = [...made].sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime()).map((v) => storyOf.get(v.id) ?? null);
  const failed = all.filter((v) => v.status === "failed" && now.getTime() - v.createdAt.getTime() <= 30 * DAY_MS)
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
    .map((v) => ({ videoId: v.id, title: v.title, reason: v.failReason ?? "No reason recorded.", at: v.createdAt.toISOString() }));

  // ---- reach
  const withImp = content.filter((r) => r.impressions !== null && r.ctr !== null);
  const reachThrough = statRows.filter((s) => s.impressions !== null).map((s) => dayKey(s.day)).sort().at(-1) ?? null;

  // ---- what isn't there yet, in words
  const missing: string[] = [];
  if (videos.length) {
    if (!statRows.some((s) => s.impressions !== null)) missing.push("Impressions and click-through come from the YouTube Reporting API's reach report; none has arrived yet (it runs daily, 1-2 days behind).");
    if (!channelDays.length) missing.push("The long videos' channel totals (YouTube Analytics, format long) haven't arrived yet; the days are summed from each video's own stats until the stats job writes them.");
    if (!breakdownScope) missing.push("Traffic sources and audience for long videos come from the daily deep stats job; none is stored yet.");
    if (!curves.length) missing.push("Retention curves come from YouTube Analytics a few days after a video goes out; none of the long videos has one yet.");
    if (curves.length && !chapters.length) missing.push("Chapter start times are copied from each long video's timeline at ingest; none is stored yet, so chapter retention can't be drawn.");
    if (latestBlock && !latestBlock.launch.length) missing.push("The launch curve is built from the hourly public counters; the newest long video has none yet.");
  }
  if (subscribers === null && yppBlock) missing.push("The subscriber count is read from the channel's public counter on YouTube; it isn't available (no API key, the channel isn't connected, or the count is hidden).");
  if (!shortTraffic.length && yppBlock) missing.push("Shorts watch hours outside the Shorts feed need the Shorts traffic breakdown (365 days), not stored yet; the monetization estimate counts long videos only.");
  if (!rules.found) missing.push("The channel's long rules (research/formats.json) haven't been synced to the dashboard yet; the stop rule and next format show once ingest copies them.");

  return {
    range, hasLong: videos.length > 0, totals, previous,
    counts: {
      videosOut: published.length, medianViews: median(active.map((r) => r.viewsRange)),
      engagedRatio: totals.views > 0 ? totals.engagedViews / totals.views : null, likesPer1k: totals.views > 0 ? (totals.likes / totals.views) * 1000 : null, playlistAdds,
    },
    daily, previousDaily,
    publishDays: published.map((r) => ({ day: analyticsDayOf(new Date(r.publishAt)), videoId: r.videoId, title: r.title, thumbnailUrl: r.thumbnailUrl, views7: r.views7 })),
    medians: {
      ctr: median(nums(content.map((r) => r.ctr))), avgViewPct: median(nums(content.map((r) => r.avgViewPct))), views7: median(nums(content.map((r) => r.views7))),
      hookHold: median(nums(content.map((r) => r.hookHold))), endHold: median(nums(content.map((r) => r.endHold))),
    },
    ypp: yppBlock,
    latest: latestBlock,
    funnel: funnel({ impressions: totals.impressions, ctr: totals.ctr, views: totals.views, subsGained: totals.subsGained,
      videos: content.map((r) => ({ views: r.viewsRange, hookHold: r.hookHold, endHold: r.endHold })) }),
    top: [...content].filter((r) => r.viewsRange > 0).sort((a, b) => b.viewsRange - a.viewsRange).slice(0, 4),
    stopRule: stop,
    content,
    curves,
    typicalCurve: averageCurve(curves.slice(0, 10).map((c) => c.curve)),
    chapters,
    formats: storiesTold.map((story) => {
      const rs = content.filter((r) => r.story === story);
      return { story, n: rs.length, views7: median(nums(rs.map((r) => r.views7))), ctr: median(nums(rs.map((r) => r.ctr))), avgViewPct: median(nums(rs.map((r) => r.avgViewPct))), hookHold: median(nums(rs.map((r) => r.hookHold))) };
    }).sort((a, b) => b.n - a.n),
    holdTrend: [...content].reverse().map((r) => ({ videoId: r.videoId, title: r.title, publishAt: r.publishAt, hookHold: r.hookHold, endHold: r.endHold })),
    reach: {
      daily: daily.map((d) => ({ day: d.day, impressions: d.impressions, ctr: d.ctr })),
      scatter: withImp.map((r) => ({ videoId: r.videoId, title: r.title, thumbnailUrl: r.thumbnailUrl, impressions: r.impressions!, ctr: r.ctr!, views: r.views })),
      traffic: b.traffic, search: b.search, suggested: b.suggested, external: b.external,
      bridge: trafficShare(b.traffic, BRIDGE_KEYS), endScreens: trafficShare(b.traffic, END_SCREEN_KEYS),
      thumbs: withImp.map((r) => ({ videoId: r.videoId, title: r.title, thumbnailUrl: r.thumbnailUrl, ctr: r.ctr!, impressions: r.impressions! })).sort((a, b2) => b2.ctr - a.ctr),
    },
    audience: { device: b.device, country: b.country, ageGender: b.ageGender, subscribed: b.subscribed, os: b.os },
    breakdownScope,
    pipeline: {
      slots: fillSlots(slotTimes, scheduled, ready),
      backlog: ready.length, backlogCap: settings?.longBacklogCap ?? 0, longPerWeek, uploadDays: [...uploadDays].sort((x, y) => x - y).map((d) => WEEKDAY_NAMES[d] ?? String(d)),
      nextFormat: nextLongFormat(rules.rotation, told),
      topics,
      failed,
    },
    refreshed: { daily: dailyAt, deep: deepAt, through: lastDay, reachThrough },
    missing,
  };
}
