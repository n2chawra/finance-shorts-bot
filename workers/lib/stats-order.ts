/**
 * How the stats job spends its 10 minutes (.github/workflows/stats.yml timeout-minutes: 10). With six
 * channels at ~2.5 min each, runs were cut off after the fourth channel and, always going in the same
 * order, India Maps and Kaise Chalta Hai had no Analytics refresh from 8 Dec (auditor, 2026-12-12).
 */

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
