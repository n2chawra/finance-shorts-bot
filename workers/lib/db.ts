/**
 * Prisma over the node-postgres driver, as the dashboard does (apps/dashboard/src/lib/prisma.ts). GitHub's runners
 * are in the US and the database in Singapore: Prisma's built-in engine spends several round trips per query
 * through the pooler (~380 ms a query), the pg driver one (~75 ms). Ingest makes a few hundred small queries a run
 * and was hitting its 10-minute limit (2026-11-23).
 *
 * Every worker takes its client here: it counts the bytes the database sends and adds them to the day's egress under
 * the job's name when it disconnects (lib/egress.ts; owner, 2026-12-22: no day over 80 MB).
 */
import path from "node:path";

import { PrismaPg } from "@prisma/adapter-pg";
import { type Prisma, PrismaClient } from "@prisma/client";

import { addEgress, byteMeter } from "../../apps/dashboard/src/lib/egress.ts";

/** The script that is running, e.g. "publish". */
export const jobName = (argv = process.argv): string => path.basename(argv[1] ?? "script").replace(/\.\w+$/, "");

/**
 * Records something that is already public (a Reel, an upload). A `set default_transaction_read_only=on` sent through the
 * transaction pooler stays on the shared connection for whoever gets it next (2026-12-30: a Reel went out and couldn't be
 * written down, so the next run would have posted it again). This opens its own transaction read-write, and tries again.
 */
export async function writeDown(prisma: PrismaClient, write: () => Prisma.PrismaPromise<unknown>, waitMs = 2000): Promise<void> {
  for (let i = 1; ; i++) {
    try {
      await prisma.$transaction([prisma.$executeRaw`SET TRANSACTION READ WRITE`, write()]);
      return;
    } catch (e) {
      if (i === 5) throw e;
      await new Promise((r) => setTimeout(r, waitMs * i));
    }
  }
}

export function newPrisma(job = jobName()): PrismaClient {
  const url = process.env.DATABASE_URL;
  if (!url) return new PrismaClient();   // no URL: let Prisma raise its usual error
  const meter = byteMeter();
  const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: url, max: 4, ssl: { rejectUnauthorized: false }, ...meter.config }) });
  const disconnect = prisma.$disconnect.bind(prisma);
  prisma.$disconnect = async () => {
    const bytes = meter.bytes();
    try {
      await addEgress(prisma, job, bytes);
      if (bytes) console.log(`database egress: ${(bytes / 1024).toFixed(0)} KB`);
    } catch (e) {
      console.log(`::notice::egress not counted: ${e instanceof Error ? e.message : e}`);   // never fails a job
    }
    await disconnect();
  };
  return prisma;
}
