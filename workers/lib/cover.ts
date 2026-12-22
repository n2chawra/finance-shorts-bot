/**
 * Which of a long video's three thumbnails goes up (owner, 2026-11-11: "give 3 thumbnails so that I can pick
 * the best one, and if I don't, rate it yourself and pick it before upload"): the owner's pick on the dashboard
 * (style.thumbPick), else the one Studio rated best (style.thumbs[].picked), else thumbnail.png. The JPEG
 * beside each PNG goes first: PNG covers can pass YouTube's 2 MB limit (2026-11-03).
 */
import { existsSync } from "node:fs";
import path from "node:path";

import type { PrismaClient } from "@prisma/client";

export type ThumbEntry = { file: string; picked?: boolean | null; score?: number | null; why?: string | null; pattern?: string | null };
const FILE = /^thumbnail(-[bc])?\.png$/;

export function pickedThumb(style: unknown): string {
  const s = (style ?? {}) as { thumbPick?: { file?: unknown } | null; thumbs?: ThumbEntry[] | null };
  const owner = s.thumbPick?.file;
  if (typeof owner === "string" && FILE.test(owner)) return owner;
  const studio = (s.thumbs ?? []).find((t) => t && t.picked && FILE.test(t.file));
  return studio?.file ?? "thumbnail.png";
}

export function coverFile(dir: string, style: unknown, exists: (f: string) => boolean = existsSync): string | null {
  const pick = pickedThumb(style);
  const names = [pick.replace(/\.png$/, ".jpg"), pick, "thumbnail.jpg", "thumbnail.png"];
  return names.map((f) => path.join(dir, f)).find((f) => exists(f)) ?? null;
}

/** A queued video's thumbnails from its manifest, so a redone set (and Studio's new pick) reaches the
 * dashboard and the publisher; the owner's own pick is kept unless its file no longer exists in the set. */
export function syncThumbs(style: Record<string, unknown>, thumbs: ThumbEntry[] | undefined): Record<string, unknown> | null {
  if (!thumbs?.length || JSON.stringify(style.thumbs ?? null) === JSON.stringify(thumbs)) return null;
  const next: Record<string, unknown> = { ...style, thumbs };
  const owner = (style.thumbPick as { file?: string } | undefined)?.file;
  if (owner && !thumbs.some((t) => t.file === owner)) delete next.thumbPick;
  return next;
}

/** Whether an upload of the last COVER_DAYS days still needs our cover on YouTube (owner, 2026-11-22: "it is costing
 * me views"): never set, and tried under COVER_TRIES times. The publisher sets a few a run (COVERS_PER_RUN). The
 * default channel's older uploads carry no mark but did get their cover (the 22 Nov path bug only hit the other
 * channels), so only a marked one is retried there. */
export const COVER_DAYS = 21, COVER_TRIES = 3, COVERS_PER_RUN = 4;
/** A channel YouTube won't let set covers yet (not phone-verified) is asked again every REFUSED_RETRY_H hours, without
 * using up its tries, so the covers go up within hours of the owner verifying it (23 Nov: 3 channels refused). */
export const REFUSED_RETRY_H = 6;
export const isPermissionRefusal = (why: string) => /permission|verif/i.test(why);
export function needsCover(style: unknown, isDefaultChannel: boolean, now: number = Date.now(), force = false): boolean {
  const s = (style && typeof style === "object" ? style : {}) as { coverSetAt?: unknown; coverTries?: unknown; coverRefusedAt?: unknown };
  if (s.coverSetAt) return false;
  if (typeof s.coverRefusedAt === "string") return now - Date.parse(s.coverRefusedAt) >= REFUSED_RETRY_H * 3_600_000;
  const tries = Number(s.coverTries ?? 0) || 0;
  if (tries >= COVER_TRIES && !force) return false;
  return !isDefaultChannel || s.coverTries !== undefined;
}

/** An upload without our cover, with the style keys its cover is chosen by (`coverFile`, `coverTries`). */
export type CoverMiss = { id: string; youtubeId: string; style: unknown };

/** The channel's recent uploads that `needsCover` says yes to: refused ones last, newest first, COVERS_PER_RUN of them
 * (60 with `force`). The rule is asked of the database, so a run with every cover in place gets nothing back (it read
 * every style of three weeks, 224 KB an hour; egress, 2026-12-22); `needsCover` still has the last word. */
export async function missingCovers(prisma: PrismaClient, channelId: string, isDefaultChannel: boolean, now = Date.now(), force = false): Promise<CoverMiss[]> {
  const since = new Date(now - COVER_DAYS * 86_400_000), askAgain = new Date(now - REFUSED_RETRY_H * 3_600_000).toISOString();
  const rows = await prisma.$queryRaw<CoverMiss[]>`
    SELECT v.id, u."youtubeId", jsonb_strip_nulls(jsonb_build_object('coverTries', v.style->'coverTries', 'coverRefusedAt', v.style->'coverRefusedAt',
             'thumbPick', v.style->'thumbPick', 'thumbs', v.style->'thumbs')) AS style
    FROM "Upload" u JOIN "Video" v ON v.id = u."videoId"
    WHERE v."channelId" = ${channelId} AND v."deletedAt" IS NULL AND u."youtubeId" IS NOT NULL AND u."publishAt" >= ${since}
      AND u.state IN ('scheduled', 'uploaded', 'published') AND coalesce(v.style->>'coverSetAt', '') = ''
      AND CASE WHEN jsonb_typeof(v.style->'coverRefusedAt') = 'string' THEN ${force}::boolean OR v.style->>'coverRefusedAt' <= ${askAgain} COLLATE "C"
               ELSE (${force}::boolean OR coalesce(v.style->'coverTries', '0') < to_jsonb(${COVER_TRIES}::int)) AND (${!isDefaultChannel}::boolean OR v.style ? 'coverTries') END
    ORDER BY v.style ? 'coverRefusedAt', u."publishAt" DESC LIMIT ${force ? 60 : COVERS_PER_RUN}`;
  return rows.filter((r) => needsCover(r.style, isDefaultChannel, force ? Infinity : now, force));
}
