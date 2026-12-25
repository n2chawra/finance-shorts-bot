/**
 * The Categories page's data (lib/categories.ts): the channel's own files, from the local checkout, else from the repo with
 * the read-only GITHUB_TOKEN (the deployed path, like lib/channel-pack.ts). No database rows are read for the mix.
 */
import { readFile } from "node:fs/promises";
import path from "node:path";

import { buildCategories, type Categories } from "./categories";
import { currentChannel } from "./channel-scope";
import { SLUG } from "./channels";

const TTL = 5 * 60_000;
const cache = new Map<string, { at: number; value: Categories }>();

/** The file as JSON; null when it doesn't exist. Any other failure throws, so the page never calls it "no fixed mix". */
async function channelFile(slug: string, rel: string): Promise<unknown> {
  const local = await readFile(path.join(process.cwd(), "..", "..", "channels", slug, rel), "utf-8").catch(() => null);
  if (local !== null) return JSON.parse(local);
  const token = process.env.GITHUB_TOKEN, repo = process.env.GITHUB_REPOSITORY;
  if (!token || !repo) throw new Error("The mix can't be read: GITHUB_TOKEN or GITHUB_REPOSITORY is not set");
  const res = await fetch(`https://api.github.com/repos/${repo}/contents/channels/${slug}/${rel}?ref=main`, {
    headers: { authorization: `Bearer ${token}`, "x-github-api-version": "2022-11-28", accept: "application/vnd.github.raw" },
    cache: "no-store",
  });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`The mix can't be read from GitHub (${res.status})`);
  return JSON.parse(await res.text());
}

export async function getCategories(): Promise<Categories> {
  const slug = await currentChannel();
  if (!SLUG.test(slug)) throw new Error("Unknown channel");
  const hit = cache.get(slug);
  if (hit && Date.now() - hit.at < TTL) return hit.value;
  const [formats, pack] = await Promise.all([channelFile(slug, "research/formats.json"), channelFile(slug, "channel.json")]);
  const value = buildCategories(formats, pack);
  cache.set(slug, { at: Date.now(), value });
  return value;
}
