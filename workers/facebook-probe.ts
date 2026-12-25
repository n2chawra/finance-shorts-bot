/**
 * Asks Facebook, metric by metric, what it answers for each Page, a Reel, an image post and a Story (Meta retires insights
 * metrics without the reference page saying so). Reads only, touches no database: run by hand in
 * .github/workflows/facebook-probe.yml when a number on the dashboard's Facebook pages goes blank.
 */
import path from "node:path";

import { graph, loadConfig } from "./lib/facebook.ts";
import { tokenScopes } from "./lib/social.ts";

const REEL = ["blue_reels_play_count", "fb_reels_total_plays", "fb_reels_replay_count", "post_impressions_unique", "post_total_media_view_unique", "post_media_view",
  "post_video_avg_time_watched", "post_video_view_time", "post_video_followers", "post_video_social_actions", "post_video_likes_by_reaction_type", "post_video_retention_graph", "total_video_retention_graph"];
const POST = ["post_total_media_view_unique", "post_media_view", "post_clicks", "post_reactions_by_type_total", "post_activity_by_action_type"];
const STORY = ["page_story_impressions_by_story_id", "page_story_impressions_by_story_id_unique", "pages_fb_story_replies", "pages_fb_story_shares", "pages_fb_story_thread_lightweight_reactions", "pages_fb_story_sticker_interactions"];
const PAGE = ["page_media_view", "page_total_media_view_unique", "page_daily_follows_unique", "page_daily_unfollows_unique", "page_follows", "page_post_engagements", "page_views_total", "page_video_views",
  "page_follows_country", "content_monetization_earnings", "monetization_approximate_earnings"];
const FIELDS = ["shares", "reactions.summary(total_count).limit(0)", "comments.summary(true).limit(0)", "likes.summary(true).limit(0)", "comments.summary(true)", "permalink_url", "post_id", "views"];

/** PROBE=audience (the workflow's `audience` input): who watches and from where, on each Page and its most played Reel. */
const REEL_AUDIENCE = ["post_video_view_time_by_age_bucket_and_gender", "post_video_view_time_by_region_id", "post_video_view_time_by_country_id", "post_video_view_time_by_distribution_type",
  "post_video_views_by_distribution_type", "total_video_view_time_by_age_bucket_and_gender", "total_video_view_time_by_region_id", "total_video_view_time_by_country_id", "total_video_view_time_by_distribution_type",
  "total_video_views_by_distribution_type", "post_video_views_15s", "post_video_views_60s", "total_video_views", "total_video_views_unique", "total_video_30s_views", "total_video_60s_excludes_shorter_views",
  "total_video_complete_views", "total_video_avg_time_watched", "post_video_retention_graph_gender_male", "post_video_retention_graph_gender_female", "post_video_retention_graph_autoplayed", "fb_reels_replay_count"];
const PAGE_AUDIENCE = ["page_follows_country", "page_follows_city", "page_follows_locale", "page_follows_gender_age", "page_fans_country", "page_fans_city", "page_fans_locale", "page_fans_gender_age",
  "page_impressions_by_country_unique", "page_impressions_by_city_unique", "page_impressions_by_age_gender_unique", "page_content_activity_by_country_unique", "page_video_view_time", "page_video_views_by_country",
  "page_video_complete_views_30s", "page_video_repeat_views", "page_video_views_unique", "page_actions_post_reactions_total", "page_daily_follows", "page_daily_unfollows", "page_total_actions"];
const DAY_S = 86_400;

