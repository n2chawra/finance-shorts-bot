/**
 * Facebook page reset (owner, 2026-12-16): the Reels posted while the Meta app was unpublished (Development mode)
 * were seen by nobody and never got Facebook's first-days push, so the owner had every page emptied and restarted
 * with each channel's best Shorts.
 *
 * FB_RESET=dry lists what would be deleted; FB_RESET=yes deletes, for each page in config/facebook.json (or only
 * FB_PAGE): every video and Reel, then every remaining post, except the posts that changed the profile picture or
 * the cover photo. Then it clears `style.facebook` and the FacebookStat rows of the channel's videos, so the posting
 * job treats every Short as not yet on Facebook. Run by facebook.yml before "Post Reels" (input `reset`).
 * FB_RESET=leftovers deletes the same but keeps every Reel the database records as posted now and leaves the database
 * alone: the second pass after Facebook's rate limit (code 4) stopped part of a reset.
 */
import path from "node:path";

import { newPrisma } from "./lib/db.ts";
import { graph, loadConfig, type FbConfig } from "./lib/facebook.ts";

const ROOT = path.resolve(import.meta.dirname, "..");

type Item = { id: string; story?: string; status_type?: string };

/** Every item of a page edge, following the `after` cursor. */
async function listAll(cfg: FbConfig, edge: string, fields: string, token: string): Promise<Item[]> {
  const out: Item[] = [];
  let after = "";
  for (let i = 0; i < 50; i++) {
    const r = await graph(cfg, "GET", edge, { fields, limit: "100", ...(after ? { after } : {}) }, token);
    out.push(...((r.data ?? []) as Item[]));
    const paging = r.paging as { cursors?: { after?: string }; next?: string } | undefined;
    if (!paging?.next || !paging.cursors?.after) break;
    after = paging.cursors.after;
  }
  return out;
}

/** A profile picture or cover photo post: deleting it could take the picture away, so it stays. */
const keepPost = (p: Item) => /profile picture|cover photo/i.test(p.story ?? "");

async function main(): Promise<void> {
  const mode = (process.env.FB_RESET || "").trim();
  if (mode !== "dry" && mode !== "yes" && mode !== "leftovers") { console.log("FB_RESET isn't dry, yes or leftovers: no reset."); return; }
  const cfg = loadConfig(ROOT);
  const tokens = JSON.parse(process.env.FB_PAGE_TOKENS || "{}") as Record<string, string>;
  const onlyPage = (process.env.FB_PAGE || "").trim();
  const prisma = newPrisma();
  let failed = 0;
  try {
    for (const [slug, page] of Object.entries(cfg.pages)) {
      if (onlyPage && slug !== onlyPage) continue;
      const token = tokens[page.pageId];
      if (!token) { console.log(`::warning::${slug}: no token for ${page.name}`); continue; }
      console.log(`== ${page.name} (${slug}) ${mode === "dry" ? "[dry run]" : ""}`);
      // leftovers: the Reels posted since the reset stay
      const keep = new Set(mode === "leftovers"
        ? (await prisma.$queryRaw<{ id: string }[]>`SELECT style->'facebook'->>'postId' AS id FROM "Video" WHERE "channelId" = ${slug} AND style->'facebook'->>'postId' IS NOT NULL`).map((r) => r.id)
        : []);
      // and so do the image posts and Stories we posted (SocialPost.fbId is the post's own id)
      const ours = new Set(mode === "leftovers"
        ? (await prisma.socialPost.findMany({ where: { channelId: slug, fbId: { not: null } }, select: { fbId: true } })).map((r) => r.fbId!)
        : []);
      const videos = new Map<string, Item>();
      for (const v of await listAll(cfg, `${page.pageId}/videos`, "id,title,created_time", token)) videos.set(v.id, v);
      for (const v of await listAll(cfg, `${page.pageId}/video_reels`, "id,created_time", token).catch(() => [])) videos.set(v.id, v);
      for (const id of keep) videos.delete(id);
      console.log(`${videos.size} videos and Reels to delete${keep.size ? ` (keeping ${keep.size} posted since the reset)` : ""}`);
      let gone = 0, gonePosts = 0;
      for (const id of videos.keys()) {
        if (mode === "dry") continue;
        try { await graph(cfg, "DELETE", id, {}, token); gone++; } catch (e) {
          failed++; console.log(`::warning::${slug}: video ${id} not deleted: ${e instanceof Error ? e.message : e}`);
        }
      }
      // posts left after the videos are gone (text, photo and link posts)
      const posts = await listAll(cfg, `${page.pageId}/published_posts`, "id,story,status_type,created_time", token);
      const kept = posts.filter(keepPost);
      console.log(`${posts.length} posts left; keeping ${kept.length} profile picture/cover photo post(s)`);
      for (const p of posts) {
        if (mode === "dry" || keepPost(p) || ours.has(p.id)) continue;
        // a kept Reel's own post stays with it. Its post id is not `<page>_<video>`, so on 16 Dec this step deleted
        // A Billion Switches' 3 kept Reels through their posts: leftovers never deletes a video post (a leftover
        // video went with its own DELETE above).
        if ([...keep].some((k) => p.id.endsWith(`_${k}`))) continue;
        if (mode === "leftovers" && /video|reel/i.test(p.status_type ?? "")) continue;
        try { await graph(cfg, "DELETE", p.id, {}, token); gonePosts++; } catch (e) {
          failed++; console.log(`::warning::${slug}: post ${p.id} not deleted: ${e instanceof Error ? e.message : e}`);
        }
      }
      if (mode === "dry") continue;
      console.log(`deleted ${gone} of ${videos.size} videos and ${gonePosts} posts on Facebook`);
      if (mode === "leftovers") continue;
      const cleared = await prisma.$executeRaw`UPDATE "Video" SET style = style - 'facebook' WHERE "channelId" = ${slug} AND style ? 'facebook'`;
      const stats = await prisma.facebookStat.deleteMany({ where: { channelId: slug } });
      await prisma.facebookRetention.deleteMany({ where: { channelId: slug } });
      console.log(`cleared ${cleared} videos' Facebook record and ${stats.count} stat rows`);
    }
  } finally {
    await prisma.$disconnect();
  }
  if (failed) process.exitCode = 1;
}

await main();
