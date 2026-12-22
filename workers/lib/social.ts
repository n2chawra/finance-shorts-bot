/**
 * Facebook image posts and Stories (owner, 2026-12-18; docs/plans/facebook-posts.md): the day file, the social day,
 * the off switches and the Graph calls. Pure helpers are exported for tests; workers/social.ts posts,
 * workers/social-stats.ts reads the numbers.
 *
 * Page token permissions (Meta docs read 2026-12-18, Graph v27.0):
 *   pages_show_list, pages_read_engagement, pages_manage_posts   /photos, /feed with attached_media, /photo_stories
 *   read_insights (with pages_read_engagement)                   /<post id>/insights
 * The Reels already need the same four. Reading people's comments may also want pages_read_user_content: without it
 * only the comment count stays empty.
 */
import { existsSync, readFileSync } from "node:fs";
import { readFile } from "node:fs/promises";
import path from "node:path";

import { z } from "zod";

import { CATCH_UP_MS, graph, type FbConfig, type FbPage } from "./facebook.ts";
import { istDay, istSlot } from "./publishing.ts";

const DAY_MS = 86_400_000;
/** The social day runs from 09:00 IST to 08:59 the next morning. */
export const DAY_START = "09:00";
const MAX_IMAGE_BYTES = 10 * 1024 * 1024;

// ---------------------------------------------------------------- the day file

const Day = z.string().regex(/^\d{4}-\d\d-\d\d$/);
export const SocialItemSchema = z.object({
  id: z.string().regex(/^S-\d{8}-[a-z0-9]+-\d+$/),
  kind: z.enum(["post", "story"]),
  format: z.string().min(1),
  slot: z.string().regex(/^\d{4}-\d\d-\d\d ([01]\d|2[0-3]):[0-5]\d$/),
  title: z.string().min(1),
  caption: z.string().default(""),
  alt: z.string().default(""),
  images: z.array(z.string().regex(/^[\w.-]+\.(jpg|jpeg|png)$/i)).min(1).max(10),
  quizOf: z.string().nullish(),
  passed: z.boolean(),
}).superRefine((x, ctx) => {
  const bad = (message: string) => ctx.addIssue({ code: "custom", message });
  if (x.kind === "post" && !x.caption.trim()) bad("a post needs a caption");
  if (x.kind === "story" && x.images.length !== 1) bad("a Story has exactly one image");
  if (x.format === "answer" && !x.quizOf) bad("an answer needs quizOf");
});
export type SocialItem = z.infer<typeof SocialItemSchema>;
const DayFile = z.object({ version: z.literal(1), channel: z.string(), day: Day, release: z.string().min(1), items: z.array(z.unknown()) });
export type SocialDay = { day: string; release: string; items: SocialItem[]; problems: string[] };

/** The valid items of a day file, and what is wrong with the others: one bad item never stops the rest. Throws when
 * the file itself isn't this channel's and day's. */
export function parseDay(raw: unknown, channel: string, day: string): SocialDay {
  const f = DayFile.parse(raw);
  if (f.channel !== channel || f.day !== day) throw new Error(`the file says ${f.channel} ${f.day}, expected ${channel} ${day}`);
  const items: SocialItem[] = [], problems: string[] = [], seen = new Set<string>();
  for (const [i, x] of f.items.entries()) {
    const name = String((x as { id?: unknown } | null)?.id ?? `item ${i + 1}`);
    const r = SocialItemSchema.safeParse(x);
    if (!r.success) { problems.push(`${name}: ${r.error.issues.map((e) => `${e.path.join(".")} ${e.message}`.trim()).join("; ")}`); continue; }
    const why = !r.data.id.startsWith(`S-${day.replaceAll("-", "")}-`) ? `the id isn't of ${day}`
      : socialDayOf(slotDate(r.data.slot)) !== day ? `slot ${r.data.slot} is outside social day ${day}`
      : seen.has(r.data.id) ? "the id is there twice" : null;
    if (why) { problems.push(`${name}: ${why}`); continue; }
    seen.add(r.data.id);
    items.push(r.data);
  }
  return { day, release: f.release, items, problems };
}

