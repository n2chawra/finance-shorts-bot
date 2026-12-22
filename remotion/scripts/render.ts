/**
 * Render a timeline.json (renderer/timeline/build.py) with the Story composition.
 *
 *   tsx scripts/render.ts video  --timeline t.json --out silent.mp4 [--from F --to T] [--bundle dir]
 *   tsx scripts/render.ts stills --timeline t.json --out dir/ (--frames 0,90,300 | --every 5) [--bundle dir] [--probe 1]
 *   tsx scripts/render.ts frames --timeline t.json --out dir/ --frames 0,8,16 [--scale 0.25] [--bundle dir] [--probe 1]
 *   tsx scripts/render.ts thumbnail --timeline t.json --out thumbnail.png [--bundle dir]
 *   tsx scripts/render.ts model --video <id> --component Model<Name> --out dir/ --frames 0,1,2,3,4,5 [--bundle dir]
 *   tsx scripts/render.ts bundle --out dir/
 *
 * Video is silent: Python mixed the audio and muxes it on afterwards (renderer/remotion.py).
 * --from/--to render one chunk so a long video can be rendered in pieces under a command time cap.
 * Prints "progress <0..1>" lines for a monitor, and "done <path>" at the end. With --probe, stills
 * and frames also print "probe {frame, items}" lines: every visible text box (src/fx/probe.tsx). `frames` draws many frames
 * fast in a few long-lived tabs (the animator's dense strips, generator/run.py strips), small with --scale.
 */
import { bundle } from "@remotion/bundler";
import { openBrowser, renderFrames, renderMedia, renderStill, selectComposition } from "@remotion/renderer";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { findBrowser } from "./browser";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const COMPOSITION = "Story";

function args(argv: string[]): { mode: string; opts: Record<string, string> } {
  const [mode = "", ...rest] = argv;
  const opts: Record<string, string> = {};
  for (let i = 0; i < rest.length; i += 2) {
    const k = rest[i]!, v = rest[i + 1];
    if (!k.startsWith("--") || v === undefined) throw new Error(`expected --name value pairs, got ${k}`);
    opts[k.slice(2)] = v;
  }
  return { mode, opts };
}

async function serveUrl(dir: string | undefined): Promise<string> {
  if (dir) return path.resolve(dir);
  return bundle({ entryPoint: path.join(ROOT, "src", "index.ts"), publicDir: path.join(ROOT, "public") });
}

