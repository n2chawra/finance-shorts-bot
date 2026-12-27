/**
 * Instagram Reels (owner, 2026-12-22): Graph API calls and slot maths for workers/instagram.ts. The Instagram account
 * is reached through the Facebook Page it is linked to, with that Page's token (FB_PAGE_TOKENS).
 */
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

/** A day's Shorts are those made after this: the posting time of the day before. Never the date in the id: a video run
 * that starts at 21:45 numbers the next day's Shorts with the evening it began (2026-12-27: none went out). */
export const madeSince = (time: string, day: string): Date => new Date(istSlot(day, time).getTime() - 86_400_000);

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

/** Instagram's upload server refuses a good file at random: 400 "Request processing failed", said to be final, and the same
 * bytes are taken a minute later (probed 2026-12-23: workers/instagram-probe.ts). So an upload gets this many goes a run. */
export const UPLOAD_GOES = 6;
const pause = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/** Uploads an mp4 as an unpublished Reel; returns its container id. A refused upload is looked at first, because
 * Instagram sometimes kept the whole video anyway, then sent again into a new container. */
export async function uploadReel(cfg: FbConfig, igId: string, token: string, file: string, caption: string, sleep = pause): Promise<string> {
  const body = await readFile(file);
  let why = "";
  for (let go = 1; go <= UPLOAD_GOES; go++) {
    try {
      const made = await graph(cfg, "POST", `${igId}/media`, { media_type: "REELS", upload_type: "resumable", caption, share_to_feed: "true" }, token);
      const id = String(made.id ?? "");
      if (!id) throw new Error("Instagram gave no container id");
      why = await sendBytes(cfg, id, token, body);
      if (!why || (await keptAnyway(cfg, id, token, sleep))) return id;
    } catch (e) {
      why = e instanceof Error ? e.message : String(e);
      if (/code (10|190|200)\)/.test(why)) throw e;   // the token or a permission: another go can't help
    }
    console.log(`  upload ${go} of ${UPLOAD_GOES} refused: ${why}`);
    if (go < UPLOAD_GOES) await sleep(go * 10_000);
  }
  throw new Error(`${why} (${UPLOAD_GOES} uploads refused)`);
}

/** Sends the video into its container; "" when Instagram took it, else what it said. */
async function sendBytes(cfg: FbConfig, id: string, token: string, body: Uint8Array): Promise<string> {
  const up = await fetch(`https://rupload.facebook.com/ig-api-upload/${cfg.graphVersion}/${id}`, {
    method: "POST", headers: { authorization: `OAuth ${token}`, offset: "0", file_size: String(body.length) }, body: body as BodyInit,
  });
  const json = (await up.json().catch(() => ({}))) as { success?: boolean; message?: string; debug_info?: { message?: string } };
  return up.ok && json.success ? "" : `Instagram upload: ${up.status} ${json.debug_info?.message ?? json.message ?? ""}`;
}

async function keptAnyway(cfg: FbConfig, id: string, token: string, sleep: (ms: number) => Promise<void>): Promise<boolean> {
  for (let i = 0; i < 4; i++) {
    await sleep(5_000);
    const { code } = await containerStatus(cfg, id, token);
    if (code !== "IN_PROGRESS") return code === "FINISHED";
  }
  return false;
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
