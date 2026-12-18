/**
 * Draws Facebook posts and Stories (src/social): every slide of each item as <out>/<id>-<n>.jpg, and checks its
 * words in the page: inside the frame, inside a Story's safe area, not under 36 px (24 for the foot), not over each other.
 *
 *   npx tsx scripts/social.ts --items S-20261219-kch-1,S-… --out out/social [--lax]
 *
 * Writes <out>/report.json; exits 1 when a slide has a problem (--lax only reports). One render at a time on a
 * machine: a lock in the temp folder makes a second call wait.
 */
import { mkdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { parseArgs } from "node:util";

import { bundle } from "@remotion/bundler";
import { getCompositions, openBrowser, renderStill } from "@remotion/renderer";

import { findBrowser } from "./browser";

const ROOT = path.resolve(import.meta.dirname, "..");
const { values: o } = parseArgs({ options: { items: { type: "string" }, out: { type: "string" }, lax: { type: "boolean" } } });
if (!o.items || !o.out) throw new Error("--items <id,id> --out <folder>");
const want = o.items.split(",").map((s) => s.trim()).filter(Boolean);
const out = path.resolve(o.out);
mkdirSync(out, { recursive: true });

const LOCK = path.join(tmpdir(), "social-render.lock");
for (;;) {
  try { mkdirSync(LOCK); break; } catch {
    if (Date.now() - (statSync(LOCK, { throwIfNoEntry: false })?.mtimeMs ?? 0) > 15 * 60_000) { rmSync(LOCK, { recursive: true, force: true }); continue; }
    await new Promise((r) => setTimeout(r, 2000));
  }
}
const unlock = () => rmSync(LOCK, { recursive: true, force: true });
process.on("exit", unlock);
process.on("SIGINT", () => process.exit(130));

type Found = { slide: string; problems: string[] };
const report: Found[] = [];
const serveUrl = await bundle({ entryPoint: path.join(ROOT, "src", "social", "index.tsx"), publicDir: path.join(ROOT, "public") });
const browserExecutable = findBrowser();
const chromiumOptions = { gl: process.platform === "linux" ? "swangle" : "angle" } as const;
const browser = await openBrowser("chrome", { browserExecutable, chromiumOptions });
try {
  const comps = await getCompositions(serveUrl, { puppeteerInstance: browser, chromiumOptions, browserExecutable, timeoutInMilliseconds: 240_000 });
  for (const id of want) {
    const mine = comps.filter((c) => c.id.replace(/-\d+$/, "") === id);
    if (!mine.length) { report.push({ slide: id, problems: ["no such item in src/social/items (or it has no default export)"] }); continue; }
    for (const composition of mine) {
      const problems: string[] = [];
      const file = path.join(out, `${composition.id}.jpg`);
      const t = Date.now();
      await renderStill({
        composition, serveUrl, output: file, imageFormat: "jpeg", jpegQuality: 92, frame: 0, inputProps: { probe: true }, puppeteerInstance: browser, chromiumOptions, browserExecutable,
        timeoutInMilliseconds: 240_000,
        onBrowserLog: (l) => {
          if (l.text.startsWith("SOCIAL ")) problems.push(...(JSON.parse(l.text.slice(7)) as string[]));
          else if (l.type === "error") console.log("browser:", l.text.slice(0, 300));
        },
      });
      report.push({ slide: composition.id, problems: [...new Set(problems)] });
      console.log(`${composition.id}: ${Math.round(statSync(file).size / 1024)} KB, ${((Date.now() - t) / 1000).toFixed(1)} s${problems.length ? ` ✗ ${[...new Set(problems)].join("; ")}` : " ✓"}`);
    }
  }
} finally {
  await browser.close({ silent: true });
  rmSync(serveUrl, { recursive: true, force: true });
  unlock();
}
writeFileSync(path.join(out, "report.json"), `${JSON.stringify(report, null, 2)}\n`);
if (!o.lax && report.some((r) => r.problems.length)) process.exit(1);
process.exit(0);
