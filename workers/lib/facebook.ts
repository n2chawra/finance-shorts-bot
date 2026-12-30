/**
 * Facebook Reels for a channel's Shorts (owner, 2026-12-14): config, slot maths, captions and the Graph API
 * calls. Pure helpers are exported for tests; workers/facebook.ts runs them.
 */
import { readFileSync, statSync } from "node:fs";
import { open, readFile } from "node:fs/promises";
import path from "node:path";

import { Prisma, type PrismaClient } from "@prisma/client";
import { z } from "zod";

import { writeDown } from "./db.ts";
import { istDay, istSlot } from "./publishing.ts";

const Time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);
/** The Page's image posts and Stories (workers/social.ts; docs/plans/facebook-posts.md). */
const Social = z.object({
  posts: z.object({ enabled: z.boolean(), times: z.array(Time) }),
  stories: z.object({ enabled: z.boolean(), quiz: Time, fact: Time, answer: Time }),
});
/** The Instagram account linked to the Page, when it posts and how many of the day's Shorts at most (workers/instagram.ts). */
const Instagram = z.object({ username: z.string(), time: Time, perDay: z.number().int().min(1).max(10) });
/** `long`: the channel's long videos go to the Page too, each as soon as it is ready (workers/facebook-long-due.ts). */
const Page = z.object({ pageId: z.string(), name: z.string(), times: z.array(Time), long: z.boolean().optional(), social: Social.optional(), instagram: Instagram.optional() });
export type FbSocial = z.infer<typeof Social>;
const Config = z.object({ graphVersion: z.string(), appId: z.string(), pages: z.record(z.string(), Page) });
export type FbConfig = z.infer<typeof Config>;
export type FbPage = z.infer<typeof Page>;

export function loadConfig(root: string): FbConfig {
  return Config.parse(JSON.parse(readFileSync(path.join(root, "config", "facebook.json"), "utf8")));
}

/** A slot passed this long ago without a post is still filled (GitHub starts cron runs late). */
export const CATCH_UP_MS = 3 * 3_600_000;
/** A Facebook-only channel's one Reel a day may be up to this late: the spare run (09:07) makes a missing one before noon. */
export const FB_ONLY_CATCH_UP_MS = 13 * 3_600_000;
/** How late a slot may be filled. The 13 h are for a Page with one Reel a day: with two, last night's empty slot took the new
 * run's first video at 01:30, the next slot the second, and every evening after that was empty again (How Your House
 * Works, 27 and 28 Dec 2026). There the video simply waits for the next slot. */
export const catchUpOf = (times: string[], facebookOnly: boolean): number => (facebookOnly && times.length < 2 ? FB_ONLY_CATCH_UP_MS : CATCH_UP_MS);
/** Facebook takes Reels of 3 to 90 seconds. */
export const MAX_REEL_SEC = 90;
export const MAX_TRIES = 3;
/** A long video is posted by itself only this long after it was made; an older one is the owner's call. */
export const LONG_DAYS = 14;
export const longPages = (cfg: FbConfig): string[] => Object.entries(cfg.pages).filter(([, p]) => p.long).map(([slug]) => slug);

/** The slot keys (`YYYY-MM-DD HH:MM` IST) that have passed in the last CATCH_UP_MS. */
export function dueSlots(times: string[], now: Date, catchUpMs = CATCH_UP_MS): string[] {
  const out: string[] = [];
  for (const day of new Set([istDay(new Date(now.getTime() - catchUpMs)), istDay(now)])) {
    for (const t of times) {
      const at = istSlot(day, t).getTime();
      if (at <= now.getTime() && now.getTime() - at < catchUpMs) out.push(`${day} ${t}`);
    }
  }
  return out;
}

/** A Reel's opening: the description's first line (the plain question people type into search) above the title, because
 * the feed shows only the first line or so (owner, 2026-12-25). Without a usable first line the title stays on top. */
