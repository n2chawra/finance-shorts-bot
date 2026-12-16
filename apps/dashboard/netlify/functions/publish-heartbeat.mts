/**
 * Netlify scheduled function: every 15 minutes, start the Publish workflow if it hasn't started in
 * the last 65 (Publish runs hourly since 2026-11-25, to save Supabase egress). GitHub's own cron drops runs for hours on busy days; Netlify's scheduler is separate,
 * so publishing (slots and "Upload now") keeps going either way. A no-op without GITHUB_ACTIONS_TOKEN.
 * It does the same for the hourly Facebook Reels workflow (16 Dec 2026: GitHub ran it twice in two days, so most
 * Reel slots went unposted).
 */
import { dispatchIfIdle, dispatchPublish } from "../../src/lib/dispatch";

export default async function handler(): Promise<Response> {
  try {
    const r = await dispatchPublish(65);
    console.log(`publish-heartbeat: ${r.why}`);
    // Facebook separately, so a failure there never stops Publish
    const fb = await dispatchIfIdle("facebook.yml", 65).catch((e: unknown) => ({ why: `facebook: ${e instanceof Error ? e.message : String(e)}` }));
    console.log(`publish-heartbeat: ${fb.why}`);
    return new Response(`${r.why}; ${fb.why}`);
  } catch (e) {
    const why = e instanceof Error ? e.message : String(e);
    console.error(`publish-heartbeat: ${why}`);
    return new Response(why, { status: 500 });
  }
}

export const config = { schedule: "*/15 * * * *" };