/** The day file in the checkout, or null when that day has none. */
export function loadDay(root: string, channel: string, day: string): SocialDay | null {
  const file = path.join(root, "channels", channel, "social", `${day}.json`);
  return existsSync(file) ? parseDay(JSON.parse(readFileSync(file, "utf8")), channel, day) : null;
}

// ---------------------------------------------------------------- the social day and its slots

/** The instant of a "YYYY-MM-DD HH:MM" IST slot. */
export const slotDate = (slot: string): Date => istSlot(slot.slice(0, 10), slot.slice(11));

/** The social day an instant falls in: before 09:00 IST it is still yesterday's. */
export const socialDayOf = (at: Date): string => istDay(new Date(at.getTime() - 9 * 3_600_000));

/** The slot of a time of social day `day`: one before 09:00 falls on the next calendar date. */
export function slotOf(day: string, time: string): string {
  const date = time < DAY_START ? istDay(new Date(istSlot(day, "12:00").getTime() + DAY_MS)) : day;
  return `${date} ${time}`;
}

/** Whether a slot has come and is under 3 hours old (GitHub starts cron runs late). */
export function isDue(slot: string, now: Date): boolean {
  const ago = now.getTime() - slotDate(slot).getTime();
  return ago >= 0 && ago < CATCH_UP_MS;
}

/** The social days whose slots can be due now: this one, and the one of 3 hours ago. */
export const daysToRead = (now: Date): string[] => [...new Set([socialDayOf(new Date(now.getTime() - CATCH_UP_MS)), socialDayOf(now)])];

/** Whether a kind goes out on a Page: the config's `enabled` and the dashboard's switch (Channel.settings, unset = on). */
export function kindOn(page: FbPage, settings: unknown, kind: "post" | "story"): boolean {
  if (!page.social) return false;
  const own = (settings && typeof settings === "object" ? settings : {}) as { socialPosts?: unknown; socialStories?: unknown };
  return kind === "post" ? page.social.posts.enabled && own.socialPosts !== false : page.social.stories.enabled && own.socialStories !== false;
}

// ---------------------------------------------------------------- what to do with an item

export const MAX_SOCIAL_TRIES = 3;
/** A row still "posting" this long after its claim is a run that died: Facebook may or may not have the post. */
export const STALE_CLAIM_MS = 30 * 60_000;
export type SocialRow = { id: string; state: string; tries: number; claimedAt: Date };
/**
 * new: never tried. retry: the last try certainly didn't reach the Page. lookup: Facebook may have it, so the Page is
 * read first. wait: another run has it now. done: posted, or out of tries.
 */
export function actionFor(row: Omit<SocialRow, "id"> | null | undefined, now: Date): "new" | "retry" | "lookup" | "wait" | "done" {
  if (!row) return "new";
  if (row.state === "posted") return "done";
  if (row.state === "unsure") return "lookup";
  if (row.state === "posting") return now.getTime() - row.claimedAt.getTime() >= STALE_CLAIM_MS ? "lookup" : "wait";
  return row.tries < MAX_SOCIAL_TRIES ? "retry" : "done";
}

/** Whether a Page's run has anything to do: a post whose fate isn't known yet, or a due item that isn't out. `rows` are
 * the Page's unsettled rows and those of its due items; most hourly runs stop here (egress, 2026-12-22). */
export function hasWork(due: { id: string }[], rows: SocialRow[], now: Date): boolean {
  return rows.some((r) => actionFor(r, now) === "lookup") || due.some((x) => !rows.some((r) => r.id === x.id && r.state === "posted"));
}

/** The items to post now, in slot order: due, passed, switched on, and an answer only with its quiz out (or due just before it). */
export function duePosts<T extends SocialItem>(items: T[], now: Date, on: (kind: "post" | "story") => boolean, posted: ReadonlySet<string>): { due: T[]; skipped: string[] } {
  const due: T[] = [], skipped: string[] = [];
  for (const x of [...items].sort((a, b) => a.slot.localeCompare(b.slot) || a.id.localeCompare(b.id))) {
    if (!isDue(x.slot, now) || posted.has(x.id)) continue;
    if (!x.passed) skipped.push(`${x.id}: not passed`);
    else if (!on(x.kind)) skipped.push(`${x.id}: ${x.kind === "post" ? "image posts" : "Stories"} are switched off`);
    else if (x.quizOf && !posted.has(x.quizOf) && !due.some((q) => q.id === x.quizOf)) skipped.push(`${x.id}: its quiz ${x.quizOf} didn't go out`);
    else due.push(x);
  }
  return { due, skipped };
}

