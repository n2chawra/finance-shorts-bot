/**
 * The database's egress, counted by whoever reads it. Supabase's free plan allows 5 GB a month (~165 MB a day) and shows
 * the usage only on its own site, without saying what caused it, so the same leak came back three times
 * (2026-11-20, 11-23, 12-14). Now every client counts the bytes its sockets receive, which is what Supabase bills, and
 * adds them to one RepoDoc row: { "2026-12-22": { "publish": [bytes, runs], … } }, days in UTC like Supabase's chart.
 * Used by the dashboard (lib/prisma.ts) and by every worker (workers/lib/db.ts); the limits are in workers/lib/egress.ts.
 */
import net from "node:net";

export const EGRESS_KEY = "egress";
/** Days kept in the row: a few KB, read only by the watchdog. */
const KEEP_DAYS = 14;

/** Counts what a pg pool's sockets receive: spread `config` into the pool's settings, read `bytes()` at any time. */
export function byteMeter(): { config: { stream: () => net.Socket }; bytes: () => number } {
  const open = new Set<net.Socket>();
  let closed = 0;
  return {
    config: {
      stream: () => {
        const s = new net.Socket();
        open.add(s);
        s.once("close", () => { closed += s.bytesRead; open.delete(s); });
        return s;
      },
    },
    bytes: () => closed + [...open].reduce((sum, s) => sum + s.bytesRead, 0),
  };
}

type Db = { $executeRawUnsafe: (sql: string, ...values: unknown[]) => PromiseLike<number> };
export const utcDay = (d: Date) => d.toISOString().slice(0, 10);

/** Adds `bytes` to today's count of `job`, in one statement so that jobs finishing together don't lose each other's. */
export async function addEgress(db: Db, job: string, bytes: number, now = new Date()): Promise<void> {
  if (bytes <= 0) return;
  const day = utcDay(now), oldest = utcDay(new Date(now.getTime() - (KEEP_DAYS - 1) * 86_400_000));
  await db.$executeRawUnsafe(`
    INSERT INTO "RepoDoc" AS d ("key", "value", "updatedAt")
    VALUES ($1, jsonb_build_object($2::text, jsonb_build_object($3::text, jsonb_build_array($4::bigint, 1))), now())
    ON CONFLICT ("key") DO UPDATE SET "updatedAt" = now(), "value" =
      (SELECT coalesce(jsonb_object_agg(e.key, e.value), '{}') FROM jsonb_each(d."value") e WHERE e.key >= $5::text)
      || jsonb_build_object($2::text, coalesce(d."value"->$2::text, '{}') || jsonb_build_object($3::text, jsonb_build_array(
           coalesce((d."value"->$2::text->$3::text->>0)::bigint, 0) + $4::bigint,
           coalesce((d."value"->$2::text->$3::text->>1)::int, 0) + 1)))`,
    EGRESS_KEY, day, job, Math.round(bytes), oldest);
}
