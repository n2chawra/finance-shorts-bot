/**
 * Sample Long videos tab for running the dashboard without a database (docs/plans/long-videos-tab.md): a geography
 * channel with eight 4-6 minute long videos in its three long formats, generated deterministically (seeded, anchored on
 * today) so the UI has every field filled: chapters, curves with drops, reach, audience, pipeline, stop rule, YPP and a
 * latest video with its launch curve.
 */
import type { Long, LongDay, LongRange, LongRow } from "./long-schema";
import { sliceLabel, type BreakdownKind, type Slice } from "./studio-schema";
import { averageCurve, median, quickVerdict, totalsOf, type Curve } from "./studio-calc";
import {
  addDays, alignPrevious, BRIDGE_KEYS, chapterShares, END_SCREEN_KEYS, funnel, longSlots, medianLaunch, nextLongFormat, rangeWindow,
  reachByDay, reachTotals, stopRule, trafficShare, views7Of, ypp,
} from "./long-calc";

const DAY_MS = 86_400_000;
const HOUR_MS = 3_600_000;

function rng(seed: string): () => number {
  let a = [...seed].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Spec = { ageDays: number; title: string; story: string; durationSec: number; quality: number; chapters: string[]; thumb: string };

// newest first; ages in days since publish (the newest is ~30 hours old, so its launch curve is still filling)
const SPECS: Spec[] = [
  { ageDays: 1.25, title: "Every Country Eliminated Until One Is Left: Which Is Hardest to Invade?", story: "long_elimination", durationSec: 338, quality: 1.15, thumb: "money_leak_meter",
    chapters: ["The rules", "Round 1: islands", "Round 2: mountains", "Round 3: deserts", "The last two", "The winner"] },
  { ageDays: 3.3, title: "Why Half the World Drives on the Left (and Why It Never Changed)", story: "long_world_rule", durationSec: 287, quality: 0.8, thumb: "myth_vs_fact",
    chapters: ["The rule", "Horses and swords", "Napoleon's map", "The holdouts", "Sweden's switch day"] },
  { ageDays: 7.4, title: "How Europe's Borders Changed Every 100 Years Since Rome", story: "long_map_history", durationSec: 352, quality: 0.65, thumb: "quiz_countdown",
    chapters: ["Rome at its peak", "The empire splits", "Kingdoms everywhere", "Empires return", "Two world wars", "The map today"] },
  { ageDays: 10.3, title: "Eliminating Countries by Size Until We Find the Perfect One to Live In", story: "long_elimination", durationSec: 311, quality: 0.55, thumb: "two_friends_race",
    chapters: ["The rules", "Too small", "Too cold", "Too crowded", "The final three", "The winner"] },
  { ageDays: 14.4, title: "Why Every Country's Time Zone Is a Political Choice", story: "long_world_rule", durationSec: 264, quality: 0.6, thumb: "money_leak_meter",
    chapters: ["The rule", "Railways made time", "China's one clock", "Spain's wrong zone", "The strangest borders"] },
  { ageDays: 21.3, title: "The Ottoman Empire's Map, Century by Century", story: "long_map_history", durationSec: 349, quality: 1.6, thumb: "myth_vs_fact",
    chapters: ["A small beginning", "Constantinople", "Three continents", "The long decline", "What's left today"] },
  { ageDays: 28.4, title: "Every Landlocked Country Eliminated Until One Is Left", story: "long_elimination", durationSec: 296, quality: 1.3, thumb: "quiz_countdown",
    chapters: ["The rules", "No coast, no problem?", "Trapped by neighbours", "Mountain fortresses", "The winner"] },
  { ageDays: 35.3, title: "Why Africa's Borders Are So Straight", story: "long_world_rule", durationSec: 276, quality: 1.0, thumb: "two_friends_race",
    chapters: ["The rule", "The Berlin conference", "Rivers vs rulers", "What it did", "The exceptions"] },
];

type SV = Spec & { id: string; publishAt: Date; createdAt: Date; days: LongDay[]; curve: Curve; hookHold: number; endHold: number; ctr: number };

const istDayOf = (d: Date) => new Date(d.getTime() + 330 * 60_000).toISOString().slice(0, 10);

function build(now: Date): SV[] {
  const through = addDays(istDayOf(now), -1);
  return SPECS.map((s, i) => {
    const r = rng(s.title);
    const publishAt = new Date(Math.floor((now.getTime() - s.ageDays * DAY_MS) / 60_000) * 60_000);
    const pubDay = new Date(publishAt.getTime() - 8 * HOUR_MS).toISOString().slice(0, 10);   // Pacific-ish report day
    const id = `L-${pubDay.replace(/-/g, "")}-0${(i % 3) + 1}`;
    const ctr = Math.round((0.032 + s.quality * 0.018 + r() * 0.008) * 10000) / 10000;
    const days: LongDay[] = [];
    for (let d = pubDay, k = 0; d <= through; d = addDays(d, 1), k++) {
      const views = Math.round(s.quality * (k === 0 ? 260 : k < 4 ? 520 * Math.exp(-0.18 * k) : 300 * Math.exp(-0.09 * (k - 3)) + 25) * (0.75 + r() * 0.5));
      const pct = Math.min(70, 28 + s.quality * 12 + r() * 5);
      const impressions = Math.round(views / ctr * (0.55 + r() * 0.15));
      days.push({
        day: d, views, engagedViews: Math.round(views * (0.82 + r() * 0.08)), watchMinutes: (views * s.durationSec * pct) / 100 / 60,
        avgViewPct: pct, avgViewSec: (s.durationSec * pct) / 100, likes: Math.round(views * (0.025 + s.quality * 0.01)),
        comments: Math.round(views * 0.003 + (r() < 0.4 ? 1 : 0)), shares: Math.round(views * 0.002 + (r() < 0.3 ? 1 : 0)),
        subsGained: Math.round(views * 0.006 * s.quality + (r() < 0.4 ? 1 : 0)), subsLost: r() < 0.15 ? 1 : 0,
        impressions, ctr: Math.round(ctr * (0.85 + r() * 0.3) * 10000) / 10000,
      });
    }
    // a long video's curve: a steep first 30 s, a cliff at one chapter turn, a bump at the reveal, the end card drop
    const cliff = 0.35 + r() * 0.25;
    let y = 1.02;
    const curve: Curve = Array.from({ length: 100 }, (_, j) => {
      const x = (j + 1) / 100;
      y -= (x < 0.09 ? 0.035 : 0.0035) / Math.max(0.6, s.quality) + (Math.abs(x - cliff) < 0.02 ? 0.025 / s.quality : 0) + (x > 0.96 ? 0.03 : 0);
      if (Math.abs(x - 0.85) < 0.015) y += 0.012;
      return [x, Math.round(Math.max(0.08, y) * 1000) / 1000] as [number, number];
    });
    const hold30 = curve.find(([x]) => x >= 30 / s.durationSec)?.[1] ?? curve[0]![1];
    return { ...s, id, publishAt, createdAt: new Date(publishAt.getTime() - 2.2 * DAY_MS), days, curve, hookHold: hold30, endHold: curve.at(-1)![1], ctr };
  });
}

function drops(v: SV): Long["curves"][number]["drops"] {
  const lines = [
    ["promise", "By the end, only one of these will still be standing.", "only one of these"],
    ["turn", `But ${v.chapters[2] ?? "the next part"} changes everything you just saw.`, "changes everything"],
    ["reveal", "And the answer is the one nobody expects.", "the answer is"],
  ] as const;
  return [0.06, 0.42, 0.88].map((x, i) => {
    const from = Math.round((0.95 - x * 0.5) * 1000) / 1000;
    const drop = Math.round((0.09 - i * 0.025) * 1000) / 1000;
    return { at: Math.round(x * v.durationSec), drop, from, to: Math.round((from - drop) * 1000) / 1000, beat: lines[i]![0], scene: "directed", line: lines[i]![1], near: lines[i]![2] };
  });
}

const SLICES: Record<Exclude<BreakdownKind, "sharing">, [string, number, number?][]> = {
  traffic: [["RELATED_VIDEO", 4210, 41.2], ["YT_OTHER_PAGE", 2630, 36.8], ["YT_SEARCH", 1180, 44.5], ["RELATED_VIDEO_SHORTS", 760, 33.9], ["SUBSCRIBER", 540, 49.1],
    ["SHORTS_CONTENT_LINKS", 310, 38.0], ["YT_CHANNEL", 290, 46.2], ["END_SCREEN", 220, 52.3], ["EXT_URL", 95, 29.4], ["PLAYLIST", 60, 47.0], ["NO_LINK_OTHER", 45, 31.0]],
  search: [["why are african borders straight", 210], ["ottoman empire map", 164], ["landlocked countries", 98], ["hardest country to invade", 71], ["left hand drive countries", 52], ["time zones explained", 33]],
  suggested: [["dQw4w9WgXcQ", 610], ["9bZkp7q19f0", 420], ["kJQP7kiw5Fk", 255], ["JGwWNGJdvx8", 140]],
  external: [["Google Search", 41], ["reddit.com", 27], ["WhatsApp", 15], ["facebook.com", 9]],
  country: [["US", 3120, 42.1], ["IN", 1840, 35.2], ["GB", 920, 44.0], ["CA", 610, 43.5], ["AU", 480, 45.2], ["DE", 390, 38.7], ["PH", 350, 33.1], ["PK", 280, 34.4], ["NL", 210, 41.0], ["TR", 190, 47.9]],
  ageGender: [["age13-17|male", 6.5], ["age18-24|male", 19.8], ["age18-24|female", 4.1], ["age25-34|male", 30.2], ["age25-34|female", 5.2], ["age35-44|male", 17.3], ["age35-44|female", 3.4], ["age45-54|male", 8.6], ["age55-64|male", 4.9]],
  device: [["MOBILE", 6120, 34.8], ["TV", 2380, 58.6], ["DESKTOP", 1260, 45.3], ["TABLET", 580, 40.2]],
  os: [["ANDROID", 5010], ["IOS", 1690], ["SMART_TV", 1520], ["WINDOWS", 980], ["MACINTOSH", 240], ["ROKU", 210]],
  subscribed: [["UNSUBSCRIBED", 9120, 38.4], ["SUBSCRIBED", 1220, 51.7]],
};

function slicesOf(kind: Exclude<BreakdownKind, "sharing">, scale: number): Slice[] {
  const rows = SLICES[kind];
  const total = rows.reduce((a, r) => a + r[1], 0);
  return rows.map(([key, v, pct]) => ({
    key, label: sliceLabel(kind, key), views: kind === "ageGender" ? v : Math.max(1, Math.round(v * scale)), share: kind === "ageGender" ? v / 100 : v / total,
    watchMinutes: Math.round(v * scale * 2.1), avgViewPct: pct ?? null,
  })).sort((a, b) => b.views - a.views);
}

const empty = (day: string): LongDay => ({ day, views: 0, engagedViews: 0, watchMinutes: 0, avgViewPct: 0, avgViewSec: 0, likes: 0, comments: 0, shares: 0, subsGained: 0, subsLost: 0, impressions: null, ctr: null });

function sumDays(rows: LongDay[]): LongDay[] {
  const by = new Map<string, LongDay[]>();
  for (const r of rows) by.set(r.day, [...(by.get(r.day) ?? []), r]);
  return [...by].sort(([a], [b]) => a.localeCompare(b)).map(([day, rs]) => {
    const t = totalsOf(rs);
    const reach = reachTotals(rs);
    return { day, views: t.views, engagedViews: t.engagedViews, watchMinutes: t.watchHours * 60, avgViewPct: t.avgViewPct, avgViewSec: t.avgViewSec, likes: t.likes, comments: t.comments,
      shares: t.shares, subsGained: t.subsGained, subsLost: t.subsLost, impressions: reach.impressions, ctr: reach.ctr };
  });
}

function fill(rows: LongDay[], from: string, to: string): LongDay[] {
  const by = new Map(rows.map((r) => [r.day, r]));
  const out: LongDay[] = [];
  for (let d = from; d <= to; d = addDays(d, 1)) out.push(by.get(d) ?? empty(d));
  return out;
}

const totalsFor = (days: LongDay[]) => {
  const reach = reachTotals(days);
  return totalsOf(days, reach.impressions ? { impressions: reach.impressions, clicks: reach.impressions * (reach.ctr ?? 0) } : null);
};

/** A launch curve: cumulative views by hour since publish. */
function launchOf(v: SV, hours: number): number[] {
  const r = rng(`${v.id}launch`);
  let total = 0;
  return Array.from({ length: hours + 1 }, (_, h) => {
    if (h > 0) total += v.quality * (h < 3 ? 6 + h * 9 : 34 * Math.exp(-(h - 3) / 22) + 3) * (0.7 + r() * 0.6);
    return Math.round(total);
  });
}

export async function getLong(range: LongRange): Promise<Long> {
  return sampleLong(range, new Date());
}

/** The sample for a range at a given moment (exported for tests). */
export function sampleLong(range: LongRange, at: Date): Long {
  const now = new Date(Math.floor(at.getTime() / HOUR_MS) * HOUR_MS);
  const vs = build(now);
  const through = addDays(istDayOf(now), -1);
  const firstDay = vs.map((v) => v.days[0]?.day ?? through).sort()[0] ?? null;
  const w = rangeWindow(range, through, firstDay);
  const all = sumDays(vs.flatMap((v) => v.days));
  const daily = fill(all.filter((d) => d.day >= w.from && d.day <= w.to), w.from, w.to);
  const prevRows = w.prevFrom ? all.filter((d) => d.day >= w.prevFrom! && d.day <= w.prevTo!) : [];
  const previousDaily = alignPrevious(prevRows, w.prevFrom, w.days, empty);
  const totals = totalsFor(daily);
  const previous = w.prevFrom ? totalsFor(previousDaily) : null;

  // rows
  const raw = vs.map((v) => {
    const t = totalsOf(v.days);
    const reach = reachTotals(v.days);
    const pubDay = v.days[0]?.day ?? through;
    const inRange = v.days.filter((d) => d.day >= w.from && d.day <= w.to);
    const views48 = v.days.length >= 2 ? v.days[0]!.views + v.days[1]!.views : null;
    return {
      videoId: v.id, title: v.title, thumbnailUrl: `/sample/${v.thumb}/thumbnail.png`, format: "long" as const, publishAt: v.publishAt.toISOString(), youtubeId: null,
      durationSec: v.durationSec, views: t.views, engagedRatio: t.views ? t.engagedViews / t.views : null, avgViewPct: t.views ? t.avgViewPct : null, avgViewSec: t.views ? t.avgViewSec : null,
      hookHold: v.hookHold, endHold: v.endHold, likes: t.likes, comments: t.comments, shares: t.shares, subsNet: t.subsGained - t.subsLost,
      impressions: reach.impressions, ctr: reach.ctr,
      first7: Array.from({ length: 7 }, (_, i) => v.days.find((d) => d.day === addDays(pubDay, i))?.views ?? 0),
      views48, story: v.story, viewsRange: inRange.reduce((a, d) => a + d.views, 0), views7: views7Of(v.days, pubDay), watchHours: t.watchHours,
      likesPer1k: t.views ? (t.likes / t.views) * 1000 : null,
    };
  });
  const med48 = median(raw.map((r) => r.views48).filter((x): x is number => x !== null));
  const medPct = median(raw.map((r) => r.avgViewPct).filter((x): x is number => x !== null));
  const content: LongRow[] = raw.map((r) => {
    const vs48 = r.views48 !== null && med48 ? r.views48 / med48 : null;
    const vsPct = r.avgViewPct !== null && medPct ? r.avgViewPct / medPct : null;
    return { ...r, vs48, vsPct, verdict: quickVerdict(vs48, vsPct) };
  });
  const inRangeRows = content.filter((c) => c.viewsRange > 0);
  const top = [...inRangeRows].sort((a, b) => b.viewsRange - a.viewsRange).slice(0, 4);
  const published = content.filter((c) => c.publishAt.slice(0, 10) >= w.from);

  // latest
  const newest = vs[0]!;
  const ageHours = (now.getTime() - newest.publishAt.getTime()) / HOUR_MS;
  const typicalLaunch = medianLaunch(vs.slice(1).map((v) => launchOf(v, 72)));

  // reach
  const reachDays = reachByDay(daily.map((d) => ({ day: d.day, impressions: d.impressions, ctr: d.ctr })));
  const scale = Math.max(0.05, totals.views / 10340);
  const traffic = slicesOf("traffic", scale);
  const withImp = content.filter((c) => c.impressions !== null && c.ctr !== null);

  // stop rule: the channel's rule since 20 days ago (the first four: three judged, all under the line)
  const since = addDays(istDayOf(now), -20);
  const rule = stopRule({ ...{ days: 7, minImpressions: 1000, minCtr: 0.03, first: 4, minViews7d: 2000, reachGraceDays: 7 }, override: false, since },
    vs.map((v) => ({ videoId: v.id, title: v.title, createdAt: v.createdAt.toISOString(), publishAt: v.publishAt.toISOString(), views: content.find((c) => c.videoId === v.id)!.views, views7: content.find((c) => c.videoId === v.id)!.views7 })));

  // pipeline
  const slotsAt = longSlots(now, ["Tue", "Thu", "Sat"], ["19:37"], 14);
  const titles = ["Why Russia Sold Alaska for Almost Nothing", "Every Island Nation Eliminated Until One Is Left", "How the Map of Africa Looked Every 50 Years"];
  const pipeline: Long["pipeline"] = {
    slots: slotsAt.map((d, i) => ({
      at: d.toISOString(), videoId: i < 2 ? `L-${istDayOf(d).replace(/-/g, "")}-01` : i === 2 ? `L-${istDayOf(now).replace(/-/g, "")}-02` : null,
      title: i < 3 ? titles[i]! : null, state: i < 2 ? "scheduled" as const : i === 2 ? "ready" as const : "open" as const,
    })),
    backlog: 3, backlogCap: 6, longPerWeek: 3, uploadDays: ["Tue", "Thu", "Sat"],
    nextFormat: nextLongFormat(["long_elimination", "long_world_rule", "long_map_history"], [...vs].reverse().map((v) => v.story)),
    topics: [
      { id: "lt-alaska-sale", title: "Why Russia sold Alaska", story: "long_world_rule", demandViews: 4_800_000, demandUrl: "https://www.youtube.com/watch?v=sample1", status: "open" },
      { id: "lt-island-elim", title: "Island nations elimination", story: "long_elimination", demandViews: 2_300_000, demandUrl: "https://www.youtube.com/watch?v=sample2", status: "open" },
      { id: "lt-africa-50y", title: "Africa's map every 50 years", story: "long_map_history", demandViews: 6_100_000, demandUrl: "https://www.youtube.com/watch?v=sample3", status: "open" },
      { id: "lt-mongol-peak", title: "The Mongol Empire at its peak", story: "long_map_history", demandViews: 9_400_000, demandUrl: null, status: "open" },
    ],
    failed: [{ videoId: `L-${addDays(istDayOf(now), -5).replace(/-/g, "")}-02`, title: "Why Canada and the US Share the Longest Border", reason: "Fact review: the border length did not match the source page (8,891 km).", at: new Date(now.getTime() - 5 * DAY_MS).toISOString() }],
  };

  const hours28 = all.filter((d) => d.day > addDays(through, -28)).reduce((a, d) => a + d.watchMinutes, 0) / 60;
  const hours365 = all.filter((d) => d.day > addDays(through, -365)).reduce((a, d) => a + d.watchMinutes, 0);

  return {
    range, hasLong: true, totals, previous,
    counts: { videosOut: published.length, medianViews: median(inRangeRows.map((c) => c.viewsRange)), engagedRatio: totals.views ? totals.engagedViews / totals.views : null,
      likesPer1k: totals.views ? (totals.likes / totals.views) * 1000 : null, playlistAdds: Math.round(totals.views * 0.004) },
    daily, previousDaily,
    publishDays: published.map((c) => ({ day: c.publishAt.slice(0, 10), videoId: c.videoId, title: c.title, thumbnailUrl: c.thumbnailUrl, views7: c.views7 })),
    medians: {
      ctr: median(withImp.map((c) => c.ctr!)), avgViewPct: medPct, views7: median(content.map((c) => c.views7).filter((x): x is number => x !== null)),
      hookHold: median(content.map((c) => c.hookHold).filter((x): x is number => x !== null)), endHold: median(content.map((c) => c.endHold).filter((x): x is number => x !== null)),
    },
    ypp: ypp({ longMinutes365: hours365, shortMinutes365: 412_000, shortsOffFeedShare: 0.07, subscribers: 742, hours28: hours28 + 28 * 1.6, subs28: 96, today: istDayOf(now) }),
    latest: {
      row: content[0]!, ageHours,
      launch: launchOf(newest, Math.min(72, Math.floor(ageHours))), typicalLaunch,
      ai: { videoId: newest.id, verdict: "okay", headline: "Strong click-through for a new long video; a third of viewers left at the first round",
        why: [{ text: "6.1% click-through against a 5.2% long median", metric: "ctr", tab: "reach" }, { text: "Steepest drop at 0:20, on the rules", metric: "retention", tab: "retention" }],
        viewersSaid: ["Asked for a sea-power version"], next: "Start round one in the first 15 seconds; say the rules over the first elimination.", writtenAt: new Date(now.getTime() - 6 * HOUR_MS).toISOString() },
    },
    funnel: funnel({ impressions: totals.impressions, ctr: totals.ctr, views: totals.views, subsGained: totals.subsGained,
      videos: content.map((c) => ({ views: c.viewsRange, hookHold: c.hookHold, endHold: c.endHold })) }),
    top,
    stopRule: rule,
    content,
    curves: vs.map((v) => ({ videoId: v.id, title: v.title, durationSec: v.durationSec, curve: v.curve, drops: drops(v), hookHold: v.hookHold, endHold: v.endHold })),
    typicalCurve: averageCurve(vs.slice(0, 10).map((v) => v.curve)),
    chapters: vs.map((v) => {
      const n = v.chapters.length;
      const starts = v.chapters.map((_, i) => (i === 0 ? 0 : Math.round(12 + ((v.durationSec - 40) * i) / n)));
      return { videoId: v.id, chapters: chapterShares(v.chapters.map((title, i) => ({ title, startSec: starts[i]! })), v.curve, v.durationSec) };
    }),
    formats: ["long_elimination", "long_world_rule", "long_map_history"].map((story) => {
      const rs = content.filter((c) => c.story === story);
      const m = (k: "views7" | "ctr" | "avgViewPct" | "hookHold") => median(rs.map((c) => c[k]).filter((x): x is number => x !== null));
      return { story, n: rs.length, views7: m("views7"), ctr: m("ctr"), avgViewPct: m("avgViewPct"), hookHold: m("hookHold") };
    }),
    holdTrend: [...content].reverse().map((c) => ({ videoId: c.videoId, title: c.title, publishAt: c.publishAt, hookHold: c.hookHold, endHold: c.endHold })),
    reach: {
      daily: daily.map((d) => ({ day: d.day, impressions: reachDays.get(d.day)?.impressions ?? null, ctr: reachDays.get(d.day)?.ctr ?? null })),
      scatter: withImp.map((c) => ({ videoId: c.videoId, title: c.title, thumbnailUrl: c.thumbnailUrl, impressions: c.impressions!, ctr: c.ctr!, views: c.views })),
      traffic, search: slicesOf("search", scale), suggested: slicesOf("suggested", scale), external: slicesOf("external", scale),
      bridge: trafficShare(traffic, BRIDGE_KEYS), endScreens: trafficShare(traffic, END_SCREEN_KEYS),
      thumbs: withImp.map((c) => ({ videoId: c.videoId, title: c.title, thumbnailUrl: c.thumbnailUrl, ctr: c.ctr!, impressions: c.impressions! })).sort((a, b) => b.ctr - a.ctr),
    },
    audience: { device: slicesOf("device", scale), country: slicesOf("country", scale), ageGender: slicesOf("ageGender", scale), subscribed: slicesOf("subscribed", scale), os: slicesOf("os", scale) },
    breakdownScope: `channel:long:${range === "all" ? "365" : range}`,
    pipeline,
    refreshed: { daily: new Date(now.getTime() - 2 * HOUR_MS).toISOString(), deep: new Date(now.getTime() - 7 * HOUR_MS).toISOString(), through, reachThrough: addDays(through, -1) },
    missing: [],
  };
}
