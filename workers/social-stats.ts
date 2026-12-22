/**
 * The numbers of each Page's image posts and Stories into SocialStat (workers/social.ts posts them): reach, views and
 * clicks from insights, reactions, comments and shares from the post. A new one is read every 2 hours, then every 8,
 * then daily, not after 60 days; a Story not after 3. Runs last in .github/workflows/facebook.yml.
 */
import path from "node:path";

import { Prisma } from "@prisma/client";

import { newPrisma } from "./lib/db.ts";
import { loadConfig, refreshAfterSql } from "./lib/facebook.ts";
import { socialNumbers } from "./lib/social.ts";

const ROOT = path.resolve(import.meta.dirname, "..");
const STORY_DAYS = 3;

async function main(): Promise<void> {
  const cfg = loadConfig(ROOT);
  const tokens = JSON.parse(process.env.FB_PAGE_TOKENS || "{}") as Record<string, string>;
  if (!Object.keys(tokens).length) { console.log("FB_PAGE_TOKENS isn't set: no stats."); return; }
  const force = process.env.FB_STATS_NOW === "1", onlyPage = (process.env.FB_PAGE || "").trim();
  const prisma = newPrisma();
  const now = Date.now();
  try {
    const pages = Object.entries(cfg.pages).filter(([slug, page]) => tokens[page.pageId] && (!onlyPage || slug === onlyPage));
    // the items whose last reading is old enough, chosen in the database (egress, 2026-12-22); extract() reads the
    // timestamps as the UTC they are stored in
    const age = Prisma.sql`(${now}::float8 - extract(epoch FROM p."postedAt") * 1000)`;
    const rows = await prisma.$queryRaw<{ id: string; channelId: string; kind: string; fbId: string }[]>`
      SELECT p.id, p."channelId", p.kind, p."fbId" FROM "SocialPost" p
      CROSS JOIN LATERAL (SELECT ${refreshAfterSql(age)} AS ms, (SELECT max(s.at) FROM "SocialStat" s WHERE s."postId" = p.id) AS last) wait
      WHERE p.state = 'posted' AND p."fbId" IS NOT NULL AND p."channelId" = ANY(${pages.map(([slug]) => slug)}::text[])
        AND wait.ms IS NOT NULL AND (p.kind <> 'story' OR ${age} <= ${STORY_DAYS * 86_400_000}::float8)
        AND (${force}::boolean OR wait.last IS NULL OR ${now}::float8 - extract(epoch FROM wait.last) * 1000 >= wait.ms)
      ORDER BY p."postedAt" DESC`;
    for (const [slug, page] of pages) {
      const token = tokens[page.pageId]!, mine = rows.filter((r) => r.channelId === slug);
      if (!mine.length) continue;
      const bad = new Set<string>();
      let read = 0;
      for (const r of mine) {
        try {
          const s = await socialNumbers(cfg, r.fbId, r.kind, token, bad);
          if (Object.values(s).every((v) => v === null)) { console.log(`${r.id}: no numbers from Facebook`); continue; }
          await prisma.socialStat.create({ data: { postId: r.id, ...s }, select: { id: true } });
          read++;
          console.log(`${r.id}: ${s.reach ?? "?"} reached, ${s.views ?? "?"} views, ${s.shares ?? "?"} shares, ${s.reactions ?? "?"} reactions`);
        } catch (e) { console.log(`::warning::${r.id}: ${e instanceof Error ? e.message : e}`); }
      }
      console.log(`${page.name}: ${read} of ${mine.length} due image posts and Stories read`);
      if (bad.size) console.log(`::notice::${page.name}: Facebook refused ${[...bad].join(", ")}`);
    }
  } finally {
    await prisma.$disconnect();
  }
}

await main();
