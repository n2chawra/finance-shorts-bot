/**
 * Instagram Reels (owner, 2026-12-22): at `instagram.time` IST each account in config/facebook.json gets that day's
 * Shorts, at most `perDay`: two ready, two posted; one ready, one; none, none and a notification. The day's Shorts are
 * those made since the posting time of the day before, whatever date their id carries. One finished after the posting
 * time waits for the next day, so nothing goes out late in the evening because a render finished late.
 *
 * Started shortly before the time by the Netlify heartbeat (.github/workflows/instagram.yml): it uploads the Reels
 * unpublished, waits, and publishes them on the minute. A later run the same evening picks up what failed.
 * Recorded in the video's style (`style.instagram`). The container id is written before publishing, so a run that died
 * in between never posts a Reel twice.
 *
 * `IG_CHECK=1` posts nothing: it shows each account, the token's permissions and today's Shorts.
 * `IG_PREPARE=1` uploads today's Shorts unpublished and stops; the run at the posting time publishes them.
 * `IG_POST_NOW=1` posts today's Shorts now, whatever the time.  `IG_PAGE=<slug>`: only that channel.
 * `IG_IDS=<id,id>` posts exactly these Shorts now, whatever their day or earlier tries; one already posted is skipped.
 */
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

import type { PrismaClient } from "@prisma/client";

import { channelSettings } from "./lib/channel-auth.ts";
import { disclaimerOf } from "./lib/channels.ts";
import { newPrisma, writeDown } from "./lib/db.ts";
import { loadConfig, type FbConfig, type FbPage } from "./lib/facebook.ts";
import { downloadReleaseAsset, repoSlug } from "./lib/github.ts";
import { IG_SCOPES, MAX_TRIES, containerStatus, dueSlot, igAccount, igCaption, madeSince, publishReel, uploadReel, type IgStyle } from "./lib/instagram.ts";
import { notify, resolve } from "./lib/notify.ts";
import { istDay, istSlot, youtubeMeta } from "./lib/publishing.ts";
import { loadSettings } from "./lib/settings.ts";
import { tokenScopes } from "./lib/social.ts";

const ROOT = path.resolve(import.meta.dirname, "..");
const msg = (e: unknown) => (e instanceof Error ? e.message : String(e));
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

type Row = { id: string; title: string; ig: IgStyle | null };
type Ready = { row: Row; containerId: string };
type Job = { slug: string; page: FbPage; token: string; igId: string; day: string; at: Date; ready: Ready[]; errors: string[]; alert: boolean };

/** Writes into `style.instagram` over what was there; an older error goes. */
async function mark(prisma: PrismaClient, id: string, ig: IgStyle): Promise<void> {
  await writeDown(prisma, () => prisma.$executeRaw`
    UPDATE "Video" SET style = jsonb_set(style, '{instagram}',
      (CASE WHEN jsonb_typeof(style->'instagram') = 'object' THEN (style->'instagram') - 'error' ELSE '{}'::jsonb END) || ${JSON.stringify(ig)}::jsonb)
    WHERE id = ${id}`);
}

/** The ready Shorts made after `since` and by `until`, oldest first, posted ones too. */
function todays(prisma: PrismaClient, slug: string, since: Date, until: Date): Promise<Row[]> {
  return prisma.$queryRaw<Row[]>`
    SELECT id, title, style->'instagram' AS ig FROM "Video"
    WHERE "channelId" = ${slug} AND format = 'short' AND status IN ('queued', 'scheduled', 'published')
      AND "deletedAt" IS NULL AND "createdAt" > ${since} AND "createdAt" <= ${until} ORDER BY id`;
}

/** IG_IDS: the named Shorts of this channel. */
function named(prisma: PrismaClient, slug: string, ids: string[]): Promise<Row[]> {
  return prisma.$queryRaw<Row[]>`
    SELECT id, title, style->'instagram' AS ig FROM "Video"
    WHERE "channelId" = ${slug} AND format = 'short' AND id = ANY(${ids}) AND status IN ('queued', 'scheduled', 'published') AND "deletedAt" IS NULL ORDER BY id`;
}

async function captionOf(prisma: PrismaClient, slug: string, id: string): Promise<string> {
  const v = await prisma.video.findUniqueOrThrow({ where: { id }, select: { title: true, description: true, tags: true } });
  const [ch] = await prisma.$queryRaw<{ settings: unknown }[]>`SELECT settings - '{setup,request,health}'::text[] AS settings FROM "Channel" WHERE id = ${slug}`;
  return igCaption(youtubeMeta(v, disclaimerOf(slug, channelSettings(await loadSettings(prisma), ch?.settings).disclaimer), "short"));
}

/** Instagram refuses video over 25 Mbps (the 3D Shorts are ~35) and wants the index at the front of the file. */
function fitForInstagram(from: string, to: string): void {
  execFileSync("ffmpeg", ["-y", "-v", "error", "-i", from, "-c:v", "libx264", "-preset", "veryfast", "-crf", "17", "-maxrate", "16M", "-bufsize", "24M",
    "-pix_fmt", "yuv420p", "-flags", "+cgop", "-c:a", "aac", "-b:a", "128k", "-ar", "48000", "-ac", "2", "-movflags", "+faststart", "-use_editlist", "0", to], { stdio: ["ignore", "inherit", "inherit"] });
}

