/**
 * Why Instagram refuses a Short: uploads it several ways and times, unpublished (an unpublished Reel is never seen and expires in
 * a day), and prints Instagram's whole answer to each. Touches no database: run by hand in
 * .github/workflows/instagram-probe.yml.  PROBE_SLUG: the channel.  PROBE_IDS: Shorts, comma separated.
 */
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

import { graph, loadConfig } from "./lib/facebook.ts";
import { downloadReleaseAsset, repoSlug } from "./lib/github.ts";
import { igAccount, igCaption } from "./lib/instagram.ts";

const ROOT = path.resolve(import.meta.dirname, "..");
const cfg = loadConfig(ROOT), slug = process.env.PROBE_SLUG || "kaise-chalta-hai", page = cfg.pages[slug];
if (!page) throw new Error(`${slug} has no Page`);
const token = (JSON.parse(process.env.FB_PAGE_TOKENS || "{}") as Record<string, string>)[page.pageId];
if (!token) throw new Error("no Page token");
const ig = (await igAccount(cfg, page, token)).id;
const hide = (s: string) => s.replaceAll(token, "…").slice(0, 900);

const ffmpeg = (from: string, to: string, args: string[]) => execFileSync("ffmpeg", ["-y", "-v", "error", "-i", from, ...args, "-movflags", "+faststart", to], { stdio: ["ignore", "inherit", "inherit"] });
const AAC = ["-c:a", "aac", "-b:a", "128k", "-ar", "48000", "-ac", "2"];
const X264 = ["-c:v", "libx264", "-preset", "veryfast", "-crf", "17", "-maxrate", "16M", "-bufsize", "24M", "-pix_fmt", "yuv420p", "-flags", "+cgop"];

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
/** What Instagram says it has of the video, for up to `tries` looks 6 s apart. */
async function settled(id: string, tries: number): Promise<string> {
  let last = "";
  for (let i = 0; i < tries; i++) {
    const s = await graph(cfg, "GET", id, { fields: "status_code,status,video_status" }, token!).catch((e) => ({ status_code: "?", video_status: String(e) }) as Record<string, unknown>);
    last = `${String(s.status_code)} ${hide(JSON.stringify(s.video_status ?? null))}`;
    if (s.status_code !== "IN_PROGRESS") break;
    await sleep(6_000);
  }
  return last;
}

/** One upload; `curl` sends it without Node's fetch. */
async function upload(name: string, file: string, caption: string, curl: boolean): Promise<string> {
  const t = Date.now(), size = statSync(file).size;
  try {
    const id = String((await graph(cfg, "POST", `${ig}/media`, { media_type: "REELS", upload_type: "resumable", caption, share_to_feed: "true" }, token!)).id);
    const url = `https://rupload.facebook.com/ig-api-upload/${cfg.graphVersion}/${id}`;
    let text: string;
    if (curl) {
      // the headers go in through stdin: a token on the command line shows in an error message
      text = execFileSync("curl", ["-sS", "-X", "POST", "-H", "@-", "--data-binary", `@${file}`, url], { input: `Authorization: OAuth ${token}\noffset: 0\nfile_size: ${size}\n`, encoding: "utf8" });
    } else {
      text = await (await fetch(url, { method: "POST", headers: { authorization: `OAuth ${token}`, offset: "0", file_size: String(size) }, body: readFileSync(file) })).text();
    }
    const ok = text.includes('"success":true'), sec = ((Date.now() - t) / 1000).toFixed(1);
    return `${ok ? "ok" : "NO"} ${name} ${(size / 1e6).toFixed(0)} MB in ${sec} s: ${ok ? "" : `${hide(text)} | ${await settled(id, 5)}`}`;
  } catch (e) { return `NO ${name}: ${hide(String(e))} ${hide(String((e as { cause?: unknown }).cause ?? ""))}`; }
}

for (const id of (process.env.PROBE_IDS || "").split(",").map((s) => s.trim()).filter(Boolean)) {
  const dir = mkdtempSync(path.join(tmpdir(), "igp-")), f = (n: string) => path.join(dir, n);
  await downloadReleaseAsset(repoSlug(ROOT), `video-${id}`, "video.mp4", f("raw.mp4"));
  ffmpeg(f("raw.mp4"), f("now.mp4"), [...X264, ...AAC, "-use_editlist", "0"]);
  ffmpeg(f("raw.mp4"), f("small.mp4"), [...X264, "-maxrate", "5M", "-bufsize", "10M", ...AAC, "-use_editlist", "0"]);
  const m = JSON.parse(readFileSync(path.join(ROOT, "channels", slug, "videos", id, "manifest.json"), "utf8")) as { title: string; description: string };
  const caption = igCaption({ title: m.title, description: m.description });
  console.log(`== ${id}`);
  for (let i = 0; i < 4; i++) {
    console.log(await upload("as now", f("now.mp4"), caption, false));
    console.log(await upload("small", f("small.mp4"), caption, false));
    console.log(await upload("curl", f("now.mp4"), caption, true));
  }
}
