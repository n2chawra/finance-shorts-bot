/**
 * Lists the long videos that are due on Facebook (owner, 2026-12-24), as the job matrix of facebook-long.yml:
 * `[{ "page": <channel slug>, "id": <L-id> }]` on the last line. Due = a Page with `long: true` in config/facebook.json,
 * public on YouTube within the last LONG_DAYS days (never before YouTube), not on the Page yet and under MAX_TRIES tries.
 */
import path from "node:path";

import { Prisma } from "@prisma/client";

import { newPrisma } from "./lib/db.ts";
import { LONG_DAYS, MAX_TRIES, loadConfig, longPages } from "./lib/facebook.ts";

const slugs = longPages(loadConfig(path.resolve(import.meta.dirname, "..")));
let due: { page: string; id: string }[] = [];
if (slugs.length) {
  const prisma = newPrisma();
  try {
    due = await prisma.$queryRaw<{ page: string; id: string }[]>`
      SELECT v."channelId" AS page, v.id
      FROM "Video" v JOIN "Upload" u ON u."videoId" = v.id
      WHERE v.format = 'long' AND v."deletedAt" IS NULL AND v."channelId" IN (${Prisma.join(slugs)})
        AND v.status::text IN ('scheduled', 'published') AND u."youtubeId" IS NOT NULL
        AND u."publishAt" <= now() AND u."publishAt" > now() - make_interval(days => ${LONG_DAYS}::int)
        AND v.style->'facebook'->>'postId' IS NULL
        AND coalesce((v.style->'facebook'->>'tries')::int, 0) < ${MAX_TRIES}::int
      ORDER BY u."publishAt"`;
  } finally {
    await prisma.$disconnect();
  }
}
console.error(due.length ? `due on Facebook: ${due.map((d) => d.id).join(", ")}` : "no long video is due on Facebook");
console.log(JSON.stringify(due));
