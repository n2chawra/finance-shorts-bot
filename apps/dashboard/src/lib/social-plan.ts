/**
 * The image posts and Stories already made but not out yet: the Page's day files (channels/<slug>/social/<day>.json, written
 * the day before by the social run). They reach the database only once workers/social.ts tries them, so the Calendar reads
 * the files: from the local checkout, else from the repo with the read-only GITHUB_TOKEN (like lib/categories.db.ts).
 */
import { readFile } from "node:fs/promises";
import path from "node:path";

import { z } from "zod";

import type { Calendar } from "./calendar";
import { SLUG } from "./channels";
import { istDayOf } from "./facebook";

const DayFile = z.object({ items: z.array(z.object({
  id: z.string(), kind: z.enum(["post", "story"]), slot: z.string(), title: z.string(), caption: z.string().default(""), passed: z.boolean().default(false),
})) });
type Plan = Calendar["plan"];

const HOUR_MS = 3_600_000, TTL = 5 * 60_000;
const cache = new Map<string, { at: number; plan: Plan }>();

/** The day file's text; null when that day isn't made yet. Any other failure throws. */
async function dayFile(slug: string, day: string): Promise<string | null> {
  const local = await readFile(path.join(process.cwd(), "..", "..", "channels", slug, "social", `${day}.json`), "utf-8").catch(() => null);
  if (local !== null) return local;
  const token = process.env.GITHUB_TOKEN, repo = process.env.GITHUB_REPOSITORY;
  if (!token || !repo) return null;
  const res = await fetch(`https://api.github.com/repos/${repo}/contents/channels/${slug}/social/${day}.json?ref=main`, {
    headers: { authorization: `Bearer ${token}`, "x-github-api-version": "2022-11-28", accept: "application/vnd.github.raw" },
    cache: "no-store", signal: AbortSignal.timeout(6_000),
  });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`GitHub answered ${res.status}`);
  return res.text();
}

async function planOf(slug: string, day: string): Promise<Plan> {
  const key = `${slug}/${day}`, hit = cache.get(key);
  if (hit && Date.now() - hit.at < TTL) return hit.plan;
  const text = await dayFile(slug, day);
  const plan = text === null ? [] : DayFile.parse(JSON.parse(text)).items.filter((x) => x.passed)
    .map((x) => ({ id: x.id, what: x.kind, slot: x.slot, title: x.title, caption: x.caption }));
  cache.set(key, { at: Date.now(), plan });
  return plan;
}

/** The items of the running social day (09:00 to 08:59 IST), the one 3 hours ago and the next. `failed`: a file couldn't be read. */
export async function socialPlan(slug: string, now = Date.now()): Promise<{ plan: Plan; planFailed: boolean }> {
  if (!SLUG.test(slug)) return { plan: [], planFailed: false };
  const days = [...new Set([-12, -9, 15].map((h) => istDayOf(now + h * HOUR_MS)))];
  const read = await Promise.allSettled(days.map((d) => planOf(slug, d)));
  for (const r of read) if (r.status === "rejected") console.error(`calendar: ${slug}'s social day can't be read:`, r.reason);
  return { plan: read.flatMap((r) => (r.status === "fulfilled" ? r.value : [])), planFailed: read.some((r) => r.status === "rejected") };
}
