/**
 * Facebook Reels for a channel's Shorts (owner, 2026-12-14): config, slot maths, captions and the Graph API
 * calls. Pure helpers are exported for tests; workers/facebook.ts runs them.
 */
import { readFileSync, statSync } from "node:fs";
import { readFile } from "node:fs/promises";
import path from "node:path";

import { z } from "zod";

import { istDay, istSlot } from "./publishing.ts";

const Page = z.object({ pageId: z.string(), name: z.string(), times: z.array(z.string().regex(/^\d\d:\d\d$/)) });
const Config = z.object({ graphVersion: z.string(), appId: z.string(), pages: z.record(z.string(), Page) });
export type FbConfig = z.infer<typeof Config>;
export type FbPage = z.infer<typeof Page>;

export function loadConfig(root: string): FbConfig {
  return Config.parse(JSON.parse(readFileSync(path.join(root, "config", "facebook.json"), "utf8")));
}

/** A slot passed this long ago without a post is still filled (GitHub starts cron runs late). */
export const CATCH_UP_MS = 3 * 3_600_000;
/** Facebook takes Reels of 3 to 90 seconds. */
export const MAX_REEL_SEC = 90;
export const MAX_TRIES = 3;

/** The slot keys (`YYYY-MM-DD HH:MM` IST) that have passed in the last CATCH_UP_MS. */
export function dueSlots(times: string[], now: Date): string[] {
  const out: string[] = [];
  for (const day of new Set([istDay(new Date(now.getTime() - CATCH_UP_MS)), istDay(now)])) {
    for (const t of times) {
      const at = istSlot(day, t).getTime();
      if (at <= now.getTime() && now.getTime() - at < CATCH_UP_MS) out.push(`${day} ${t}`);
    }
  }
  return out;
}

/** Letters and digits only (any script), lower case: how a title is matched to a Reel's caption. */
export const norm = (s: string) => s.normalize("NFC").toLowerCase().replace(/[^\p{L}\p{N}\p{M}]+/gu, "");

/** Whether a Reel's caption is this video's: it holds the title, or the description's opening (the owner's
 * hand-posted Reels of 13 Dec 2026 carry the YouTube description, not the title). */
export function captionMatches(caption: string, title: string, description = ""): boolean {
  const c = norm(caption);
  const t = norm(title);
  const d = norm(description).slice(0, 40);
  return (t.length >= 8 && c.includes(t)) || (d.length >= 20 && c.includes(d));
}

/** The Reel's caption: title, then the YouTube description without the Shorts tag. */
export function caption(meta: { title: string; description: string }): string {
  const body = meta.description.replace(/#Shorts\b\s?/g, "").trim();
  return `${meta.title}\n\n${body}`.slice(0, 2200);
}

export type FbStyle = { postId?: string; slot?: string; postedAt?: string; manual?: boolean; tries?: number; error?: string };
export const fbOf = (style: unknown): FbStyle => ((style ?? {}) as { facebook?: FbStyle }).facebook ?? {};
export const isPosted = (style: unknown) => Boolean(fbOf(style).postId);

/** Graph API call; POST bodies carry the token so it never lands in a URL or a log. */
async function graph(cfg: FbConfig, method: "GET" | "POST", p: string, params: Record<string, string>, token: string): Promise<Record<string, unknown>> {
  const base = `https://graph.facebook.com/${cfg.graphVersion}/${p}`;
  const body = new URLSearchParams({ ...params, access_token: token });
  const res = method === "GET"
    ? await fetch(`${base}?${body}`)
    : await fetch(base, { method: "POST", body });
  const json = (await res.json().catch(() => ({}))) as Record<string, unknown>;
  if (!res.ok || json.error) {
    const err = (json.error ?? {}) as { message?: string; code?: number };
    throw new Error(`Facebook ${method} ${p}: ${res.status} ${err.message ?? ""} (code ${err.code ?? "?"})`);
  }
  return json;
}

export type PageReel = { id: string; description: string; created: string };

/** The page's Reels, newest first (up to 200). */
export async function pageReels(cfg: FbConfig, page: FbPage, token: string): Promise<PageReel[]> {
  const out: PageReel[] = [];
  let after: string | undefined;
  for (let i = 0; i < 4; i++) {
    const r = await graph(cfg, "GET", `${page.pageId}/video_reels`, { fields: "id,description,created_time", limit: "50", ...(after ? { after } : {}) }, token);
    const data = (r.data ?? []) as { id: string; description?: string; created_time: string }[];
    out.push(...data.map((d) => ({ id: d.id, description: d.description ?? "", created: d.created_time })));
    after = (r.paging as { cursors?: { after?: string }; next?: string } | undefined)?.next ? (r.paging as { cursors: { after: string } }).cursors.after : undefined;
    if (!after) break;
  }
  return out;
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

/** Facebook's processing state of a video: ready, processing, error… */
export async function reelStatus(cfg: FbConfig, videoId: string, token: string): Promise<string> {
  const r = await graph(cfg, "GET", videoId, { fields: "status" }, token);
  const s = r.status as { video_status?: string; processing_phase?: { status?: string; error?: { message?: string } } } | undefined;
  return s?.processing_phase?.error?.message ? `error: ${s.processing_phase.error.message}` : (s?.video_status ?? "unknown");
}
