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

const jobs = Object.entries(cfg.pages).filter(([, page]) => tokens[page.pageId]).map(([slug, page]) => probe(slug, page, tokens[page.pageId]!).catch((e) => [`== ${slug}: ${short(e instanceof Error ? e.message : e)}`]));
for (const job of jobs) console.log((await job).join("\n"));
