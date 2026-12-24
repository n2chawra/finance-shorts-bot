/**
 * The channels the workers serve, each with its own YouTube refresh token and settings
 * (docs/plans/multi-channel.md). Tokens are stored AES-256-GCM encrypted in Channel.refreshTokenEnc
 * with a key derived from SESSION_SECRET (the dashboard's "Connect YouTube" writes them). Channel #1
 * falls back to the YT_REFRESH_TOKEN secret until its token is moved into the database.
 */
import { createCipheriv, createDecipheriv, randomBytes, scryptSync } from "node:crypto";

import type { Channel, PrismaClient } from "@prisma/client";
import { z } from "zod";

import { CHANNEL_ONE, liveInRepo } from "./channels.ts";
import { SettingsSchema, type Settings } from "./settings.ts";

const SALT = "finance-shorts-bot:youtube-refresh-token:v1";

function key(secret: string | undefined = process.env.SESSION_SECRET): Buffer {
  if (!secret || secret.length < 16) throw new Error("SESSION_SECRET is not set (needed to read and store channel tokens)");
  return scryptSync(secret, SALT, 32);
}

/** "v1.<iv>.<tag>.<ciphertext>", base64url parts. */
export function encryptToken(token: string, secret?: string): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key(secret), iv);
  const data = Buffer.concat([cipher.update(token, "utf8"), cipher.final()]);
  return ["v1", iv, cipher.getAuthTag(), data].map((p) => (typeof p === "string" ? p : p.toString("base64url"))).join(".");
}

export function decryptToken(sealed: string, secret?: string): string {
  const [v, iv, tag, data] = sealed.split(".");
  if (v !== "v1" || !iv || !tag || !data) throw new Error("unknown token format");
  const decipher = createDecipheriv("aes-256-gcm", key(secret), Buffer.from(iv, "base64url"));
  decipher.setAuthTag(Buffer.from(tag, "base64url"));
  return Buffer.concat([decipher.update(Buffer.from(data, "base64url")), decipher.final()]).toString("utf8");
}

/** A channel's sign-in: its refresh token and which OAuth client issued it ("web": the dashboard's
 * "Connect YouTube", YT_WEB_CLIENT_ID; "desktop": workers/auth.ts, YT_CLIENT_ID). */
export type ChannelToken = { refreshToken: string; client: "web" | "desktop" };

/** The sealed text is JSON { rt, client } (apps/dashboard/src/lib/channel-token.ts), or a bare token. */
export function openToken(sealed: string, secret?: string): ChannelToken {
  const text = decryptToken(sealed, secret);
  try {
    const j = JSON.parse(text) as { rt?: string; client?: string };
    if (j.rt) return { refreshToken: j.rt, client: j.client === "web" ? "web" : "desktop" };
  } catch { /* a bare token */ }
  return { refreshToken: text, client: "desktop" };
}

/** The channel the YT_REFRESH_TOKEN secret signs in to (channel #1, from workers/auth.ts). Pinned by id, not "the
 * default channel": when the default moved (2026-11-23) the secret must never upload another channel's videos to it. */
export const ENV_TOKEN_CHANNEL = CHANNEL_ONE;

/** The sign-in for a channel, or null when it isn't connected yet. Channel #1 falls back to YT_REFRESH_TOKEN. */
export function tokenOf(ch: Pick<Channel, "id" | "refreshTokenEnc">, env: NodeJS.ProcessEnv = process.env): ChannelToken | null {
  if (ch.refreshTokenEnc) return openToken(ch.refreshTokenEnc, env.SESSION_SECRET);
  if (ch.id === ENV_TOKEN_CHANNEL && env.YT_REFRESH_TOKEN) return { refreshToken: env.YT_REFRESH_TOKEN, client: "desktop" };
  return null;
}

/** Just the refresh token (kept for callers and tests that don't need the client). */
export function refreshTokenOf(ch: Pick<Channel, "id" | "refreshTokenEnc">, env: NodeJS.ProcessEnv = process.env): string | null {
  return tokenOf(ch, env)?.refreshToken ?? null;
}

/** Settings a channel may set for itself (Channel.settings); everything else is platform-wide. */
export const CHANNEL_KEYS = [
  "uploadTimes", "trendUploadTimes", "shortEveryDays", "dailyVideoTarget", "longUploadTimes", "longUploadDays",
  "longPerWeek", "longBacklogCap", "backlogCap", "lengthMinSec", "lengthMaxSec", "longLengthMinSec", "longLengthMaxSec", "disclaimer", "uploadsPaused", "generationPaused",
] as const satisfies readonly (keyof Settings)[];

/** A channel's own switches with no platform default: its Facebook image posts and Stories (workers/social.ts; unset = on). */
export const SOCIAL_KEYS = ["socialPosts", "socialStories"] as const;

/** A Facebook-only channel's own keys (owner, 2026-12-24), none with a platform default: `facebookOnly` posts to its Page and
 * never to YouTube, `videoRunTime` ("20:30" IST) fixes its video run, `reviewer: false` leaves out the weekly reviewer. */
export const FACEBOOK_KEYS = ["facebookOnly", "videoRunTime", "reviewer"] as const;
export const FacebookKeysSchema = z.object({ facebookOnly: z.boolean(), videoRunTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/), reviewer: z.boolean() }).partial();

/** The platform settings with the channel's own values over them. Invalid channel values are ignored. */
export function channelSettings(base: Settings, own: unknown): Settings {
  const parsed = z.record(z.string(), z.unknown()).safeParse(own);
  if (!parsed.success) return base;
  const merged: Record<string, unknown> = { ...base };
  for (const k of CHANNEL_KEYS) if (k in parsed.data) merged[k] = parsed.data[k];
  const out = SettingsSchema.safeParse(merged);
  return out.success ? out.data : base;
}

/** Channels the uploader and stats serve: active ones (paused ones keep their stats, see `withStats`). A channel
 * being deleted ("deleting") is never served, nor one whose channels/<slug>/ folder is gone from the repo while
 * other channels' remain (lib/channels.ts `inRepo`): its row may still say active until the owner presses Delete. */
export async function activeChannels(prisma: PrismaClient, withStats = false, root?: string): Promise<Channel[]> {
  const status = withStats ? ["active" as const, "paused" as const] : ["active" as const];
  if (typeof prisma.$queryRaw !== "function") return liveInRepo(await prisma.channel.findMany({ where: { status: { in: status } }, orderBy: { createdAt: "asc" } }), root); // test doubles
  // settings without `setup` (the new-channel review history, ~10 KB a channel), `request` (its form) and `health`
  // (the Channels page's), which no caller reads: these rows are read by every hourly and 3-hourly job (Supabase
  // egress, 2026-12-14 and 2026-12-22). Callers never write settings back.
  const rows = await prisma.$queryRaw<Channel[]>`
    SELECT id, name, status::text AS status, "youtubeChannelId", "refreshTokenEnc", "connectedAt",
           settings - '{setup,request,health}'::text[] AS settings, "createdAt", "updatedAt"
    FROM "Channel" WHERE status::text = ANY(${status}::text[]) ORDER BY "createdAt"`;
  return liveInRepo(rows, root);
}
