/**
 * One long video on its channel's Facebook Page (owner, 2026-12-22): FB_PAGE=<channel slug> FB_VIDEO=<L-id>. Run by
 * facebook-long.yml, one job per video, all at once: every hour for the videos facebook-long-due.ts lists, or by hand. A video already on the Page (recorded in `style.facebook`, or with
 * the same title there) is left alone, so the workflow can be run again after a failure. FB_RECAPTION=1 posts nothing:
 * it rewrites the caption of a video already posted, when ours has changed.
 */
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

import { channelSettings } from "./lib/channel-auth.ts";
import { disclaimerOf } from "./lib/channels.ts";
import { coverFile } from "./lib/cover.ts";
import { newPrisma } from "./lib/db.ts";
import { caption, fbOf, graph, loadConfig, mark, postLongVideo, reelStatus, setVideoCover } from "./lib/facebook.ts";
import { downloadReleaseAsset, repoSlug } from "./lib/github.ts";
import { youtubeMeta } from "./lib/publishing.ts";
import { loadSettings } from "./lib/settings.ts";

const ROOT = path.resolve(import.meta.dirname, "..");
const why = (e: unknown) => (e instanceof Error ? e.message : String(e));

async function main(): Promise<void> {
  const slug = (process.env.FB_PAGE || "").trim(), id = (process.env.FB_VIDEO || "").trim();
  const cfg = loadConfig(ROOT), page = cfg.pages[slug];
  if (!page) throw new Error(`FB_PAGE=${slug} isn't a page in config/facebook.json`);
  const token = (JSON.parse(process.env.FB_PAGE_TOKENS || "{}") as Record<string, string>)[page.pageId];
  if (!token) throw new Error(`no token for ${page.name}`);
  const prisma = newPrisma();
  const dir = mkdtempSync(path.join(tmpdir(), "fb-"));
  try {
    const v = await prisma.video.findFirst({ where: { id, channelId: slug, format: "long", deletedAt: null, status: { in: ["queued", "scheduled", "published"] } },
      select: { title: true, description: true, tags: true, style: true } });
    if (!v) { console.log(`${id}: not a ready long video of ${slug}, skipped`); return; }
    const recaption = process.env.FB_RECAPTION === "1", posted = fbOf(v.style).postId;
    if (recaption && !posted) { console.log(`::warning::${id}: not on Facebook, no caption to correct`); return; }
    if (posted && !recaption) { console.log(`${id}: already on Facebook as ${posted}`); return; }
    const ch = await prisma.channel.findUniqueOrThrow({ where: { id: slug }, select: { settings: true } });
    const meta = youtubeMeta(v, disclaimerOf(slug, channelSettings(await loadSettings(prisma), ch.settings).disclaimer), "long"), text = caption(meta);
    if (posted) {
      const now = async () => String((await graph(cfg, "GET", posted, { fields: "description" }, token)).description ?? "").trim();
      const before = await now();
      if (before === text.trim()) { console.log(`RESULT ${id} caption already right`); return; }
      await graph(cfg, "POST", posted, { description: text }, token);
      const after = await now();
      console.log(`BEFORE ${JSON.stringify(before)}\nAFTER ${JSON.stringify(after)}`);
      if (after !== text.trim()) throw new Error(`${id}: Facebook kept a different caption`);
      console.log(`RESULT ${id} caption corrected`);
      return;
    }
    const there = ((await graph(cfg, "GET", `${page.pageId}/videos`, { type: "uploaded", fields: "id,title,description", limit: "100" }, token)).data ?? []) as { id: string; title?: string; description?: string }[];
    const same = there.find((x) => x.title === meta.title || x.description?.startsWith(meta.title));
    if (same) {
      // remembered, so the hourly list doesn't offer it again
      await mark(prisma, id, { postId: same.id, slot: "long found on the Page", postedAt: new Date().toISOString() });
      console.log(`::warning::${id}: the Page already has a video with this title (${same.id}), skipped`);
      return;
    }

    const file = path.join(dir, "video.mp4");
    await downloadReleaseAsset(repoSlug(ROOT), `video-${id}`, "video.mp4", file);
    console.log(`${id}: downloaded, uploading to ${page.name}`);
    // a failed try is counted: the hourly list gives up on a video after MAX_TRIES (lib/facebook.ts)
    const postId = await postLongVideo(cfg, page, token, file, meta.title, text).catch(async (e) => {
      await mark(prisma, id, { tries: (fbOf(v.style).tries ?? 0) + 1, error: why(e).slice(0, 300) });
      throw e;
    });
    const at = new Date().toISOString();
    console.log(`${id}: posted as ${postId}`);
    await mark(prisma, id, { postId, slot: `long ${at}`, postedAt: at, tries: (fbOf(v.style).tries ?? 0) + 1 });

    let status = "unknown";
    for (let i = 0; i < 80 && status !== "ready" && !status.startsWith("error"); i++) {
      await new Promise((r) => setTimeout(r, 15_000));
      status = await reelStatus(cfg, postId, token).catch((e) => `unknown (${why(e)})`);
    }
    const cover = coverFile(path.join(ROOT, "channels", slug, "videos", id), v.style);
    if (cover) await setVideoCover(cfg, postId, token, cover).then(() => console.log("cover set"), (e) => console.log(`::warning::${id}: ${why(e)}`));
    const seen = await graph(cfg, "GET", postId, { fields: "permalink_url,published,length,title" }, token).catch((e) => ({ error: why(e) }));
    console.log(`RESULT ${id} ${status} ${JSON.stringify(seen)}`);
    if (status !== "ready") process.exitCode = 1;
  } finally {
    rmSync(dir, { recursive: true, force: true });
    await prisma.$disconnect();
  }
}

await main();
