/**
 * The numbers of each Page's image posts and Stories into SocialStat (workers/social.ts posts them): reach, views and
 * clicks from insights, reactions, comments and shares from the post. A new one is read every 2 hours, then every 8,
 * then daily, not after 60 days; a Story not after 3. Runs last in .github/workflows/facebook.yml.
 */
import path from "node:path";

import { newPrisma } from "./lib/db.ts";
import { loadConfig, refreshAfterMs } from "./lib/facebook.ts";
import { socialNumbers } from "./lib/social.ts";

const ROOT = path.resolve(import.meta.dirname, "..");

async function main(): Promise<void> {
  const cfg = loadConfig(ROOT);
  const tokens = JSON.parse(process.env.FB_PAGE_TOKENS || "{}") as Record<string, string>;
  if (!Object.keys(tokens).length) { console.log("FB_PAGE_TOKENS isn't set: no stats."); return; }
  const force = process.env.FB_STATS_NOW === "1", onlyPage = (process.env.FB_PAGE || "").trim();
  const prisma = newPrisma();
  const now = Date.now();
  try {
    // every item still being read, with the time of its last reading (timestamps are stored in UTC)
    const rows = await prisma.$queryRaw<{ id: string; channelId: string; kind: string; fbId: string; postedAt: Date; last: Date | null }[]>`
      SELECT p.id, p."channelId", p.kind, p."fbId", p."postedAt", (SELECT max(s.at) FROM "SocialStat" s WHERE s."postId" = p.id) AS last
      FROM "SocialPost" p WHERE p.state = 'posted' AND p."fbId" IS NOT NULL
        AND p."postedAt" >= (now() AT TIME ZONE 'utc') - CASE WHEN p.kind = 'story' THEN interval '3 days' ELSE interval '60 days' END
      ORDER BY p."postedAt" DESC`;
    for (const [slug, page] of Object.entries(cfg.pages)) {
      const token = tokens[page.pageId], mine = rows.filter((r) => r.channelId === slug);
      if (!token || !mine.length || (onlyPage && slug !== onlyPage)) continue;
      const bad = new Set<string>();
      let read = 0;
      for (const r of mine) {
        const wait = refreshAfterMs(now - r.postedAt.getTime());
        if (wait === null || (!force && r.last && now - r.last.getTime() < wait)) continue;
        try {
          const s = await socialNumbers(cfg, r.fbId, r.kind, token, bad);
          if (Object.values(s).every((v) => v === null)) { console.log(`${r.id}: no numbers from Facebook`); continue; }
          await prisma.socialStat.create({ data: { postId: r.id, ...s }, select: { id: true } });
          read++;
          console.log(`${r.id}: ${s.reach ?? "?"} reached, ${s.views ?? "?"} views, ${s.shares ?? "?"} shares, ${s.reactions ?? "?"} reactions`);
        } catch (e) { console.log(`::warning::${r.id}: ${e instanceof Error ? e.message : e}`); }
      }
      console.log(`${page.name}: ${read} of ${mine.length} image posts and Stories read`);
      if (bad.size) console.log(`::notice::${page.name}: Facebook refused ${[...bad].join(", ")}`);
    }
  } finally {
    await prisma.$disconnect();
  }
}

await main();