// ---------------------------------------------------------------- Graph calls

/** A failed publish. `maybe`: Facebook may have published it anyway, so it must be looked up before another try. */
export class PublishError extends Error {
  readonly maybe: boolean;
  constructor(message: string, maybe: boolean) { super(message); this.maybe = maybe; }
}

/** Whether Facebook may have done the work despite this answer (error null: an answer we can't read). */
export function maybeAccepted(status: number, error: { code?: number; is_transient?: boolean } | null): boolean {
  if (!error) return true;
  return status >= 500 || error.is_transient === true || error.code === 1 || error.code === 2;
}

/** A POST whose outcome is told apart: done, refused, or not known. The token stays in the body. */
async function post(cfg: FbConfig, p: string, fields: Record<string, string>, token: string, file?: { name: string; blob: Blob }): Promise<Record<string, unknown>> {
  const form = new FormData();
  for (const [k, v] of Object.entries(fields)) form.set(k, v);
  form.set("access_token", token);
  if (file) form.set("source", file.blob, file.name);
  let res: Response;
  try {
    res = await fetch(`https://graph.facebook.com/${cfg.graphVersion}/${p}`, { method: "POST", body: form, signal: AbortSignal.timeout(90_000) });
  } catch (e) {
    throw new PublishError(`Facebook POST ${p}: no answer (${e instanceof Error ? e.message : String(e)})`, true);
  }
  const json = (await res.json().catch(() => null)) as Record<string, unknown> | null;
  const err = (json?.error ?? null) as { message?: string; code?: number; is_transient?: boolean } | null;
  if (!res.ok || !json || err) throw new PublishError(`Facebook POST ${p}: ${res.status} ${err?.message ?? "unreadable answer"} (code ${err?.code ?? "?"})`, maybeAccepted(res.status, err));
  return json;
}

async function image(file: string): Promise<{ name: string; blob: Blob }> {
  const data = await readFile(file);
  if (!data.length || data.length > MAX_IMAGE_BYTES) throw new Error(`${path.basename(file)} is ${data.length} bytes (Facebook takes up to 10 MB)`);
  return { name: path.basename(file), blob: new Blob([new Uint8Array(data)], { type: /\.png$/i.test(file) ? "image/png" : "image/jpeg" }) };
}

/** Uploads a photo without publishing it (Facebook deletes it after a day if nothing uses it); returns its id. */
async function uploadPhoto(cfg: FbConfig, page: FbPage, token: string, file: string, alt: string): Promise<string> {
  try {
    const r = await post(cfg, `${page.pageId}/photos`, { published: "false", ...(alt ? { alt_text_custom: alt } : {}) }, token, await image(file));
    if (!r.id) throw new Error("Facebook gave no photo id");
    return String(r.id);
  } catch (e) {
    // nothing is on the Page yet, so whatever happened here is safe to try again
    throw new PublishError(e instanceof Error ? e.message : String(e), false);
  }
}

/**
 * Publishes one item and returns its post id. One image: /photos. Several: unpublished photos, then /feed with
 * attached_media. Story: an unpublished photo, then /photo_stories. `onPhotos` records the uploaded photo ids before
 * the call that publishes.
 */
export async function publishItem(cfg: FbConfig, page: FbPage, token: string, item: SocialItem, files: string[], onPhotos: (ids: string[]) => Promise<void>): Promise<string> {
  let r: Record<string, unknown>;
  if (item.kind === "post" && files.length === 1) {
    r = await post(cfg, `${page.pageId}/photos`, { published: "true", caption: item.caption, ...(item.alt ? { alt_text_custom: item.alt } : {}) }, token, await image(files[0]!));
  } else {
    const ids: string[] = [];
    for (const f of files) ids.push(await uploadPhoto(cfg, page, token, f, item.alt));
    await onPhotos(ids);
    r = item.kind === "story"
      ? await post(cfg, `${page.pageId}/photo_stories`, { photo_id: ids[0]! }, token)
      : await post(cfg, `${page.pageId}/feed`, { message: item.caption, ...Object.fromEntries(ids.map((id, i) => [`attached_media[${i}]`, JSON.stringify({ media_fbid: id })])) }, token);
  }
  const id = String(r.post_id ?? r.id ?? "");
  if (!id) throw new PublishError("Facebook gave no post id", true);
  return id;
}

