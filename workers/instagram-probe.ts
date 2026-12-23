/**
 * Why Instagram refuses a Short: uploads it several ways, unpublished (an unpublished Reel is never seen and expires in
 * a day), and prints Instagram's whole answer to each. Touches no database: run by hand in
 * .github/workflows/instagram-probe.yml.  PROBE_SLUG: the channel.  PROBE_IDS: Shorts, comma separated.
 */
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

import { graph, loadConfig } from "./lib/facebook.ts";
import { downloadReleaseAsset, repoSlug } from "./lib/github.ts";
import { containerStatus, igAccount, igCaption } from "./lib/instagram.ts";
import { youtubeMeta } from "./lib/publishing.ts";

const ROOT = path.resolve(import.meta.dirname, "..");
const cfg = loadConfig(ROOT), slug = process.env.PROBE_SLUG || "india-maps", page = cfg.pages[slug];
if (!page) throw new Error(`${slug} has no Page`);
const token = (JSON.parse(process.env.FB_PAGE_TOKENS || "{}") as Record<string, string>)[page.pageId];
if (!token) throw new Error("no Page token");
const ig = (await igAccount(cfg, page, token)).id;
const hide = (s: string) => s.replaceAll(token, "…").slice(0, 900);

const ffmpeg = (from: string, to: string, args: string[]) => execFileSync("ffmpeg", ["-y", "-v", "error", "-i", from, ...args, "-movflags", "+faststart", to], { stdio: ["ignore", "inherit", "inherit"] });
const AAC = ["-c:a", "aac", "-b:a", "128k", "-ar", "48000", "-ac", "2"];
const X264 = ["-c:v", "libx264", "-preset", "veryfast", "-crf", "17", "-maxrate", "16M", "-bufsize", "24M", "-pix_fmt", "yuv420p", "-flags", "+cgop"];

async function settled(id: string): Promise<string> {
  for (let i = 0; i < 16; i++) {
    const s = await containerStatus(cfg, id, token!);
    if (s.code !== "IN_PROGRESS") return `${s.code} ${s.detail}`;
    await new Promise((r) => setTimeout(r, 8_000));
  }
  return "still processing after 2 minutes";
}

async function upload(name: string, file: string, caption: string): Promise<string> {
  try {
    const id = String((await graph(cfg, "POST", `${ig}/media`, { media_type: "REELS", upload_type: "resumable", caption, share_to_feed: "true" }, token!)).id);
    const res = await fetch(`https://rupload.facebook.com/ig-api-upload/${cfg.graphVersion}/${id}`, { method: "POST",
      headers: { authorization: `OAuth ${token}`, offset: "0", file_size: String(statSync(file).size) }, body: readFileSync(file) });
    const text = await res.text();
    return `${res.ok ? "ok" : "NO"} ${name} (${statSync(file).size} bytes, caption ${caption.length}): ${res.status} ${hide(text)} | trace ${res.headers.get("x-fb-trace-id") ?? "?"} | ${await settled(id)}`;
  } catch (e) { return `NO ${name}: ${hide(String(e))}`; }
}

async function byUrl(id: string, caption: string): Promise<string> {
  try {
    const rel = (await (await fetch(`https://api.github.com/repos/${repoSlug(ROOT)}/releases/tags/video-${id}`, { headers: { authorization: `Bearer ${process.env.GITHUB_TOKEN}` } })).json()) as { assets: { name: string; browser_download_url: string }[] };
    const url = rel.assets.find((a) => a.name.endsWith(".mp4"))!.browser_download_url;
    const made = await graph(cfg, "POST", `${ig}/media`, { media_type: "REELS", video_url: url, caption, share_to_feed: "true" }, token!);
    return `by url: ${await settled(String(made.id))}`;
  } catch (e) { return `NO by url: ${hide(String(e))}`; }
}

for (const id of (process.env.PROBE_IDS || "").split(",").map((s) => s.trim()).filter(Boolean)) {
  const dir = mkdtempSync(path.join(tmpdir(), "igp-")), f = (n: string) => path.join(dir, n);
  await downloadReleaseAsset(repoSlug(ROOT), `video-${id}`, "video.mp4", f("raw.mp4"));
  ffmpeg(f("raw.mp4"), f("now.mp4"), [...X264, ...AAC, "-use_editlist", "0"]);
  ffmpeg(f("raw.mp4"), f("edit.mp4"), [...X264, ...AAC]);
  ffmpeg(f("raw.mp4"), f("tv.mp4"), ["-vf", "scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p", ...X264, "-g", "60", "-color_range", "tv", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", ...AAC]);
  ffmpeg(f("now.mp4"), f("cut.mp4"), ["-t", "40", "-c", "copy", "-use_editlist", "0"]);
  const m = JSON.parse(readFileSync(path.join(ROOT, "channels", slug, "videos", id, "manifest.json"), "utf8")) as { title: string; description: string; hashtags?: string[]; tags?: string[] };
  const caption = igCaption(youtubeMeta({ title: m.title, description: m.description, tags: m.tags ?? m.hashtags ?? [] }, m.description.slice(-20), "short"));
  console.log(`== ${id}\n${(await Promise.all([
    upload("as now", f("now.mp4"), caption), upload("as now, short caption", f("now.mp4"), "Test"), upload("as now, first 40 s", f("cut.mp4"), caption),
    upload("original file", f("raw.mp4"), caption), upload("edit list kept", f("edit.mp4"), caption), upload("tv range bt709", f("tv.mp4"), caption), byUrl(id, caption),
  ])).join("\n")}`);
}
