// Render a labs composition to mp4: node scripts/lab-render.mjs <CompositionId> <out.mp4>
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";
import path from "node:path";
const [id, out] = process.argv.slice(2);
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts"), publicDir: path.resolve("public") });
const chromiumOptions = { gl: process.platform === "linux" ? "swangle" : "angle" };
const composition = await selectComposition({ serveUrl, id, chromiumOptions, timeoutInMilliseconds: 240000 });
let last = -1;
const t0 = Date.now();
await renderMedia({
  composition, serveUrl, codec: "h264", audioCodec: "aac", outputLocation: path.resolve(out), chromiumOptions,
  concurrency: Number(process.env.CONC ?? 2), timeoutInMilliseconds: 240000, muted: true,
  ...(process.env.FRAMES ? { frameRange: process.env.FRAMES.split("-").map(Number) } : {}), ...(process.env.SCALE ? { scale: Number(process.env.SCALE) } : {}),
  onProgress: ({ progress, renderedFrames, encodedFrames }) => {
    const p = Math.floor(progress * 20);
    if (p !== last) { last = p; console.log(`progress ${Math.round(progress * 100)}% rendered ${renderedFrames} encoded ${encodedFrames} after ${Math.round((Date.now() - t0) / 1000)}s`); }
  },
});
console.log(`done ${out} in ${Math.round((Date.now() - t0) / 1000)}s`);
