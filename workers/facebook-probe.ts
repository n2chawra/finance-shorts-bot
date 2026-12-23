/**
 * Asks Facebook, metric by metric, what it answers for each Page, two of its Reels, an image post and a Story (Meta retires insights
 * metrics without the reference page saying so). Reads only, touches no database: run by hand in
 * .github/workflows/facebook-probe.yml when a number on the dashboard's Facebook pages goes blank.
 */
import path from "node:path";

import { graph, loadConfig } from "./lib/facebook.ts";
import { tokenScopes } from "./lib/social.ts";

const REEL = ["blue_reels_play_count", "fb_reels_total_plays", "fb_reels_replay_count", "post_impressions_unique", "post_total_media_view_unique", "post_media_view",
  "post_video_avg_time_watched", "post_video_view_time", "post_video_followers", "post_video_social_actions", "post_video_likes_by_reaction_type", "post_video_retention_graph", "total_video_retention_graph"];
const POST = ["post_total_media_view_unique", "post_media_view", "post_clicks", "post_reactions_by_type_total", "post_activity_by_action_type"];
const PAGE = ["page_media_view", "page_total_media_view_unique", "page_daily_follows_unique", "page_daily_unfollows_unique", "page_follows", "page_post_engagements", "page_views_total", "page_video_views",
  "page_follows_country", "content_monetization_earnings", "monetization_approximate_earnings"];
const FIELDS = ["shares", "reactions.summary(total_count).limit(0)", "comments.summary(true).limit(0)", "likes.summary(true).limit(0)", "comments.summary(true)", "permalink_url", "post_id", "views"];

const cfg = loadConfig(path.resolve(import.meta.dirname, ".."));
const tokens = JSON.parse(process.env.FB_PAGE_TOKENS || "{}") as Record<string, string>;
const short = (v: unknown) => JSON.stringify(v ?? null).replace(/access_token=[^"&\\]+/g, "access_token=…").slice(0, 260);

async function ask(label: string, node: string, params: Record<string, string>, token: string): Promise<unknown> {
  try {
    const r = await graph(cfg, "GET", node, params, token), list = r.data as { values?: unknown }[] | undefined;
    console.log(`  ok   ${label}: ${short(list ? list.map((m) => m.values ?? m) : r)}`);
    return r;
  } catch (e) { console.log(`  NO   ${label}: ${short(e instanceof Error ? e.message : e)}`); return null; }
}

type Listed = { data?: { id?: string; post_id?: string; attachments?: { data?: { media_type?: string }[] } }[] };
for (const [slug, page] of Object.entries(cfg.pages)) {
  const token = tokens[page.pageId];
  if (!token) continue;
  console.log(`== ${page.name} (${slug})`);
  console.log(`  scopes: ${(await tokenScopes(cfg, token).catch(() => ["?"])).join(", ")}`);
  await ask("page fields", page.pageId, { fields: "followers_count,fan_count" }, token);
  for (const m of PAGE) await ask(`page ${m}`, `${page.pageId}/insights`, { metric: m, period: "day" }, token);
  const reels = (await graph(cfg, "GET", `${page.pageId}/video_reels`, { limit: "6", fields: "id" }, token).catch(() => ({}))) as Listed;
  for (const r of (reels.data ?? []).slice(4, 6)) {
    console.log(` Reel ${r.id}`);
    for (const m of REEL) await ask(`video_insights ${m}`, `${r.id}/video_insights`, { metric: m }, token);
    for (const f of FIELDS) await ask(`field ${f}`, r.id!, { fields: f }, token);
    const own = (await graph(cfg, "GET", r.id!, { fields: "post_id" }, token).catch(() => null))?.post_id;
    const post = own ? `${page.pageId}_${String(own).split("_").pop()}` : null;
    if (post) for (const m of ["post_total_media_view_unique", "post_media_view", "post_impressions_unique"]) await ask(`its post's insights ${m}`, `${post}/insights`, { metric: m, period: "lifetime" }, token);
    if (post) await ask("its post's shares", post, { fields: "shares" }, token);
  }
  const posts = (await graph(cfg, "GET", `${page.pageId}/published_posts`, { limit: "15", fields: "id,attachments{media_type}" }, token).catch((e) => { console.log(`  NO   published_posts: ${short(e instanceof Error ? e.message : e)}`); return {}; })) as Listed;
  const photo = (posts.data ?? []).find((p) => p.attachments?.data?.[0]?.media_type === "photo");
  const stories = (await graph(cfg, "GET", `${page.pageId}/stories`, { limit: "3" }, token).catch(() => ({}))) as Listed;
  for (const [kind, id] of [["post", photo?.id], ["story", stories.data?.[0]?.post_id]] as const) {
    if (!id) { console.log(` no ${kind} found`); continue; }
    console.log(` ${kind} ${id}`);
    for (const m of POST) await ask(`insights ${m}`, `${id}/insights`, { metric: m, period: "lifetime" }, token);
    for (const f of FIELDS) await ask(`field ${f}`, id, { fields: f }, token);
  }
}