const flat = (s: string) => s.replace(/\s+/g, " ").trim();
type Listed = { id?: string; message?: string; created_time?: string; post_id?: string; media_id?: string; creation_time?: string | number; url?: string };

/** Facebook's times: ISO text, or seconds since 1970. */
const timeOf = (t: string | number | undefined): number => (t === undefined ? NaN : /^\d+$/.test(String(t)) ? Number(t) * 1000 : Date.parse(String(t)));

export type Wanted = { caption: string; photoIds: string[]; claimedAt: Date; taken: ReadonlySet<string> };

/** Our item among what the Page published since the claim: a post by its caption; a Story by its photo, else by a
 * Story made in the minutes after the claim that no other item of ours holds. */
export function findPublished(kind: "post" | "story", listed: Listed[], want: Wanted): { id: string; url: string | null } | null {
  const free = listed.map((x) => ({ ...x, pid: String(x.post_id ?? x.id ?? "") })).filter((x) => x.pid && !want.taken.has(x.pid));
  const soon = (x: Listed) => { const after = timeOf(x.creation_time) - want.claimedAt.getTime(); return after >= -60_000 && after < 15 * 60_000; };
  const hit = kind === "post"
    ? free.find((x) => flat(x.message ?? "") === flat(want.caption))
    : free.find((x) => x.media_id && want.photoIds.includes(String(x.media_id))) ?? free.find(soon);
  return hit ? { id: hit.pid, url: hit.url ?? null } : null;
}

/** Looks on the Page for an item whose publish call had no clear answer. Throws when the Page can't be read. */
export async function lookUp(cfg: FbConfig, page: FbPage, token: string, kind: "post" | "story", want: Wanted): Promise<{ id: string; url: string | null } | null> {
  const since = String(Math.floor(want.claimedAt.getTime() / 1000) - 120);
  const r = kind === "post"
    ? await graph(cfg, "GET", `${page.pageId}/published_posts`, { fields: "id,message,created_time", since, limit: "50" }, token)
    : await graph(cfg, "GET", `${page.pageId}/stories`, { since, limit: "50" }, token);
  return findPublished(kind, (r.data ?? []) as Listed[], want);
}

/** The post's or Story's link, or null. */
export async function permalinkOf(cfg: FbConfig, page: FbPage, token: string, kind: "post" | "story", fbId: string): Promise<string | null> {
  try {
    if (kind === "post") return String((await graph(cfg, "GET", fbId, { fields: "permalink_url" }, token)).permalink_url ?? "") || null;
    const r = await graph(cfg, "GET", `${page.pageId}/stories`, { limit: "25" }, token);
    return ((r.data ?? []) as Listed[]).find((x) => String(x.post_id) === fbId)?.url ?? null;
  } catch { return null; }
}

// ---------------------------------------------------------------- permissions

export const NEEDED_SCOPES: { scope: string; why: string; required: boolean }[] = [
  { scope: "pages_show_list", why: "posting", required: true },
  { scope: "pages_read_engagement", why: "posting, and finding a post after an unclear answer", required: true },
  { scope: "pages_manage_posts", why: "posting", required: true },
  { scope: "read_insights", why: "reach, views and clicks", required: true },
  { scope: "pages_read_user_content", why: "comment counts, if Facebook refuses them", required: false },
];

/** The permissions a Page token carries. */
export async function tokenScopes(cfg: FbConfig, token: string): Promise<string[]> {
  const r = await graph(cfg, "GET", "debug_token", { input_token: token }, token);
  const d = (r.data ?? {}) as { is_valid?: boolean; scopes?: string[]; error?: { message?: string } };
  if (d.is_valid === false) throw new Error(`the token isn't valid: ${d.error?.message ?? "no reason given"}`);
  if (!d.scopes) throw new Error("no permissions in Facebook's answer");
  return d.scopes;
}

// ---------------------------------------------------------------- numbers