async function waitFinished(cfg: FbConfig, id: string, token: string): Promise<void> {
  for (let i = 0; i < 40; i++) {
    const s = await containerStatus(cfg, id, token);
    if (s.code === "FINISHED") return;
    if (s.code === "ERROR" || s.code === "EXPIRED") throw new Error(`Instagram couldn't process it: ${s.detail || s.code}`);
    await sleep(15_000);
  }
  throw new Error("Instagram was still processing it after 10 minutes");
}

async function prepare(prisma: PrismaClient, cfg: FbConfig, job: Job, row: Row): Promise<void> {
  const tries = (row.ig?.tries ?? 0) + 1;
  const dir = mkdtempSync(path.join(tmpdir(), "ig-"));
  try {
    const raw = path.join(dir, "video.mp4"), file = path.join(dir, "instagram.mp4");
    await downloadReleaseAsset(repoSlug(ROOT), `video-${row.id}`, "video.mp4", raw);
    fitForInstagram(raw, file);
    const containerId = await uploadReel(cfg, job.igId, job.token, file, await captionOf(prisma, job.slug, row.id));
    await waitFinished(cfg, containerId, job.token);
    await mark(prisma, row.id, { containerId, tries });
    job.ready.push({ row, containerId });
    console.log(`${row.id}: ready on Instagram`);
  } catch (e) {
    job.errors.push(`${row.id}: ${msg(e)}`);
    console.log(`::warning::${row.id}: not ready (try ${tries} of ${MAX_TRIES}): ${msg(e)}`);
    await mark(prisma, row.id, { tries, error: msg(e) });
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

/** IG_CHECK: the token's permissions, the linked account and today's Shorts. Nothing is posted. */
async function check(prisma: PrismaClient, cfg: FbConfig, slug: string, page: FbPage, token: string, now: Date): Promise<boolean> {
  let ok = true;
  const have = await tokenScopes(cfg, token).catch((e) => { console.log(`  permissions couldn't be read: ${msg(e)}`); return null; });
  const missing = have ? IG_SCOPES.filter((s) => !have.includes(s)) : [];
  if (missing.length) { ok = false; console.log(`  MISSING permission: ${missing.join(", ")}`); }
  try { console.log(`  linked to @${(await igAccount(cfg, page, token)).username}`); } catch (e) { ok = false; console.log(`  ${msg(e)}`); }
  const day = istDay(now), rows = await todays(prisma, slug, madeSince(page.instagram!.time, day), istSlot(day, page.instagram!.time));
  console.log(`  ${rows.length} Short(s) of ${day}, at most ${page.instagram!.perDay} go out at ${page.instagram!.time}:`);
  for (const r of rows) console.log(`    ${r.id} ${r.title}${r.ig?.postId ? " (posted)" : ""}`);
  return ok;
}

/** The account's posts for this slot, uploaded and waiting to be published. */
async function plan(prisma: PrismaClient, cfg: FbConfig, slug: string, page: FbPage, token: string, slot: { day: string; at: Date }, until: Date, ids: string[]): Promise<Job | null> {
  const [ch] = await prisma.$queryRaw<{ status: string; alert: boolean }[]>`
    SELECT c.status::text AS status, EXISTS (SELECT 1 FROM "Notification" n WHERE n."dedupeKey" = ${`instagram:${slug}`} AND (n."resolvedAt" IS NULL OR n."dismissedAt" IS NOT NULL)) AS alert
    FROM "Channel" c WHERE c.id = ${slug}`;
  if (ch?.status !== "active") { console.log(`channel ${ch?.status ?? "missing"}, skipped`); return null; }
  const rows = ids.length ? await named(prisma, slug, ids) : await todays(prisma, slug, madeSince(page.instagram!.time, slot.day), until);
  const open = rows.filter((r) => !r.ig?.postId && (ids.length > 0 || (r.ig?.tries ?? 0) < MAX_TRIES));
  let room = ids.length ? open.length : page.instagram!.perDay - rows.filter((r) => r.ig?.postId).length;
  console.log(`${rows.length} Short(s) ${ids.length ? "named" : `of ${slot.day}`} ready, ${open.length} not on Instagram yet`);
  // a day with nothing to post ended as a success and nobody heard of it (2026-12-27); the next Reel that goes out closes this
  if (!rows.length && !ids.length && Date.now() >= slot.at.getTime()) {
    await notify(prisma, { key: `instagram:${slug}`, channelId: slug, source: "instagram", severity: "warning", title: `Instagram: @${page.instagram!.username} had no Short to post on ${slot.day}`,
      detail: `No Short was finished between ${page.instagram!.time} the day before and ${page.instagram!.time} on ${slot.day}, so no Reel went out.`,
      fix: "Check that the channel's last video run made its Shorts. To post one by hand: GitHub → Actions → Instagram → Run workflow with its id in ids." });
  }
  if (!open.length || room <= 0) return null;
  const job: Job = { slug, page, token, igId: (await igAccount(cfg, page, token)).id, ...slot, ready: [], errors: [], alert: ch.alert };
  for (const row of open) {
    if (room <= 0) break;
    // an earlier run uploaded it: published without being written down, or still waiting to be
    const old = row.ig?.containerId;
    if (old) {
      const code = await containerStatus(cfg, old, token).then((s) => s.code, () => "");
      if (code === "PUBLISHED") { await mark(prisma, row.id, { postId: `container:${old}`, slot: slot.day }); room--; continue; }
      if (code === "FINISHED") { job.ready.push({ row, containerId: old }); room--; continue; }
    }
    const before = job.ready.length;
    await prepare(prisma, cfg, job, row);
    if (job.ready.length > before) room--;
  }
  return job;
}

async function publish(prisma: PrismaClient, cfg: FbConfig, job: Job): Promise<void> {
  for (const { row, containerId } of job.ready) {
    try {
      const postId = await publishReel(cfg, job.igId, job.token, containerId);
      await mark(prisma, row.id, { postId, slot: job.day, postedAt: new Date().toISOString() });
      console.log(`${row.id}: posted on Instagram @${job.page.instagram!.username} (${postId})`);
    } catch (e) {
      job.errors.push(`${row.id}: ${msg(e)}`);
      console.log(`::warning::${row.id}: publishing failed: ${msg(e)}`);
      await mark(prisma, row.id, { error: msg(e) });
    }
  }
}

async function main(): Promise<void> {
  const cfg = loadConfig(ROOT), now = new Date();
  const tokens = JSON.parse(process.env.FB_PAGE_TOKENS || "{}") as Record<string, string>;
  const only = (process.env.IG_PAGE || "").trim(), checking = process.env.IG_CHECK === "1", ids = (process.env.IG_IDS || "").split(",").map((s) => s.trim()).filter(Boolean), postNow = process.env.IG_POST_NOW === "1" || ids.length > 0, prepareOnly = process.env.IG_PREPARE === "1";
  const accounts = Object.entries(cfg.pages).filter(([slug, p]) => p.instagram && (!only || slug === only));
  if (!accounts.length) throw new Error(only ? `IG_PAGE=${only} has no instagram in config/facebook.json` : "no Instagram account in config/facebook.json");
  const due = accounts.flatMap(([slug, page]) => {
    const slot = prepareOnly ? { day: istDay(now), at: istSlot(istDay(now), page.instagram!.time) } : postNow ? { day: istDay(now), at: now } : dueSlot(page.instagram!.time, now);
    return slot ? [{ slug, page, slot }] : [];
  });
  if (!checking && !due.length) { console.log("Not posting time."); return; }   // the database isn't opened (egress)
  const prisma = newPrisma();
  let failed = false;
  const report = async (slug: string, page: FbPage, why: string) => {
    failed = true;
    console.error(`::error::${slug}: ${why}`);
    await notify(prisma, { key: `instagram:${slug}`, channelId: slug, source: "instagram", severity: "warning", title: `Instagram: @${page.instagram!.username} didn't get every Reel`, detail: why,
      fix: "If it names a permission or the token: run `npm run fb-token` in workers/ with a user token that has instagram_basic and instagram_content_publish too. If no account is linked: Meta Business Suite → the Page → Connect Instagram. The Instagram workflow with check ticked shows what is missing." });
  };
  try {
    if (checking) {
      for (const [slug, page] of accounts) {
        console.log(`== @${page.instagram!.username} (${slug})`);
        const token = tokens[page.pageId];
        if (!token) { console.log("  no Page token in FB_PAGE_TOKENS"); failed = true; } else if (!(await check(prisma, cfg, slug, page, token, now))) failed = true;
      }
      return;
    }
    const jobs: Job[] = [];
    for (const { slug, page, slot } of due) {
      console.log(`== @${page.instagram!.username} (${slug})`);
      try {
        const token = tokens[page.pageId];
        if (!token) throw new Error(`no token for the Page ${page.name}`);
        const job = await plan(prisma, cfg, slug, page, token, slot, slot.at, ids);
        if (job) jobs.push(job);
      } catch (e) { await report(slug, page, msg(e)); }
    }
    for (const job of jobs.sort((a, b) => a.at.getTime() - b.at.getTime())) {
      if (prepareOnly) {
        console.log(`${job.slug}: ${job.ready.length} uploaded, not published`);
        if (job.errors.length) { failed = true; console.error(`::error::${job.slug}: ${job.errors.join("; ")}`); }
        continue;
      }
      const wait = job.at.getTime() - Date.now();
      if (wait > 0 && job.ready.length) { console.log(`Waiting ${Math.round(wait / 1000)} s for ${job.page.instagram!.time}`); await sleep(wait); }
      await publish(prisma, cfg, job);
      if (job.errors.length) await report(job.slug, job.page, job.errors.join("; "));
      else if (job.alert) await resolve(prisma, `instagram:${job.slug}`);
    }
  } finally {
    await prisma.$disconnect();
    if (failed) process.exitCode = 1;
  }
}

await main();