async function main(): Promise<void> {
  const { mode, opts } = args(process.argv.slice(2));
  const browserExecutable = findBrowser();
  const concurrency = Number(opts.concurrency ?? Math.max(1, os.cpus().length));
  // a WebGL backend for videos drawn with the 3D kit (src/three): set by renderer/remotion.py only for
  // them ("angle" on a GPU machine, "swangle" without one), so every other video renders exactly as before
  type Gl = "angle" | "swangle" | "egl" | "swiftshader" | "vulkan" | "angle-egl";
  let gl = (opts.gl ?? process.env.REMOTION_GL) as Gl | undefined;
  // a 3D thumbnail (thumbnail.engine "3d", compositions/LongThumb3D.tsx) always needs WebGL, even when
  // the caller didn't set one: the GPU on a desktop, software on a Linux box without one
  let thumb3d = false;
  if (mode === "thumbnail" && opts.timeline) {
    const th = (JSON.parse(readFileSync(opts.timeline, "utf8")) as { thumbnail?: { engine?: string } | null }).thumbnail;
    thumb3d = th?.engine === "3d";
    if (thumb3d && !gl) gl = process.platform === "linux" ? "swangle" : "angle";
  }
  const chromiumOptions = gl ? { gl } : {};
  // a 3D frame can take 30+ s in the cloud (software WebGL, shaders compiling on the first one); every
  // render call gets 2 minutes then, not the default 30 s (the cloud check of 18 Nov timed out on stills)
  const timeouts = gl ? { timeoutInMilliseconds: 120_000 } : {};

  if (mode === "bundle") {
    if (!opts.out) throw new Error("bundle needs --out");
    const out = await bundle({ entryPoint: path.join(ROOT, "src", "index.ts"), publicDir: path.join(ROOT, "public"), outDir: path.resolve(opts.out) });
    console.log(`done ${out}`);
    return;
  }
  if (mode === "model") {
    // one of a video's 3D models on its turntable (compositions/ModelSheet.tsx): each frame is another view
    if (!opts.video || !opts.component || !opts.out || !opts.frames) throw new Error("model needs --video, --component, --frames and --out");
    const inputProps = { video: opts.video, component: opts.component };
    const url = await serveUrl(opts.bundle);
    const composition = await selectComposition({ serveUrl: url, id: "ModelSheet", inputProps, browserExecutable, chromiumOptions, ...timeouts });
    mkdirSync(path.resolve(opts.out), { recursive: true });
    for (const frame of opts.frames.split(",").map(Number)) {
      await renderStill({ composition, serveUrl: url, inputProps, frame, output: path.join(path.resolve(opts.out), `f${String(frame).padStart(5, "0")}.jpg`),
        imageFormat: "jpeg", jpegQuality: 92, browserExecutable, chromiumOptions, ...timeouts });
    }
    console.log(`done ${path.resolve(opts.out)}`);
    return;
  }
  if (mode !== "video" && mode !== "stills" && mode !== "frames" && mode !== "thumbnail") throw new Error("mode must be video, stills, frames, thumbnail or bundle");
  if (!opts.timeline || !opts.out) throw new Error(`${mode} needs --timeline and --out`);

  const timeline: unknown = JSON.parse(readFileSync(opts.timeline, "utf8"));
  const inputProps = { timeline, probe: (mode === "stills" || mode === "frames") && opts.probe === "1" };
  const url = await serveUrl(opts.bundle);
  if (mode === "thumbnail") {
    const thumb = await selectComposition({ serveUrl: url, id: thumb3d ? "LongThumb3D" : "Thumbnail", inputProps, browserExecutable, chromiumOptions, ...timeouts });
    await renderStill({ composition: thumb, serveUrl: url, inputProps, frame: 0, output: path.resolve(opts.out), imageFormat: "png", browserExecutable, chromiumOptions, ...timeouts });
    console.log(`done ${path.resolve(opts.out)}`);
    return;
  }
  const composition = await selectComposition({ serveUrl: url, id: COMPOSITION, inputProps, browserExecutable, chromiumOptions, ...timeouts });

  if (mode === "video") {
    const last = composition.durationInFrames - 1;
    const from = Math.max(0, Number(opts.from ?? 0)), to = Math.min(last, Number(opts.to ?? last));
    let shown = -1;
    await renderMedia({
      composition, serveUrl: url, inputProps, codec: "h264", outputLocation: path.resolve(opts.out),
      muted: true, imageFormat: "jpeg", jpegQuality: 92, crf: 18, pixelFormat: "yuv420p",
      // veryfast: 15% quicker than the default medium at the same crf (measured 2026-10-21), and
      // YouTube re-encodes every upload anyway
      x264Preset: "veryfast",
      frameRange: [from, to], concurrency, browserExecutable, chromiumOptions,
      // a 3D frame can take seconds while shaders compile; the default 30 s per frame is too tight
      ...timeouts,
      onProgress: ({ progress }) => {
        const p = Math.floor(progress * 50) / 50;                     // every 2%
        if (p > shown) { shown = p; console.log(`progress ${p.toFixed(2)}`); }
      },
    });
    console.log(`done ${path.resolve(opts.out)}`);
    return;
  }

  if (mode === "frames") {
    // many frames in one pass: the pages stay open and seek, instead of a fresh page per still
    if (!opts.frames) throw new Error("frames needs --frames");
    const out = path.resolve(opts.out);
    mkdirSync(out, { recursive: true });
    const frames = opts.frames.split(",").map(Number);
    let done = 0;
    await renderFrames({
      composition, serveUrl: url, inputProps, frames, outputDir: null, imageFormat: "jpeg", jpegQuality: 85,
      scale: Number(opts.scale ?? 1), concurrency, browserExecutable, chromiumOptions, ...timeouts,
      onStart: () => undefined,
      onFrameUpdate: () => undefined,
      onBrowserLog: (log) => { if (log.text.startsWith("PROBE ")) console.log("probe " + log.text.slice(6)); },
      onFrameBuffer: (buffer, frame) => {
        writeFileSync(path.join(out, `f${String(frame).padStart(5, "0")}.jpg`), buffer);
        console.log(`progress ${(++done / frames.length).toFixed(2)}`);
      },
    });
    console.log(`done ${out}`);
    return;
  }

  // stills: specific frames, or one every N seconds plus the last frame
  const out = path.resolve(opts.out);
  mkdirSync(out, { recursive: true });
  const n = composition.durationInFrames;
  let frames: number[];
  if (opts.frames) frames = opts.frames.split(",").map(Number);
  else {
    const step = Math.round(Number(opts.every ?? 5) * composition.fps);
    frames = [];
    for (let f = 0; f < n; f += step) frames.push(f);
    frames.push(n - 1);
  }
  const browser = await openBrowser("chrome", { browserExecutable, chromiumOptions });
  try {
    // several tabs at once, one per core: a long video has 100+ stills and probes
    let next = 0, done = 0;
    const worker = async (): Promise<void> => {
      while (next < frames.length) {
        const frame = frames[next++]!;
        const file = path.join(out, `f${String(frame).padStart(5, "0")}.jpg`);
        await renderStill({
          composition, serveUrl: url, inputProps, frame, output: file, imageFormat: "jpeg", jpegQuality: 85, puppeteerInstance: browser, ...timeouts,
          onBrowserLog: (log) => { if (log.text.startsWith("PROBE ")) console.log("probe " + log.text.slice(6)); },
        });
        console.log(`progress ${(++done / frames.length).toFixed(2)}`);
      }
    };
    await Promise.all(Array.from({ length: Math.max(1, Math.min(concurrency, frames.length)) }, worker));
  } finally {
    await browser.close({ silent: true });
  }
  console.log(`done ${out}`);
}

main().catch((e: unknown) => {
  console.error(e instanceof Error ? e.stack ?? e.message : String(e));
  process.exit(1);
});
