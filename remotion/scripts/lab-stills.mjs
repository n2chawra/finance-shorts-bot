// Stills of a labs composition: node scripts/lab-stills.mjs <CompositionId> <outDir> <frame...>
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "node:path";
const [id, out, ...frames] = process.argv.slice(2);
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts"), publicDir: path.resolve("public") });
const chromiumOptions = { gl: process.platform === "linux" ? "swangle" : "angle" };
const composition = await selectComposition({ serveUrl, id, chromiumOptions, timeoutInMilliseconds: 240000 });
for (const f of frames) {
  const t = Date.now();
  await renderStill({ onBrowserLog: (l) => { if (l.type === "error" || l.type === "warning") console.log("BROWSER", l.type, l.text.slice(0, 300)); }, composition, serveUrl, frame: Number(f), output: path.join(out, `f${String(f).padStart(4, "0")}.jpg`), imageFormat: "jpeg", jpegQuality: 88, chromiumOptions, timeoutInMilliseconds: 240000 });
  console.log("still", f, `${((Date.now() - t) / 1000).toFixed(1)}s`);
}