export function searchFirst(title: string, body: string): string {
  const [first = "", ...rest] = body.trim().split("\n");
  const line = first.trim();
  if (!line || line.length > 160 || /^(#|https?:|sources?\b)/i.test(line) || line === title.trim()) return `${title}\n\n${body}`.trim();
  return `${line}\n\n${title}\n\n${rest.join("\n").trim()}`.trim();
}

/** A Reel's caption: `searchFirst`, without the Shorts tag. */
export function reelCaption(meta: { title: string; description: string }): string {
  return searchFirst(meta.title, meta.description.replace(/#Shorts\b\s?/g, "").trim()).slice(0, 2200);
}

/** A long video's caption: title, then the YouTube description without the Shorts tag. */
export function caption(meta: { title: string; description: string }): string {
  const body = meta.description.replace(/#Shorts\b\s?/g, "").trim();
  return `${meta.title}\n\n${body}`.slice(0, 2200);
}

/** A Facebook-only channel's caption (`searchFirst`): title, description without YouTube links or "subscribe" sentences, then the
 * disclaimer and hashtags, which a long description never pushes out. */
export function pageCaption(v: { title: string; description: string; tags: string[] }, disclaimer: string): string {
  const body = v.description.replaceAll(disclaimer, "").split("\n")
    .map((l) => l.split(/(?<=[.!?])\s+/).filter((s) => !/youtu\.?be|subscribe|#shorts\b/i.test(s)).join(" ").trimEnd())
    .join("\n").replace(/\n{3,}/g, "\n\n").trim();
  const tags = [...new Set(v.tags.map((t) => t.replace(/^#/, "").replace(/\s+/g, "")))].filter((t) => t && !/^(shorts|subscribe|youtube.*)$/i.test(t));
  const tail = [disclaimer.trim(), tags.map((t) => `#${t}`).join(" ")].filter(Boolean).join("\n\n");
  return `${searchFirst(v.title, body).slice(0, 2198 - tail.length).trimEnd()}\n\n${tail}`;
}

/** An error of the Page or its token (expired, no permission, rate limit), not of the video: trying another won't help. */
export const isPageFault = (why: string): boolean => /\(code (4|10|17|32|102|190|200|341|368)\)/.test(why);

export type FbStyle = { postId?: string; slot?: string; postedAt?: string; manual?: boolean; tries?: number; error?: string };
export const fbOf = (style: unknown): FbStyle => ((style ?? {}) as { facebook?: FbStyle }).facebook ?? {};
export const isPosted = (style: unknown) => Boolean(fbOf(style).postId);

/** Writes a post, or a failed try, into `style.facebook` over what was there; an older error goes. Done in the
 * database: the video's row (up to 20 KB) doesn't come back, and the rest of its style stays as it is by then. */
export async function mark(prisma: PrismaClient, id: string, fb: FbStyle): Promise<void> {
  await writeDown(prisma, () => prisma.$executeRaw`
    UPDATE "Video" SET style = jsonb_set(style, '{facebook}',
      (CASE WHEN jsonb_typeof(style->'facebook') = 'object' THEN (style->'facebook') - 'error' ELSE '{}'::jsonb END) || ${JSON.stringify(fb)}::jsonb)
    WHERE id = ${id}`);
}

/** A Facebook-only channel's Reel is out: recorded like `mark`, and the video is published and leaves the queue (no publish
 * job does that for it; 30 posted ones left `queued` would stop generation at the backlog cap). */
export async function markPublished(prisma: PrismaClient, id: string, fb: FbStyle): Promise<void> {
  await writeDown(prisma, () => prisma.$executeRaw`
    UPDATE "Video" SET status = 'published', "queuePosition" = NULL, "pickedAt" = NULL, "failReason" = NULL, style = jsonb_set(style, '{facebook}',
      (CASE WHEN jsonb_typeof(style->'facebook') = 'object' THEN (style->'facebook') - 'error' ELSE '{}'::jsonb END) || ${JSON.stringify(fb)}::jsonb)
    WHERE id = ${id}`);
}

/** A Facebook-only channel's video that can't go out leaves the queue as `rejected` (ingest would queue a `failed` one again). */
export async function setAside(prisma: PrismaClient, id: string, why: string): Promise<void> {
  await prisma.$executeRaw`UPDATE "Video" SET status = 'rejected', "queuePosition" = NULL, "pickedAt" = NULL, "failReason" = ${`Facebook: ${why}`.slice(0, 500)} WHERE id = ${id}`;
}

/** Graph API call; POST bodies carry the token so it never lands in a URL or a log. */
export async function graph(cfg: FbConfig, method: "GET" | "POST" | "DELETE", p: string, params: Record<string, string>, token: string): Promise<Record<string, unknown>> {
  const base = `https://graph.facebook.com/${cfg.graphVersion}/${p}`;
  const body = new URLSearchParams({ ...params, access_token: token });
  const res = method === "GET"
    ? await fetch(`${base}?${body}`)
    : await fetch(base, { method, body });
  const json = (await res.json().catch(() => ({}))) as Record<string, unknown>;
  if (!res.ok || json.error) {
    const err = (json.error ?? {}) as { message?: string; code?: number };
    throw new Error(`Facebook ${method} ${p}: ${res.status} ${err.message ?? ""} (code ${err.code ?? "?"})`);
  }
  return json;
}

/** Uploads an mp4 as a published Reel on the page; returns the Facebook video id. */
export async function postReel(cfg: FbConfig, page: FbPage, token: string, file: string, text: string): Promise<string> {
  const start = await graph(cfg, "POST", `${page.pageId}/video_reels`, { upload_phase: "start" }, token);
  const videoId = String(start.video_id ?? "");
  if (!videoId) throw new Error("Facebook gave no video id");
  const size = statSync(file).size;
  const up = await fetch(`https://rupload.facebook.com/video-upload/${cfg.graphVersion}/${videoId}`, {
    method: "POST", headers: { authorization: `OAuth ${token}`, offset: "0", file_size: String(size) }, body: await readFile(file),
  });
  const upJson = (await up.json().catch(() => ({}))) as { success?: boolean; debug_info?: { message?: string } };
  if (!up.ok || !upJson.success) throw new Error(`Facebook upload: ${up.status} ${upJson.debug_info?.message ?? ""}`);
  await graph(cfg, "POST", `${page.pageId}/video_reels`, { upload_phase: "finish", video_id: videoId, video_state: "PUBLISHED", description: text }, token);
  return videoId;
}

/** Uploads a long mp4 (over 90 s, over 1 GB) as a normal video on the page, in the pieces Facebook asks for; nothing is
 * public before the last call. Returns the Facebook video id. */
export async function postLongVideo(cfg: FbConfig, page: FbPage, token: string, file: string, title: string, text: string): Promise<string> {
  const url = `https://graph-video.facebook.com/${cfg.graphVersion}/${page.pageId}/videos`;
  const call = async (fields: Record<string, string>, chunk?: Buffer, tries = 1): Promise<Record<string, unknown>> => {
    for (let i = 1; ; i++) {
      try {
        const form = new FormData();
        for (const [k, v] of Object.entries({ ...fields, access_token: token })) form.set(k, v);
        if (chunk) form.set("video_file_chunk", new Blob([new Uint8Array(chunk)]), "chunk.mp4");
        const res = await fetch(url, { method: "POST", body: form, signal: AbortSignal.timeout(300_000) });
        const json = (await res.json().catch(() => ({}))) as Record<string, unknown>;
        const err = json.error as { message?: string; code?: number } | undefined;
        if (!res.ok || err) throw new Error(`Facebook video ${fields.upload_phase}: ${res.status} ${err?.message ?? ""} (code ${err?.code ?? "?"})`);
        return json;
      } catch (e) {
        if (i >= tries) throw e;
        await new Promise((r) => setTimeout(r, i * 5_000));
      }
    }
  };
  const size = statSync(file).size;
  const start = await call({ upload_phase: "start", file_size: String(size) }, undefined, 3);
  const videoId = String(start.video_id ?? ""), session = String(start.upload_session_id ?? "");
  if (!videoId || !session) throw new Error("Facebook gave no upload session");
  const fh = await open(file, "r");
  try {
    let from = Number(start.start_offset), to = Number(start.end_offset), logged = 0;
    while (from < to) {
      const buf = Buffer.alloc(to - from);
      const { bytesRead } = await fh.read(buf, 0, buf.length, from);
      const next = await call({ upload_phase: "transfer", upload_session_id: session, start_offset: String(from) }, buf.subarray(0, bytesRead), 5);
      from = Number(next.start_offset); to = Number(next.end_offset);
      if (from / size >= logged + 0.1) { logged = from / size; console.log(`  uploaded ${Math.round(logged * 100)}%`); }
    }
    if (from !== size) throw new Error(`Facebook stopped at byte ${from} of ${size}`);
  } finally { await fh.close(); }
  // once only: a repeat after a lost answer could publish twice
  const end = await call({ upload_phase: "finish", upload_session_id: session, title, description: text });
  if (end.success !== true) throw new Error("Facebook didn't confirm the finished video");
  return videoId;
}

/** Sets a video's cover picture (a JPEG or PNG). */
export async function setVideoCover(cfg: FbConfig, videoId: string, token: string, image: string): Promise<void> {
  const form = new FormData();
  form.set("access_token", token);
  form.set("is_preferred", "true");
  form.set("source", new Blob([new Uint8Array(await readFile(image))]), path.basename(image));
  const res = await fetch(`https://graph.facebook.com/${cfg.graphVersion}/${videoId}/thumbnails`, { method: "POST", body: form, signal: AbortSignal.timeout(90_000) });
  const json = (await res.json().catch(() => ({}))) as { success?: boolean; error?: { message?: string } };
  if (!res.ok || json.error) throw new Error(`Facebook cover: ${res.status} ${json.error?.message ?? ""}`);
}

/** Facebook's processing state of a video: ready, processing, error… */
export async function reelStatus(cfg: FbConfig, videoId: string, token: string): Promise<string> {
  const r = await graph(cfg, "GET", videoId, { fields: "status" }, token);
  const s = r.status as { video_status?: string; processing_phase?: { status?: string; error?: { message?: string } } } | undefined;
  return s?.processing_phase?.error?.message ? `error: ${s.processing_phase.error.message}` : (s?.video_status ?? "unknown");
}

/** A Reel's numbers; null where Facebook didn't give one. */
export type ReelStats = {
  plays: number | null; reach: number | null; avgWatchMs: number | null; totalWatchMs: number | null;
  likes: number | null; comments: number | null; shares: number | null; followers: number | null;
  /** views by the Page's followers and by everyone else */
  followerViews: number | null; otherViews: number | null;
};
/** Share of plays still watching, 0-1, at even steps from the first frame to the last (post_video_retention_graph). */
export type Curve = number[];

/** The Reel insights we read, and the field each fills. Reach isn't here: Meta retired post_impressions_unique in June 2026 and
 * its replacement answers only on the Reel's post (2026-12-23, checked with workers/facebook-probe.ts). */
export const REEL_METRICS = {
  blue_reels_play_count: "plays",
  post_video_avg_time_watched: "avgWatchMs",
  post_video_view_time: "totalWatchMs",
  post_video_followers: "followers",
  post_video_social_actions: "shares",
} as const;

/** One insight's value: a number, or for social actions the share count out of {SHARE: n, …}. */
export function metricValue(name: string, value: unknown): number | null {
  if (typeof value === "number") return value;
  if (value && typeof value === "object") {
    if (name === "post_video_social_actions") {
      const o = value as Record<string, unknown>;
      const v = o.SHARE ?? o.share ?? o.shares;
      return typeof v === "number" ? v : 0;
    }
  }
  return null;
}

/** Fills stats from a video_insights response. */
export function readInsights(data: unknown, into: ReelStats): void {
  for (const m of (data ?? []) as { name: string; values?: { value: unknown }[] }[]) {
    const key = REEL_METRICS[m.name as keyof typeof REEL_METRICS];
    if (!key) continue;
    const v = metricValue(m.name, m.values?.[m.values.length - 1]?.value);
    if (v !== null) into[key] = v;
  }
}

const RETENTION = "post_video_retention_graph";
/** The retention curve out of a video_insights response ({"0": 1, "1": 0.98, …}); null when Facebook has none yet. */
export function readCurve(data: unknown): Curve | null {
  const v = ((data ?? []) as { name: string; values?: { value: unknown }[] }[]).find((m) => m.name === RETENTION)?.values?.at(-1)?.value;
  if (!v || typeof v !== "object") return null;
  const points = Object.entries(v as Record<string, unknown>).filter((p): p is [string, number] => typeof p[1] === "number").sort((a, b) => Number(a[0]) - Number(b[0])).map((p) => p[1]);
  return points.length > 1 ? points : null;
}

/** Refused for every Reel (a missing permission, a retired metric), not just this one. */
const refusedForGood = (e: unknown) => /\(code (10|190|200)\)|permission|valid insights metric/i.test(e instanceof Error ? e.message : String(e));

/** A Reel's insights and its like and comment counts. Metrics Facebook refuses are left null; one refused for a missing
 * permission is remembered in `bad` and not asked again this run. */
export async function reelStats(cfg: FbConfig, pageId: string, reelId: string, token: string, bad: Set<string>): Promise<ReelStats & { curve: Curve | null }> {
  const s: ReelStats & { curve: Curve | null } = { plays: null, reach: null, avgWatchMs: null, totalWatchMs: null, likes: null, comments: null, shares: null, followers: null, followerViews: null, otherViews: null, curve: null };
  const counted = "likes.summary(true).limit(0),comments.summary(true).limit(0)";
  // a hand-posted one may be stored under its post's id, which has no post_id or views: then only the counts
  const video = await graph(cfg, "GET", reelId, { fields: `${counted},post_id,views` }, token).catch(() => null);
  const counts = video ?? (await graph(cfg, "GET", reelId, { fields: counted }, token).catch(() => null));
  if (counts) {
    s.likes = (counts.likes as { summary?: { total_count?: number } } | undefined)?.summary?.total_count ?? null;
    s.comments = (counts.comments as { summary?: { total_count?: number } } | undefined)?.summary?.total_count ?? null;
  }
  const take = (data: unknown) => { readInsights(data, s); s.curve = readCurve(data) ?? s.curve; };
  const wanted = [...Object.keys(REEL_METRICS), RETENTION].filter((m) => !bad.has(m));
  try {
    if (wanted.length) take((await graph(cfg, "GET", `${reelId}/video_insights`, { metric: wanted.join(",") }, token)).data);
  } catch {
    // one refused metric fails the whole call: ask one by one and remember the ones refused for good
    for (const m of wanted) {
      try { take((await graph(cfg, "GET", `${reelId}/video_insights`, { metric: m }, token)).data); } catch (e) { if (refusedForGood(e)) bad.add(m); }
    }
  }
  // the public counter (it also counts replays) when insights give no plays
  if (s.plays === null && typeof video?.views === "number") s.plays = video.views;
  const post = String(video?.post_id ?? "").split("_").pop();
  if (post && !bad.has(REACH)) {
    try {
      const v = ((await graph(cfg, "GET", `${pageId}_${post}/insights`, { metric: REACH, period: "lifetime" }, token)).data as { values?: { value: unknown }[] }[] | undefined)?.[0]?.values?.at(-1)?.value;
      if (typeof v === "number") s.reach = v;
    } catch (e) { if (refusedForGood(e)) bad.add(REACH); }
  }
  if (post && !bad.has(SPLIT)) {
    try {
      const views = ((await graph(cfg, "GET", `${pageId}_${post}/insights`, { metric: "post_media_view", period: "lifetime", breakdown: SPLIT }, token)).data as { values?: { value: unknown; is_from_followers?: string }[] }[] | undefined)?.[0]?.values ?? [];
      const of = (who: string) => { const v = views.find((x) => x.is_from_followers === who)?.value; return typeof v === "number" ? v : null; };
      s.followerViews = of("1"); s.otherViews = of("0");
    } catch (e) { if (refusedForGood(e)) bad.add(SPLIT); }
  }
  return s;
}
/** People who saw a post at least once. */
const REACH = "post_total_media_view_unique";
const SPLIT = "is_from_followers";

/** The page's name, link and follower counts. */
export async function pageInfo(cfg: FbConfig, page: FbPage, token: string): Promise<{ name: string; link: string | null; followers: number | null; fans: number | null }> {
  const r = await graph(cfg, "GET", page.pageId, { fields: "name,link,followers_count,fan_count" }, token);
  return { name: String(r.name ?? page.name), link: typeof r.link === "string" ? r.link : null,
    followers: typeof r.followers_count === "number" ? r.followers_count : null, fans: typeof r.fan_count === "number" ? r.fan_count : null };
}

const HOUR_MS = 3_600_000, DAY_MS = 24 * HOUR_MS;
/** Posted under so long ago: read again so long after the last reading. */
const REFRESH: readonly (readonly [under: number, every: number])[] = [[3 * DAY_MS, 2 * HOUR_MS], [14 * DAY_MS, 8 * HOUR_MS], [60 * DAY_MS, DAY_MS]];

/** How long after its last reading a Reel is read again: often while it's new, then less, never after 60 days. */
export function refreshAfterMs(postedAgoMs: number): number | null {
  return REFRESH.find(([under]) => postedAgoMs < under)?.[1] ?? null;
}

/** The same in SQL, over the age in ms: the stats jobs ask the database only for what is due, not for everything ever
 * posted (egress, 2026-12-22). */
export function refreshAfterSql(postedAgoMs: Prisma.Sql): Prisma.Sql {
  return Prisma.sql`CASE ${Prisma.join(REFRESH.map(([under, every]) => Prisma.sql`WHEN ${postedAgoMs} < ${under}::float8 THEN ${every}::float8`), " ")} END`;
}
