/**
 * Draws Facebook posts and Stories (src/social): every slide of each item as <out>/<id>-<n>.jpg, and checks its
 * words in the page: inside the frame, inside a Story's safe area, not under 36 px (24 for the foot), not over each other.
 *
 *   npx tsx scripts/social.ts --items S-20261219-kch-1,S-… --out out/social [--lax]
 *
 * Writes <out>/report.json; exits 1 when a slide has a problem (--lax only reports). Only the items asked for are
 * built (a small entry file next to index.tsx, deleted afterwards), so a call stays fast however many items the folder
 * holds and another item's half-written file can't break it. Calls take turns by lock folders in the temp folder: one
 * at a time on a PC, 3 at a time on Linux (the cloud runs); SOCIAL_RENDER_SLOTS overrides.
 */
import { existsSync, mkdirSync, rmSync, statSync, writeFileSync } from "node:fs";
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

const SLOTS = Math.max(1, Number(process.env.SOCIAL_RENDER_SLOTS) || (process.platform === "linux" ? 3 : 1));
const lockOf = (i: number) => path.join(tmpdir(), i ? `social-render-${i}.lock` : "social-render.lock");
let LOCK = "";
while (!LOCK) {
  for (let i = 0; i < SLOTS && !LOCK; i++) {
    try { mkdirSync(lockOf(i)); LOCK = lockOf(i); } catch {
      if (Date.now() - (statSync(lockOf(i), { throwIfNoEntry: false })?.mtimeMs ?? 0) > 15 * 60_000) rmSync(lockOf(i), { recursive: true, force: true });
    }
  }
  if (!LOCK) await new Promise((r) => setTimeout(r, 1000));
}
const SOCIAL = path.join(ROOT, "src", "social");
const entry = path.join(SOCIAL, `_entry-${process.pid}.tsx`);
const unlock = () => { rmSync(entry, { force: true }); rmSync(LOCK, { recursive: true, force: true }); };
process.on("exit", unlock);
process.on("SIGINT", () => process.exit(130));
process.on("SIGTERM", () => process.exit(143));

type Found = { slide: string; problems: string[] };
const report: Found[] = [];
const have = [...new Set(want)].filter((id) => /^S-[\w-]+$/.test(id) && existsSync(path.join(SOCIAL, "items", `${id}.tsx`)));
writeFileSync(entry, [
  `// one stills call's items; ./root calls registerRoot (the bundler looks for that word here)`,
  `import { register } from "./root";`,
  ...have.map((id, i) => `import * as m${i} from "./items/${id}";`),
  `register([${have.map((id, i) => `[${JSON.stringify(id)}, m${i}]`).join(", ")}]);`, "",
].join("\n"));
const serveUrl = await bundle({ entryPoint: entry, publicDir: path.join(ROOT, "public") });
rmSync(entry, { force: true });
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