const cfg = loadConfig(path.resolve(import.meta.dirname, ".."));
const tokens = JSON.parse(process.env.FB_PAGE_TOKENS || "{}") as Record<string, string>;
const short = (v: unknown, max = 260) => JSON.stringify(v ?? null).replace(/access_token=[^"&\\]+/g, "access_token=…").slice(0, max);

type Say = (line: string) => void;
async function ask(say: Say, label: string, node: string, params: Record<string, string>, token: string, max = 260): Promise<void> {
  try {
    const r = await graph(cfg, "GET", node, params, token), list = r.data as { values?: unknown }[] | undefined;
    say(`  ok   ${label}: ${short(list ? list.map((m) => m.values ?? m) : r, max)}`);
  } catch (e) { say(`  NO   ${label}: ${short(e instanceof Error ? e.message : e, max)}`); }
}

type Listed = { data?: { id?: string; post_id?: string; attachments?: { data?: { media_type?: string }[] } }[] };
const list = (node: string, params: Record<string, string>, token: string): Promise<Listed> => graph(cfg, "GET", node, params, token).catch(() => ({})) as Promise<Listed>;

async function probe(slug: string, page: { pageId: string; name: string }, token: string): Promise<string[]> {
  const out: string[] = [], say: Say = (l) => { out.push(l); };
  say(`== ${page.name} (${slug})`);
  say(`  scopes: ${(await tokenScopes(cfg, token).catch(() => ["?"])).join(", ")}`);
  await ask(say, "page fields", page.pageId, { fields: "followers_count,fan_count" }, token);
  for (const m of PAGE) await ask(say, `page ${m}`, `${page.pageId}/insights`, { metric: m, period: "day" }, token);
  const reel = (await list(`${page.pageId}/video_reels`, { limit: "6", fields: "id" }, token)).data?.at(-1)?.id;
  if (reel) {
    say(` Reel ${reel}`);
    for (const m of REEL) await ask(say, `video_insights ${m}`, `${reel}/video_insights`, { metric: m }, token, m.includes("retention") ? 900 : 260);
    for (const f of FIELDS) await ask(say, `field ${f}`, reel, { fields: f }, token);
    const own = (await graph(cfg, "GET", reel, { fields: "post_id,length" }, token).catch(() => null));
    say(`  length: ${String(own?.length)}`);
    const post = own?.post_id ? `${page.pageId}_${String(own.post_id).split("_").pop()}` : null;
    if (post) for (const m of POST) await ask(say, `its post's insights ${m}`, `${post}/insights`, { metric: m, period: "lifetime" }, token);
  }
  const posts = await list(`${page.pageId}/published_posts`, { limit: "25", fields: "id,attachments{media_type}" }, token);
  // an older one: the newest has no numbers yet
  const photo = (posts.data ?? []).filter((p) => p.attachments?.data?.[0]?.media_type === "photo").at(-1)?.id;
  if (photo) {
    say(` post ${photo}`);
    for (const m of POST) await ask(say, `insights ${m}`, `${photo}/insights`, { metric: m, period: "lifetime" }, token);
    for (const f of FIELDS) await ask(say, `field ${f}`, photo, { fields: f }, token);
  }
  const story = (await list(`${page.pageId}/stories`, { limit: "10" }, token)).data?.at(-1)?.post_id;
  if (story) {
    say(` story ${story}`);
    await ask(say, "the names Facebook takes", `${story}/insights`, { metric: "none" }, token, 1500);
    for (const m of STORY) await ask(say, `insights ${m}`, `${story}/insights`, { metric: m }, token);
    for (const m of POST) await ask(say, `as a page post ${m}`, `${page.pageId}_${story}/insights`, { metric: m, period: "lifetime" }, token);
  }
  return out;
}

async function audience(slug: string, page: { pageId: string; name: string }, token: string): Promise<string[]> {
  const out: string[] = [], say: Say = (l) => { out.push(l); }, now = Math.floor(Date.now() / 1000), at = `${page.pageId}/insights`;
  say(`== ${page.name} (${slug})`);
  const reels = (await graph(cfg, "GET", `${page.pageId}/video_reels`, { limit: "60", fields: "id,views,post_id" }, token).catch(() => ({}))) as { data?: { id: string; views?: number; post_id?: string }[] };
  const top = [...(reels.data ?? [])].sort((a, b) => (b.views ?? 0) - (a.views ?? 0))[0];
  const asks: [string, string, Record<string, string>, number][] = [
    ["page: the names Facebook takes", at, { metric: "none" }, 6000],
    ...PAGE_AUDIENCE.flatMap((m): [string, string, Record<string, string>, number][] => [[`page ${m} day`, at, { metric: m, period: "day" }, 500]]),
    ...["page_media_view", "page_total_media_view_unique"].flatMap((m) => ["is_from_followers", "is_from_ads", "country", "age", "media_type"].map((b): [string, string, Record<string, string>, number] => [`page ${m} by ${b}`, at, { metric: m, period: "day", breakdown: b }, 500])),
    ["page history 90 days", at, { metric: "page_media_view", period: "day", since: String(now - 90 * DAY_S), until: String(now) }, 700],
    ["page 28 days", at, { metric: "page_total_media_view_unique", period: "days_28" }, 300],
  ];
  if (top) {
    say(` Reel ${top.id}, ${top.views} views`);
    asks.push([`reel: the names Facebook takes`, `${top.id}/video_insights`, { metric: "none" }, 6000], [`reel: everything it gives unasked`, `${top.id}/video_insights`, {}, 4000]);
    for (const m of REEL_AUDIENCE) asks.push([`reel ${m}`, `${top.id}/video_insights`, { metric: m }, 900]);
    const post = String(top.post_id ?? "").split("_").pop();
    if (post) for (const b of ["is_from_followers", "is_from_ads", "country", "age"]) asks.push([`its post's views by ${b}`, `${page.pageId}_${post}/insights`, { metric: "post_media_view", period: "lifetime", breakdown: b }, 500]);
  }
  // five at a time, printed in order
  const lines: string[][] = asks.map(() => []);
  let next = 0;
  await Promise.all(Array.from({ length: 5 }, async () => { for (let i = next++; i < asks.length; i = next++) { const [label, node, params, max] = asks[i]!; await ask((l) => { lines[i]!.push(l); }, label, node, params, token, max); } }));
  return [...out, ...lines.flat()];
}

const run = process.env.PROBE === "audience" ? audience : probe;
const jobs = Object.entries(cfg.pages).filter(([, page]) => tokens[page.pageId]).map(([slug, page]) => run(slug, page, tokens[page.pageId]!).catch((e) => [`== ${slug}: ${short(e instanceof Error ? e.message : e)}`]));
for (const job of jobs) console.log((await job).join("\n"));
