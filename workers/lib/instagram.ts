/**
 * Instagram Reels (owner, 2026-12-22): Graph API calls and slot maths for workers/instagram.ts. The Instagram account
 * is reached through the Facebook Page it is linked to, with that Page's token (FB_PAGE_TOKENS).
 */
import { statSync } from "node:fs";
import { readFile } from "node:fs/promises";

import { graph, type FbConfig, type FbPage } from "./facebook.ts";
import { istDay, istSlot } from "./publishing.ts";

/** Permissions the Page token needs on top of Facebook's. */
export const IG_SCOPES = ["instagram_basic", "instagram_content_publish"];
/** A run may start this long before the posting time: it gets the videos ready and waits. */
export const PREPARE_MS = 30 * 60_000;
/** A run that starts late still posts until this long after the posting time. */
export const LATE_MS = 3 * 3_600_000;
export const MAX_TRIES = 3;
const MAX_HASHTAGS = 5;

export type IgStyle = { postId?: string; containerId?: string; slot?: string; postedAt?: string; tries?: number; error?: string };

/** Today's posting time when `now` is inside its window, else null. */
export function dueSlot(time: string, now: Date): { day: string; at: Date } | null {
  const day = istDay(now), at = istSlot(day, time), late = now.getTime() - at.getTime();
  return late >= -PREPARE_MS && late < LATE_MS ? { day, at } : null;
}

/** The ids of a day's Shorts start with this (`v-YYYYMMDD-NN`). */
export const idPrefix = (day: string) => `v-${day.replaceAll("-", "")}-`;

/** Instagram takes a caption of 2,200 characters; the first few hashtags are kept, without the Shorts one. */
export function igCaption(meta: { title: string; description: string }): string {
  let n = 0;
  const body = meta.description.replace(/#Shorts\b\s?/gi, "").replace(/#[\p{L}\p{M}\p{N}_]+\s?/gu, (t) => (++n <= MAX_HASHTAGS ? t : "")).trim();
  return `${meta.title}\n\n${body}`.slice(0, 2200);
}

/** The Instagram account linked to the Page. */
export async function igAccount(cfg: FbConfig, page: FbPage, token: string): Promise<{ id: string; username: string }> {
  const r = await graph(cfg, "GET", page.pageId, { fields: "instagram_business_account{id,username}" }, token);
  const a = r.instagram_business_account as { id?: string; username?: string } | undefined;
  if (!a?.id) throw new Error(`no Instagram account is linked to the Facebook Page ${page.name}, or the token lacks instagram_basic`);
  if (page.instagram && a.username !== page.instagram.username) throw new Error(`the Page ${page.name} is linked to @${a.username}, not @${page.instagram.username}`);
  return { id: a.id, username: a.username ?? "" };
}

/** Uploads an mp4 as an unpublished Reel; returns its container id. */
export async function uploadReel(cfg: FbConfig, igId: string, token: string, file: string, caption: string): Promise<string> {
  const made = await graph(cfg, "POST", `${igId}/media`, { media_type: "REELS", upload_type: "resumable", caption, share_to_feed: "true" }, token);
  const id = String(made.id ?? "");
  if (!id) throw new Error("Instagram gave no container id");
  const up = await fetch(`https://rupload.facebook.com/ig-api-upload/${cfg.graphVersion}/${id}`, {
    method: "POST", headers: { authorization: `OAuth ${token}`, offset: "0", file_size: String(statSync(file).size) }, body: await readFile(file),
  });
  const json = (await up.json().catch(() => ({}))) as { success?: boolean; message?: string; debug_info?: { message?: string } };
  if (!up.ok || !json.success) throw new Error(`Instagram upload: ${up.status} ${json.debug_info?.message ?? json.message ?? ""}`);
  return id;
}

export async function containerStatus(cfg: FbConfig, id: string, token: string): Promise<{ code: string; detail: string }> {
  const r = await graph(cfg, "GET", id, { fields: "status_code,status" }, token);
  return { code: String(r.status_code ?? ""), detail: String(r.status ?? "") };
}

export async function publishReel(cfg: FbConfig, igId: string, token: string, containerId: string): Promise<string> {
  const r = await graph(cfg, "POST", `${igId}/media_publish`, { creation_id: containerId }, token);
  if (!r.id) throw new Error("Instagram gave no post id");
  return String(r.id);
}
