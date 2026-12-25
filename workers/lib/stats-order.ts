/**
 * How the stats job spends its 10 minutes (.github/workflows/stats.yml timeout-minutes: 10). With six
 * channels at ~2.5 min each, runs were cut off after the fourth channel and, always going in the same
 * order, India Maps and Kaise Chalta Hai had no Analytics refresh from 8 Dec (auditor, 2026-12-12).
 * Stats deep goes the same way since 2026-12-25: its 20 minutes ended inside the first channel every time.
 */
import type { Channel, PrismaClient } from "@prisma/client";

import { facebookOnlyChannels, liveInRepo } from "./channels.ts";

/** What a stats job needs of a channel: its sign-in (lib/channel-auth.ts `tokenOf`) and a name for the log. */
export type StatsChannel = Pick<Channel, "id" | "name" | "refreshTokenEnc">;

/**
 * The channels with stats (active or paused, still in the repo), without the settings `activeChannels` also reads
 * (~9 KB a run these jobs never look at; egress, 2026-12-22). With `stampKey` (the Setting row where a job notes when it
 * last finished a channel), the stalest first.
 */
export async function statsChannels(prisma: PrismaClient, stampKey?: (channelId: string) => string): Promise<StatsChannel[]> {
  const channels = liveInRepo(await prisma.channel.findMany({ where: { status: { in: ["active", "paused"] } }, orderBy: { createdAt: "asc" }, select: { id: true, name: true, refreshTokenEnc: true } }));
  const facebookOnly = facebookOnlyChannels();   // nothing on YouTube to read
  for (let i = channels.length - 1; i >= 0; i--) if (facebookOnly.has(channels[i]!.id)) channels.splice(i, 1);
  if (!stampKey) return channels;
  const stamps = await prisma.setting.findMany({ where: { key: { in: channels.map((c) => stampKey(c.id)) } } });
  const at = new Map(stamps.map((r) => [r.key, typeof r.value === "string" ? r.value : null]));
  return stalestFirst(channels, (id) => at.get(stampKey(id)));
}

/** The channels with the stalest stats first (never refreshed before any), so a run that is cut short
 * still reaches every channel in turn; ties keep their order. */
export function stalestFirst<T extends { id: string }>(channels: T[], refreshedAt: (id: string) => string | null | undefined): T[] {
  const at = (c: T) => {
    const t = Date.parse(refreshedAt(c.id) ?? "");
    return Number.isFinite(t) ? t : -Infinity;
  };
  return channels.map((c, i) => ({ c, i, t: at(c) })).sort((a, b) => a.t - b.t || a.i - b.i).map((x) => x.c);
}

/** Runs `fn` on every item, at most `limit` at a time, starting them in order. `fn` handles its own errors. */
export async function eachLimit<T>(items: T[], limit: number, fn: (item: T) => Promise<void>): Promise<void> {
  let next = 0;
  const worker = async () => {
    while (next < items.length) await fn(items[next++]!);
  };
  await Promise.all(Array.from({ length: Math.max(1, Math.min(limit, items.length)) }, worker));
}