export type SocialNumbers = { reach: number | null; views: number | null; reactions: number | null; comments: number | null; shares: number | null; clicks: number | null };
export const NO_NUMBERS: SocialNumbers = { reach: null, views: null, reactions: null, comments: null, shares: null, clicks: null };
/** Meta's docs (2026-12-18): post_impressions and post_impressions_unique are gone; these two media metrics replace them. */
export const POST_METRICS: Record<string, "reach" | "views" | "clicks"> = { post_total_media_view_unique: "reach", post_media_view: "views", post_clicks: "clicks" };

export function readPostInsights(data: unknown, into: SocialNumbers): void {
  for (const m of (data ?? []) as { name: string; values?: { value: unknown }[] }[]) {
    const key = POST_METRICS[m.name], v = m.values?.at(-1)?.value;
    if (key && typeof v === "number") into[key] = v;
  }
}

/** A post's reactions, comments and shares. Facebook leaves `shares` out when there are none. */
export function readCounts(r: Record<string, unknown>, into: SocialNumbers): void {
  const total = (x: unknown) => (x as { summary?: { total_count?: number } } | undefined)?.summary?.total_count ?? null;
  into.reactions = total(r.reactions);
  into.comments = total(r.comments);
  into.shares = (r.shares as { count?: number } | undefined)?.count ?? 0;
}

const isRefused = (e: unknown) => /\(code (10|190|200)\)|permission|valid insights metric/i.test(e instanceof Error ? e.message : String(e));

/** An item's numbers; what Facebook refuses stays null, and what it refuses for good isn't asked again this run (`bad`,
 * per kind). Meta names no Story metrics since June 2026, so a Story is asked for the post ones. */
export async function socialNumbers(cfg: FbConfig, fbId: string, kind: string, token: string, bad: Set<string>): Promise<SocialNumbers> {
  const s = { ...NO_NUMBERS };
  // one refused field fails the whole call: then without the comments, the field that may need another permission
  for (const [name, fields] of [["comments", "shares,reactions.summary(total_count).limit(0),comments.summary(true).limit(0)"], ["counts", "shares,reactions.summary(total_count).limit(0)"]] as const) {
    if (bad.has(`${kind}:${name}`)) continue;
    try { readCounts(await graph(cfg, "GET", fbId, { fields }, token), s); break; } catch (e) { if (kind === "story" || isRefused(e)) bad.add(`${kind}:${name}`); }
  }
  const wanted = Object.keys(POST_METRICS).filter((m) => !bad.has(`${kind}:${m}`));
  if (!wanted.length) return s;
  try {
    readPostInsights((await graph(cfg, "GET", `${fbId}/insights`, { metric: wanted.join(","), period: "lifetime" }, token)).data, s);
  } catch {
    for (const m of wanted) {
      try { readPostInsights((await graph(cfg, "GET", `${fbId}/insights`, { metric: m, period: "lifetime" }, token)).data, s); } catch (e) {
        if (isRefused(e)) bad.add(`${kind}:${m}`);
      }
    }
  }
  return s;
}

// ---------------------------------------------------------------- metrics/social.json

type PostRow = { id: string; kind: string; format: string; title: string; postedAt: Date };
export type StatRow = SocialNumbers & { postId: string; at: Date };
const numbersOf = (s: StatRow | undefined): SocialNumbers => (s ? { reach: s.reach, views: s.views, reactions: s.reactions, comments: s.comments, shares: s.shares, clicks: s.clicks } : { ...NO_NUMBERS });

/** metrics/social.json. `at` is the newest reading (or post), not the clock, so an unchanged file isn't committed again. */
export function socialMetrics(posts: PostRow[], latest: StatRow[], at48h: StatRow[]) {
  const now = new Map(latest.map((s) => [s.postId, s])), two = new Map(at48h.map((s) => [s.postId, s]));
  const newest = Math.max(0, ...posts.map((p) => p.postedAt.getTime()), ...latest.map((s) => s.at.getTime()));
  return {
    at: newest ? new Date(newest).toISOString() : null,
    posts: posts.map((p) => ({ id: p.id, kind: p.kind, format: p.format, title: p.title, postedAt: p.postedAt.toISOString(),
      ...numbersOf(now.get(p.id)), at48h: two.has(p.id) ? numbersOf(two.get(p.id)) : null })),
  };
}
