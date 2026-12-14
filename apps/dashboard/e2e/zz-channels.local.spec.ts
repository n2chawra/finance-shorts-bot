import { test } from "@playwright/test";
import { SMOKE_PASSWORD } from "../playwright.config";
const CH = (process.env.CHS || "").split(" ").filter(Boolean);
const PAGES = (process.env.PAGES || "/categories").split(" ");
for (const slug of CH) test(`sweep ${slug}`, async ({ page, context }, info) => {
  test.setTimeout(300_000);
  await page.request.post("/api/login", { data: { password: SMOKE_PASSWORD } });
  await context.addCookies([{ name: "channel", value: slug, url: "http://localhost:3200" }]);
  const out: string[] = [];
  let cur = "";
  page.on("console", (m) => { if (m.type() === "error" && !/DevTools|ToggleGroup/.test(m.text())) out.push(`${cur}: ${m.text().slice(0, 200)}`); });
  page.on("pageerror", (e) => out.push(`${cur}: PAGEERR ${e.message.slice(0, 200)}`));
  for (const p of PAGES) {
    cur = p; await page.goto(p); await page.getByRole("heading", { level: 1 }).first().waitFor({ timeout: 30_000 }).catch(() => out.push(`${p}: no h1`));
    await page.waitForTimeout(800);
    const ov = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    if (ov > 1) out.push(`${p}: horizontal overflow ${ov}px`);
    await page.screenshot({ path: `${process.env.SP}/shots/${info.project.name}-${slug.slice(0, 12)}-${p === "/" ? "overview" : p.slice(1)}.png`, fullPage: true });
  }
  console.log(`RESULT ${info.project.name} ${slug}: ${out.length ? out.join(" | ") : "clean"}`);
});
