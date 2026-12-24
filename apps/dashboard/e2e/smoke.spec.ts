import { type Page, expect, test } from "@playwright/test";

import { SMOKE_PASSWORD } from "../playwright.config";

/** Every page loads on sample data without console errors, plus the flows the owner uses daily. */
const PAGES: [string, RegExp][] = [
  ["/", /Overview/], ["/queue", /Queue/], ["/calendar", /Calendar/], ["/videos", /Videos/], ["/videos/v030", /.+/],
  ["/analytics", /Analytics/], ["/study", /Study/], ["/growth", /Growth loop/], ["/agents", /Agents/], ["/notifications", /Notifications/],
  ["/feedback", /Feedback/], ["/settings", /Settings/], ["/channels", /Channels/], ["/scorecard", /Scorecard/],
  ["/portfolio", /All channels/], ["/long", /Long videos/], ["/categories", /Categories/],
  ["/facebook", /Facebook/], ["/all-facebook", /All Facebook pages/],
];

const IGNORED = [/Download the React DevTools/, /ToggleGroup is changing from uncontrolled/];

// A test that serves its own API answers (page.route + route.fetch) can end while the page is still
// refetching; that late fetch then throws "Test ended" and fails the *next* test (2026-11-10).
test.afterEach(async ({ page }) => {
  await page.unrouteAll({ behavior: "ignoreErrors" });
});

async function signIn(page: Page) {
  const res = await page.request.post("/api/login", { data: { password: SMOKE_PASSWORD } });
  expect(res.ok()).toBeTruthy();
}

function watchConsole(page: Page): string[] {
  const errors: string[] = [];
  page.on("console", (m) => { if (m.type() === "error" && !IGNORED.some((r) => r.test(m.text()))) errors.push(m.text()); });
  page.on("pageerror", (e) => errors.push(e.message));
  return errors;
}

test("sign-in page renders and guards the app", async ({ page }) => {
  await page.goto("/queue");
  await expect(page).toHaveURL(/\/login/);
  await expect(page.getByRole("heading", { name: /Sign in/ })).toBeVisible();
});

for (const [path, heading] of PAGES) {
  test(`page ${path} loads cleanly`, async ({ page }, info) => {
    const errors = watchConsole(page);
    await signIn(page);
    // sample data has no rendered files behind /api/media (the Channels page's samples); serve a sample picture
    await page.route("**/api/media/**", (route) => route.fulfill({ path: "public/sample/myth_vs_fact/preview.png" }));
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 }).first()).toHaveText(heading, { timeout: 30_000 });
    await page.waitForTimeout(1200);   // let entrance animations finish before the screenshot
    await page.screenshot({ path: info.outputPath(`${path === "/" ? "overview" : path.slice(1).replace(/\//g, "-")}.png`), fullPage: true });
    expect(errors, `console errors on ${path}`).toEqual([]);
  });
}

test("command palette jumps to a page", async ({ page, isMobile }) => {
  test.skip(isMobile, "keyboard shortcut is a desktop feature");
  await signIn(page);
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/Overview/, { timeout: 30_000 });
  await page.keyboard.press("Control+k");
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.type("Queue");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/queue$/);
});

test("mark-as-uploaded dialog opens and validates the link", async ({ page }) => {
  await signIn(page);
  await page.goto("/videos/v031");
  await page.getByRole("button", { name: /Mark as uploaded/ }).click();
  const link = page.getByPlaceholder(/youtube\.com\/shorts/);
  await link.fill("not a link");
  await expect(page.getByText(/doesn't look like a YouTube video link/)).toBeVisible();
  await link.fill("https://youtube.com/shorts/AbCdEfGhIjK");
  await expect(page.getByText(/Video id AbCdEfGhIjK/)).toBeVisible();
});

test("edit details saves tags without # and without repeats", async ({ page }) => {
  await signIn(page);
  let sent: { tags?: string[] } | null = null;
  await page.route("**/api/videos/v030", async (route) => {
    if (route.request().method() !== "PATCH") return route.continue();
    const body = route.request().postDataJSON();
    await route.fulfill({ response: await route.fetch({ method: "GET" }) });
    // record only after answering: a test that ends on the recorded value closes the page, and a
    // fulfill still in flight then throws "Fetch response has been disposed" (flaked under load, 2026-11-08)
    sent = body;
  });
  await page.goto("/videos/v030");
  await page.getByRole("button", { name: "Edit details" }).click();
  // typed as hashtags, these were saved as "#money", so "Copy hashtags" gave "##money"
  await page.getByLabel("Tags", { exact: true }).fill("#money, Money, # rich vs poor,, ");
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect.poll(() => sent?.tags).toEqual(["money", "rich vs poor"]);
});

test("settings show an unsaved-changes bar that can be discarded", async ({ page }) => {
  await signIn(page);
  await page.goto("/settings");
  await page.getByRole("switch", { name: "Pause generation" }).click();
  await expect(page.getByText("Unsaved changes")).toBeVisible();
  await page.getByRole("button", { name: "Discard" }).click();
  await expect(page.getByText("Unsaved changes")).toBeHidden();
});

test("clicking a settings row's text with several controls changes nothing", async ({ page }) => {
  await signIn(page);
  await page.goto("/settings");
  // the row was a <label>, so a click on "Trend slots" pressed its first control: "Add a trend slot"
  const before = await page.getByLabel(/^Trend slot \d/).count();
  await page.getByText("Trend slots", { exact: true }).click();
  await page.getByText("Length range", { exact: true }).first().click();
  await expect(page.getByLabel(/^Trend slot \d/)).toHaveCount(before);
  await expect(page.getByText("Unsaved changes")).toBeHidden();
});

test("notifications explain how to fix each problem", async ({ page }) => {
  await signIn(page);
  await page.goto("/notifications");
  await expect(page.getByText("How to fix").first()).toBeVisible();
  await expect(page.getByRole("button", { name: "Mark resolved" }).first()).toBeVisible();
});

test("notification fixes written on one line show as numbered steps", async ({ page }) => {
  await signIn(page);
  // agents write fixes as "1. … 2. …" on one line (policy.md); they once read as one run-on paragraph
  await page.route("**/api/notifications", async (route) => {
    if (route.request().method() !== "GET") return route.continue();
    const res = await route.fetch();
    const body = await res.json();
    const n = body.open.find((x: { proposal?: unknown }) => !x.proposal);
    n.fix = "Pick one: 1. Open the Actions tab at tempo 1.25. 2. Run the workflow again. 3. Nothing else.";
    await route.fulfill({ response: res, json: body });
  });
  await page.goto("/notifications");
  await expect(page.getByRole("heading", { level: 1 }).first()).toHaveText(/Notifications/, { timeout: 30_000 });
  const steps = page.locator("ol").filter({ hasText: "Run the workflow again." }).locator("li");
  await expect(steps).toHaveCount(3);
  await expect(steps.first()).toHaveText(/^1\s*Open the Actions tab at tempo 1\.25\.$/);
  await expect(page.getByText("Pick one:", { exact: true })).toBeVisible();
});

test("notifications fold info items under the ones that need you", async ({ page }) => {
  await signIn(page);
  await page.goto("/notifications");
  await expect(page.getByRole("heading", { level: 1 }).first()).toHaveText(/Notifications/, { timeout: 30_000 });
  const fold = page.getByTestId("fyi-fold");
  await expect(fold.locator("summary")).toHaveText(/for your information \(\d+\)/);
  // folded: the critical card shows, the info ones wait behind the fold; a proposal stays out of it
  await expect(fold).not.toHaveAttribute("open", "");
  await expect(page.getByRole("button", { name: "Approve" })).toBeVisible();
  await fold.locator("summary").click();
  await expect(fold.getByRole("button", { name: "Mark resolved" }).first()).toBeVisible();
});

test("unread notifications are announced to screen readers", async ({ page }) => {
  await signIn(page);
  // other tests open this page and mark the shared sample items seen, so serve one unread item here,
  // and answer the "seen" PATCH without changing anything
  await page.route("**/api/notifications", async (route) => {
    const res = await route.fetch({ method: "GET" });
    const body = await res.json();
    body.open[0].seenAt = null;
    await route.fulfill({ response: res, json: body });
  });
  await page.goto("/notifications");
  await expect(page.getByRole("heading", { level: 1 }).first()).toHaveText(/Notifications/, { timeout: 30_000 });
  // the dot was a bare span with aria-label, which screen readers skip
  await expect(page.getByRole("img", { name: "Unread" }).first()).toBeAttached();
});

test("switching channel on the Notifications page marks that channel's items read too", async ({ page }) => {
  await signIn(page);
  // the page marked items seen once per visit; switching channel refetches without remounting, so the
  // new channel's items stayed unread. Serve one unread item per channel (its id names the channel).
  const seen: string[][] = [];
  await page.route("**/api/notifications", async (route) => {
    if (route.request().method() === "PATCH") {
      const body = route.request().postDataJSON();
      if (body.action === "seen") seen.push(body.ids);
      return route.fulfill({ json: { ok: true } });
    }
    const res = await route.fetch();
    const body = await res.json();
    const ch = /(?:^|;\s*)channel=([^;]+)/.exec(route.request().headers()["cookie"] ?? "")?.[1] ?? "default";
    body.open[0].seenAt = null;
    body.open[0].id = `${body.open[0].id}-${ch}`;
    await route.fulfill({ response: res, json: body });
  });
  await page.goto("/notifications");
  await expect(page.getByRole("heading", { level: 1 }).first()).toHaveText(/Notifications/, { timeout: 30_000 });
  await expect.poll(() => seen.length).toBe(1);
  const trigger = page.getByRole("button", { name: /Switch channel/ }).filter({ visible: true }).first();
  await trigger.click();
  await // the current channel comes first in the sample list; pick the last one
  await page.getByRole("menuitem").filter({ hasNotText: "Manage channels" }).last().click();
  await expect.poll(() => seen.length, { timeout: 15_000 }).toBe(2);
  expect(seen[1][0]).not.toBe(seen[0][0]);
});

test("queue rows never clip their text sideways", async ({ page }) => {
  await signIn(page);
  await page.goto("/queue");
  await expect(page.getByRole("heading", { level: 1 }).first()).toHaveText(/Queue/, { timeout: 30_000 });
  const clipped = await page.locator("ol li").evaluateAll((rows) =>
    rows.filter((r) => [...r.querySelectorAll("div")].some((d) => d.scrollWidth > d.clientWidth + 1 && getComputedStyle(d).overflow !== "visible" && d.clientWidth > 0 && d.children.length > 1)).length);
  expect(clipped).toBe(0);
});

test("thumbnails on the daily pages all load", async ({ page }) => {
  await signIn(page);
  for (const path of ["/", "/queue", "/videos", "/calendar"]) {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 }).first()).toBeVisible({ timeout: 30_000 });
    await page.waitForLoadState("networkidle");
    const broken = await page.locator("img").evaluateAll((imgs) =>
      (imgs as HTMLImageElement[]).filter((i) => i.complete && i.naturalWidth === 0).map((i) => i.getAttribute("src")));
    expect(broken, `broken images on ${path}`).toEqual([]);
  }
});

test("video page names the narrator's accent and gender", async ({ page }) => {
  await signIn(page);
  for (const [id, label] of [["v031", "On · Bella (American, female)"], ["v033", "On · Alpha (Indian English, female)"]]) {
    await page.goto(`/videos/${id}`);
    await expect(page.locator("dt", { hasText: "Voiceover" }).locator("+ dd")).toHaveText(label!, { timeout: 30_000 });
  }
});

test("calendar plans long videos on their own days and time", async ({ page }) => {
  await signIn(page);
  await page.goto("/calendar");
  await expect(page.getByRole("heading", { level: 1 }).first()).toHaveText(/Calendar/, { timeout: 30_000 });
  await page.waitForLoadState("networkidle");
  // the sample queue holds two long videos; they post at 20:07 IST (Wed/Fri), never in a Short's slot
  const cells = page.locator("button[aria-pressed]");
  let text = (await cells.allTextContents()).join(" ");
  if (!text.includes("20:07")) {
    await page.getByRole("button", { name: "Next month" }).click();
    text += (await cells.allTextContents()).join(" ");
  }
  expect(text).toContain("20:07");
});

test("calendar puts 'Next up' above the month on a phone, beside it on a desktop", async ({ page, isMobile }) => {
  await signIn(page);
  await page.goto("/calendar");
  await expect(page.getByRole("heading", { level: 1 }).first()).toHaveText(/Calendar/, { timeout: 30_000 });
  const next = await page.getByRole("heading", { name: "Next up" }).boundingBox();
  const month = await page.getByText("Week", { exact: true }).boundingBox();
  expect(next && month).toBeTruthy();
  if (isMobile) expect(next!.y).toBeLessThan(month!.y);   // a phone's grid shows only dots: the list answers "what goes out next" first
  else expect(next!.x).toBeGreaterThan(month!.x + month!.width);  // desktop keeps the side column, right of the grid's Week column
});

test("video page calls a due slot due, not minutes ago", async ({ page }) => {
  // tomorrow 07:20 IST: the 07:07 Shorts slot (the first since 2026-11-04) is due, and the queue's first Short is the one to post
  const tomorrow = new Date(Date.now() + 330 * 60_000 + 86_400_000).toISOString().slice(0, 10);
  await page.clock.setFixedTime(new Date(`${tomorrow}T07:20:00+05:30`));
  await signIn(page);
  await page.goto("/queue");
  await expect(page.getByRole("heading", { level: 1 }).first()).toHaveText(/Queue/, { timeout: 30_000 });
  const first = page.locator("ol li").first();
  await expect(first.locator("text=Uploading now >> visible=true").first()).toBeVisible();
  await first.locator("a[href^='/videos/'] >> visible=true").first().click();
  const publish = page.locator("dt", { hasText: "Publish at" }).locator("+ dd");
  await expect(publish).toContainText("Due now", { timeout: 30_000 });
  await expect(publish).not.toContainText("ago");
});

test("overview stat cards leave no half-empty row", async ({ page }) => {
  await signIn(page);
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 }).first()).toHaveText(/Overview/, { timeout: 30_000 });
  // on phones five cards wrap 2-2-1; the last one once sat alone beside an empty half row
  const grid = page.getByTestId("overview-stats");
  const edges = await grid.evaluate((g) => ({ right: g.getBoundingClientRect().right, last: g.lastElementChild!.getBoundingClientRect().right }));
  expect(Math.abs(edges.right - edges.last)).toBeLessThanOrEqual(2);
});

test("section tabs keep their labels on one line", async ({ page }) => {
  await signIn(page);
  // on phones the Agents tabs wrapped to two lines inside a fixed-height bar and clipped "(1)" and "log"
  for (const [path, heading] of [["/agents", /Agents/], ["/videos/v030", /.+/]] as const) {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 }).first()).toHaveText(heading, { timeout: 30_000 });
    const tabs = page.getByRole("tab");
    await expect(tabs.first()).toBeVisible();
    const clipped = await tabs.evaluateAll((els) => els.filter((e) => e.scrollHeight > e.clientHeight + 1).map((e) => e.textContent));
    expect(clipped, `clipped tabs on ${path}`).toEqual([]);
  }
});

test("data audit badge counts in the right number", async ({ page }) => {
  await signIn(page);
  await page.goto("/agents");
  await expect(page.getByRole("heading", { level: 1 }).first()).toHaveText(/Agents/, { timeout: 30_000 });
  // sample data has 0 errors and 1 warning; the badge once read "0 errors · 1 warnings"
  await expect(page.getByText("0 errors · 1 warning", { exact: true })).toBeVisible();
});

test("resolve all leaves setting proposals for a decision", async ({ page }) => {
  await signIn(page);
  let sent: { ids: string[]; action: string } | null = null;
  // answer the PATCH here so the shared sample data stays as it is for the other tests
  await page.route("**/api/notifications", async (route) => {
    if (route.request().method() !== "PATCH") return route.continue();
    const body = route.request().postDataJSON() as { ids: string[]; action: string };
    const res = await route.fetch({ method: "GET" });
    await route.fulfill({ response: res });
    if (body.action === "resolve") sent = body;   // after answering: see "edit details saves tags" above
  });
  await page.goto("/notifications");
  await expect(page.getByRole("heading", { level: 1 }).first()).toHaveText(/Notifications/, { timeout: 30_000 });
  await expect(page.getByRole("button", { name: "Approve" })).toBeVisible();
  await page.getByRole("button", { name: "Resolve all" }).click();
  await expect.poll(() => sent?.ids.length ?? 0).toBeGreaterThan(0);
  expect(sent!.ids, "the open proposal must not be resolved").not.toContain("n0");
});

test("undo on the resolve-all toast reopens exactly what it resolved", async ({ page }) => {
  await signIn(page);
  const sent: { ids: string[]; action: string }[] = [];
  await page.route("**/api/notifications", async (route) => {
    if (route.request().method() !== "PATCH") return route.continue();
    const body = route.request().postDataJSON() as { ids: string[]; action: string };
    await route.fulfill({ response: await route.fetch({ method: "GET" }) });
    if (body.action !== "seen") sent.push(body);   // after answering: see "edit details saves tags" above
  });
  await page.goto("/notifications");
  await expect(page.getByRole("heading", { level: 1 }).first()).toHaveText(/Notifications/, { timeout: 30_000 });
  await page.getByRole("button", { name: "Resolve all" }).click();
  // a mis-tap on the phone used to mean reopening each item from "recently resolved"
  await page.getByRole("button", { name: "Undo" }).click();
  await expect.poll(() => sent.map((b) => b.action)).toEqual(["resolve", "reopen"]);
  expect(sent[1].ids).toEqual(sent[0].ids);
});

test("stat cards in a row share one height", async ({ page }) => {
  await signIn(page);
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 }).first()).toHaveText(/Overview/, { timeout: 30_000 });
  await page.waitForTimeout(1200);   // entrance animations move (and scale) the cards: don't measure mid-flight
  // a card with a wrapped label or a longer line once stood taller than its neighbours, leaving a ragged row.
  // Measured until it settles: the fixed 1.2 s wait alone for the entrance animations flaked under load (2026-11-03);
  // a card that really is taller stays taller and still fails after 10 s.
  const ragged = () => page.getByTestId("overview-stats").evaluate((g) => {
    const rows = new Map<number, number[]>();
    for (const cell of Array.from(g.children)) {
      const card = cell.firstElementChild!.getBoundingClientRect();
      const top = Math.round(cell.getBoundingClientRect().top);
      rows.set(top, [...(rows.get(top) ?? []), Math.round(card.height)]);
    }
    return [...rows.values()].filter((hs) => Math.max(...hs) - Math.min(...hs) > 1);
  });
  await expect.poll(ragged, { timeout: 10_000, intervals: [300, 500, 1000] }).toEqual([]);
});

test("videos topic filter offers every category it is given", async ({ page }) => {
  await signIn(page);
  // the topic list was fixed in code and missed newer categories: a link to one showed an empty filter
  await page.goto("/videos?category=net_worth");
  await expect(page.getByRole("heading", { level: 1 }).first()).toHaveText(/Videos/, { timeout: 30_000 });
  await expect(page.getByRole("combobox", { name: "Topic" })).toHaveText(/Net worth/);
  await page.goto("/videos");
  await page.getByRole("combobox", { name: "Topic" }).click();
  await expect(page.getByRole("option", { name: "Credit card" })).toBeVisible();
});

test("videos topic filter shows how many videos each topic has", async ({ page }) => {
  await signIn(page);
  await page.goto("/videos");
  await expect(page.getByRole("heading", { level: 1 }).first()).toHaveText(/Videos/, { timeout: 30_000 });
  await page.getByRole("combobox", { name: "Topic" }).click();
  await expect(page.getByRole("option", { name: /^Credit card \(\d+\)$/ })).toBeVisible();
});

test("videos search box clears when the link drops the search", async ({ page, isMobile }) => {
  test.skip(isMobile, "the sidebar link is a desktop feature");
  await signIn(page);
  await page.goto("/videos");
  await expect(page.getByRole("heading", { level: 1 }).first()).toHaveText(/Videos/, { timeout: 30_000 });
  const box = page.getByRole("searchbox", { name: "Search videos" });
  await box.fill("sip");
  await box.press("Enter");
  await expect(page).toHaveURL(/q=sip/);
  // the sidebar's Videos link drops ?q= but the box once kept "sip" while the list showed everything
  await page.getByRole("navigation", { name: "Main" }).locator(`a[href="/videos"]`).click();
  await expect(page).not.toHaveURL(/q=/);
  await expect(box).toHaveValue("");
});

test("queue trend badge names its post-by day, or none", async ({ page }) => {
  await signIn(page);
  // a trend topic without an expiry has until "" and the badge once read "Trending · post by "; a dated one read "10-28"
  await page.route("**/api/queue", async (route) => {
    if (route.request().method() !== "GET") return route.continue();
    const res = await route.fetch();
    const videos = (await res.json()) as { style: { source?: Record<string, unknown> } }[];
    videos[0].style.source = { feedId: "t1", kind: "trend", feedPriority: "trending", urgent: { level: "trending", until: "2026-10-28" } };
    videos[1].style.source = { feedId: "t2", kind: "news", feedPriority: "breaking", urgent: { level: "breaking", until: "" } };
    await route.fulfill({ response: res, json: videos });
  });
  await page.goto("/queue");
  await expect(page.getByRole("heading", { level: 1 }).first()).toHaveText(/Queue/, { timeout: 30_000 });
  await expect(page.getByText("Trending · post by 28 Oct", { exact: true })).toBeVisible();
  await expect(page.getByText("Breaking", { exact: true })).toBeVisible();
  await expect(page.getByText(/post by\s*$/)).toHaveCount(0);
});

test("queue says when the scheduled video goes out, on phones too", async ({ page }) => {
  await signIn(page);
  await page.goto("/queue");
  await expect(page.getByRole("heading", { level: 1 }).first()).toHaveText(/Queue/, { timeout: 30_000 });
  // the publish time sat in a column hidden below 640 px, so on a phone the card gave no time at all
  const card = page.getByText("Already scheduled on YouTube").locator("xpath=ancestor::div[contains(@class,'items-center')][1]");
  await expect(card.getByText(/IST/).filter({ visible: true })).toHaveCount(1);
});

test("queue section details wrap as a block, not a narrow column", async ({ page }) => {
  await signIn(page);
  await page.goto("/queue");
  await expect(page.getByRole("heading", { level: 1 }).first()).toHaveText(/Queue/, { timeout: 30_000 });
  // on phones "· 10 ready · posts daily at …" squeezed beside "Shorts" into a column four lines tall
  const metas = await page.getByRole("heading", { level: 2 }).locator("span", { hasText: "ready · posts" }).all();
  expect(metas.length).toBe(2);
  for (const meta of metas) {
    const { left, lines, h2Left } = await meta.evaluate((m) => {
      const r = m.getBoundingClientRect();
      return { left: r.left, lines: r.height / parseFloat(getComputedStyle(m).lineHeight), h2Left: m.parentElement!.getBoundingClientRect().left };
    });
    if (lines > 1.5) expect(left - h2Left, "a wrapped line starts at the heading's edge").toBeLessThanOrEqual(1);
  }
});

test("calendar totals the month's, each week's and each day's views", async ({ page }) => {
  await signIn(page);
  await page.goto("/calendar");
  await expect(page.getByRole("heading", { level: 1 }).first()).toHaveText(/Calendar/, { timeout: 30_000 });
  // owner, 2026-11-12: month total at the top, a total per week, and a day's total on hover
  await expect(page.getByTestId("month-views")).toContainText(/Views · \w+ \d{4}/);
  expect(await page.getByTestId("week-views").count()).toBeGreaterThanOrEqual(4);
  const day = page.locator("button[aria-pressed]").first();
  await day.hover();
  await expect(page.getByRole("tooltip")).toContainText(/[\d,]+ views, [\d,]+ likes and [+-]?[\d.,]+[KMB]? subscribers from \d+ videos? published this day|No video published this day/);
  // owner, 2026-11-25: the month's subscribers next to its views, and each week's subscribers under its likes
  await expect(page.getByTestId("month-views")).toContainText(/Subscribers · \w+ \d{4}/);
  expect(await page.getByTestId("week-subs").count()).toBe(await page.getByTestId("week-likes").count());
});

test("removed pages send old links somewhere useful", async ({ page }) => {
  await signIn(page);
  for (const [from, to] of [["/impact", /\/analytics$/], ["/runs", /\/videos\?status=failed$/], ["/templates", /\/settings$/]] as const) {
    await page.goto(from);
    await expect(page).toHaveURL(to);
  }
});

test("calendar heading names the long-video days too", async ({ page }) => {
  await signIn(page);
  await page.goto("/calendar");
  await expect(page.getByRole("heading", { level: 1 }).first()).toHaveText(/Calendar/, { timeout: 30_000 });
  // the line under the heading spoke only of the daily Shorts, though the grid shows long videos at 20:07
  await expect(page.getByText(/long videos Wed\/Fri at 20:07 IST/)).toBeVisible();
});

test("calendar draws long-video thumbnails landscape", async ({ page }) => {
  await signIn(page);
  await page.goto("/calendar");
  await expect(page.getByRole("heading", { level: 1 }).first()).toHaveText(/Calendar/, { timeout: 30_000 });
  await page.waitForLoadState("networkidle");
  // long videos are 1920×1080, but every thumbnail was drawn 9:16, squashing them into a portrait sliver
  let day = page.locator("button[aria-pressed]", { hasText: "20:07" }).first();
  if (!(await day.count())) {
    await page.getByRole("button", { name: "Next month" }).click();
    day = page.locator("button[aria-pressed]", { hasText: "20:07" }).first();
  }
  await day.click();
  const thumbs = page.locator("main li img");
  const ratios = await thumbs.evaluateAll((imgs) => imgs.map((i) => i.getBoundingClientRect()).map((r) => r.width / r.height));
  expect(ratios.some((r) => r > 1.5), `a landscape thumbnail among ${ratios.map((r) => r.toFixed(2))}`).toBe(true);
});

test("calendar shows the first slot nothing is ready for", async ({ page }) => {
  await signIn(page);
  await page.goto("/calendar");
  await expect(page.getByRole("heading", { level: 1 }).first()).toHaveText(/Calendar/, { timeout: 30_000 });
  await page.waitForLoadState("networkidle");
  // a running-dry backlog showed only on the Queue page: the calendar just stopped drawing uploads
  let day = page.getByRole("button", { name: /nothing ready for the \d\d:\d\d Short slot/ }).first();
  if (!(await day.count())) {
    await page.getByRole("button", { name: "Next month" }).click();
    day = page.getByRole("button", { name: /nothing ready for the \d\d:\d\d Short slot/ }).first();
  }
  await day.click();
  await expect(page.getByText(/Nothing is ready for the \d\d:\d\d IST Short slot/)).toBeVisible();
  await expect(page.getByRole("link", { name: "Open the queue" })).toHaveAttribute("href", "/queue");
});

test("calendar marks long videos apart from Shorts", async ({ page }) => {
  await signIn(page);
  await page.goto("/calendar");
  await expect(page.getByRole("heading", { level: 1 }).first()).toHaveText(/Calendar/, { timeout: 30_000 });
  await page.waitForLoadState("networkidle");
  // a long upload looked like any Short: same dot, same row, nothing that said "Long"
  let day = page.getByRole("button", { name: /long video/ }).first();
  if (!(await day.count())) {
    await page.getByRole("button", { name: "Next month" }).click();
    day = page.getByRole("button", { name: /long video/ }).first();
  }
  await expect(day).toBeVisible();
  await day.click();
  await expect(page.locator("main li").getByText("Long", { exact: true })).toBeVisible();
  await expect(page.getByText("Long video", { exact: true })).toBeVisible();   // legend
});

test("overview counts only Shorts toward the daily target", async ({ page }) => {
  await signIn(page);
  const runs: { kind: string; videoId: string | null; status: string; startedAt: string }[] = await (await page.request.get("/api/runs")).json();
  const vids = await (await page.request.get("/api/videos")).json();
  const long = new Set((Array.isArray(vids) ? vids : vids.items).filter((v: { format?: string }) => v.format === "long").map((v: { id: string }) => v.id));
  const ist = (d: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(d);
  const days = new Set(Array.from({ length: 14 }, (_, i) => ist(new Date(Date.now() - i * 86_400_000))));
  const shipped = runs.filter((r) => r.kind === "video" && r.status === "ok" && days.has(ist(new Date(r.startedAt))));
  const shorts = shipped.filter((r) => !long.has(r.videoId));
  expect(shorts.length, "sample data has a long video in the last 14 days").toBeLessThan(shipped.length);
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 }).first()).toHaveText(/Overview/, { timeout: 30_000 });
  // long videos (their own weekly target) were counted as Shorts, so a day with 2 Shorts + 1 long read "target met"
  await expect(page.getByTestId("output-total")).toHaveText(`${shorts.length} Shorts`);
});

test("overview shows all of last night's agents after the first ones write the next date", async ({ page }) => {
  await signIn(page);
  const { activity }: { activity: { agent: string; day: string; summary: string }[] } = await (await page.request.get("/api/agents")).json();
  const newest = activity.map((a) => a.day).sort().at(-1);
  const improver = activity.filter((a) => a.agent === "improver").sort((a, b) => b.day.localeCompare(a.day))[0];
  expect(improver.day, "sample data: the improver hasn't reported on the newest date yet").not.toBe(newest);
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 }).first()).toHaveText(/Overview/, { timeout: 30_000 });
  // the card used to show only the newest date, so the improver and dashboard read "no report"
  await expect(page.getByTestId("last-night-improver")).toContainText(improver.summary.slice(0, 30));
  await expect(page.getByTestId("last-night-dashboard")).not.toContainText("no report");
  await expect(page.getByTestId("last-night-auditor")).not.toContainText("no report");
});

test("overview and analytics say how old the YouTube numbers are", async ({ page }) => {
  await signIn(page);
  const { statsThrough } = await (await page.request.get("/api/analytics")).json();
  expect(statsThrough, "sample data has YouTube Analytics days").toMatch(/^\d{4}-\d{2}-\d{2}$/);
  const label = new Intl.DateTimeFormat("en-IN", { timeZone: "UTC", day: "numeric", month: "short" }).format(new Date(`${statsThrough}T00:00:00Z`));
  // the cards kept showing numbers from a stats job that had silently stopped, with nothing saying how old they were
  for (const path of ["/", "/analytics"]) {
    await page.goto(path);
    const age = page.getByTestId("stats-age");
    await expect(age).toContainText(new RegExp(`(YouTube Analytics|Studio numbers) through ${label}`), { timeout: 30_000 });
    await expect(age).toHaveAttribute("data-tone", /^(fine|warning|critical)$/);
  }
});

test("card header actions never sit on the card's title", async ({ page }) => {
  await signIn(page);
  await page.goto("/analytics");
  // on phones the Over time card's five-way metric switch covered "Over time" and squeezed its description to one word a line
  const card = page.locator("section", { has: page.getByRole("heading", { name: "Over time" }) }).first();
  await expect(card).toBeVisible({ timeout: 30_000 });
  await page.waitForTimeout(1200);   // entrance animations
  const title = await card.getByRole("heading", { name: "Over time" }).boundingBox();
  const desc = await card.getByText("Hover a day to see which videos went out that day").boundingBox();
  const sw = await card.getByRole("radiogroup", { name: "Metric" }).boundingBox();
  const overlap = (a: NonNullable<typeof sw>, b: NonNullable<typeof sw>) =>
    a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;
  expect(title && desc && sw, "header parts found").toBeTruthy();
  expect(overlap(title!, sw!), "metric switch over the title").toBe(false);
  expect(overlap(desc!, sw!), "metric switch over the description").toBe(false);
  expect(desc!.width, "description column width").toBeGreaterThanOrEqual(200);
  expect(sw!.height, "switch labels stay on one line").toBeLessThanOrEqual(34);
});

test("tab rows that scroll on phones fade at the edge with more tabs", async ({ page, isMobile }) => {
  test.skip(!isMobile, "the tab row fits on desktop");
  await signIn(page);
  await page.goto("/agents");
  const list = page.getByRole("tablist", { name: "Agent sections" });
  await expect(list).toBeVisible({ timeout: 30_000 });
  // the row scrolled with no scrollbar and nothing said a "Merge log" tab sat off-screen
  const fade = () => list.evaluate((el) => ({
    overflows: el.scrollWidth > el.clientWidth + 1,
    left: parseFloat(getComputedStyle(el).getPropertyValue("--fade-l")),
    right: parseFloat(getComputedStyle(el).getPropertyValue("--fade-r")),
  }));
  const start = await fade();
  test.skip(!start.overflows, "every tab fits at this width");
  expect(start.right, "a fade on the right while tabs hide there").toBeGreaterThan(0);
  expect(start.left, "no fade on the left at the start").toBe(0);
  await list.evaluate((el) => el.scrollTo({ left: el.scrollWidth }));
  await expect.poll(async () => (await fade()).right).toBe(0);
});

test("feedback form names the kind it will save", async ({ page }) => {
  await signIn(page);
  // the Kind field looked empty for the default kind (General here, Improve on a video page)
  await page.goto("/feedback");
  await expect(page.getByRole("heading", { level: 1 }).first()).toHaveText(/Feedback/, { timeout: 30_000 });
  const kind = page.getByRole("combobox", { name: "Kind" });
  await expect(kind).toHaveText("General");
  await kind.click();
  await page.getByRole("option", { name: "Wrong" }).click();
  await expect(kind).toHaveText("Wrong");
  await kind.click();
  await page.getByRole("option", { name: "General" }).click();
  await expect(kind).toHaveText("General");
});

test("feedback: picks and stales never pile up as open notes, an old open note still shows", async ({ page }) => {
  await signIn(page);
  // nobody answers a pick or a stale (the owner's taste, not a task), so they stayed "Open" for good
  const DAY = 86_400_000;
  const at = (days: number) => new Date(Date.now() - days * DAY).toISOString();
  const note = (id: string, kind: string, text: string, days: number) =>
    ({ id, videoId: null, videoTitle: null, kind, area: null, text, status: "open", response: null, addressedAt: null, createdAt: at(days) });
  await page.route("**/api/feedback", (route) => route.request().method() !== "GET" ? route.fallback() : route.fulfill({ json: [
    note("t1", "general", "An old note nobody answered yet", 9),
    note("t2", "choice", "Old pick: strong map", 5),
    note("t3", "stale", "Old stale: off topic", 6),
    note("t4", "choice", "Fresh pick: great hook", 0.5),
  ] }));
  await page.goto("/feedback");
  await expect(page.getByRole("heading", { level: 1 }).first()).toHaveText(/Feedback/, { timeout: 30_000 });
  const open = page.getByRole("tab", { name: /Open/ });
  await expect(open).toContainText("1");
  await expect(page.getByText("An old note nobody answered yet")).toBeVisible();
  await expect(page.getByText("Fresh pick: great hook")).toHaveCount(0);
  await page.getByRole("tab", { name: /All/ }).click();
  await expect(page.getByText("Fresh pick: great hook")).toBeVisible();
  await expect(page.getByText("Old pick: strong map")).toHaveCount(0);
  await expect(page.getByText("Old stale: off topic")).toHaveCount(0);
});

test("analytics switches tab when the link's hash changes on the page", async ({ page }) => {
  await signIn(page);
  await page.goto("/analytics#content");
  await expect(page.getByRole("heading", { level: 1 }).first()).toHaveText(/Analytics/, { timeout: 30_000 });
  await expect(page.getByRole("tab", { name: "Content" })).toHaveAttribute("aria-selected", "true");
  // the tab was read from the hash on first load only, so an in-page link or Back kept the old tab
  await page.evaluate(() => { window.location.hash = "reach"; });
  await expect(page.getByRole("tab", { name: "Reach" })).toHaveAttribute("aria-selected", "true");
  await page.goBack();
  await expect(page.getByRole("tab", { name: "Content" })).toHaveAttribute("aria-selected", "true");
});

test("calendar tells planned from scheduled by shape, not colour alone", async ({ page }) => {
  await signIn(page);
  await page.goto("/calendar");
  await expect(page.getByRole("heading", { level: 1 }).first()).toHaveText(/Calendar/, { timeout: 30_000 });
  await page.waitForLoadState("networkidle");
  // on phones a day shows only dots, and planned (grey) vs scheduled (blue) differed by colour only
  const look = (kind: string) => page.locator(`[data-kind="${kind}"]`).first().evaluate((el) => {
    const s = getComputedStyle(el);
    return { hollow: s.backgroundColor === "rgba(0, 0, 0, 0)" && parseFloat(s.borderTopWidth) > 0 };
  });
  // on the month's last day every planned slot can fall in the next month: look there too
  if (!(await page.locator('[data-kind="planned"]').count())) await page.getByRole("button", { name: "Next month" }).click();
  await expect(page.locator('[data-kind="planned"]').first()).toBeAttached();
  expect((await look("planned")).hollow).toBe(true);
  if (await page.locator('[data-kind="scheduled"]').count()) expect((await look("scheduled")).hollow).toBe(false);
});

test("a video says why it was made, what inspired it and how many views that got", async ({ page }) => {
  await signIn(page);
  // owner, 2026-11-11: "give me reason of why that video and how many views this topic is getting"
  await page.goto("/videos/v030");
  const card = page.getByTestId("video-origin");
  await expect(card).toBeVisible({ timeout: 30_000 });
  await expect(card).toContainText("Why");
  await expect(card.getByRole("link", { name: /Why UPI is free/ })).toHaveAttribute("href", /youtube\.com/);
  await expect(card).toContainText(/\d\S* ?\S* views on YouTube/);   // 2,840,000 in the dashboard's compact format
  // a topic that has left the feed says so rather than showing an empty card
  await page.goto("/videos/v031");
  await expect(page.getByText("which has since left the feed")).toBeVisible({ timeout: 30_000 });
  // and the list says it in a line under each title
  await page.goto("/videos?status=queued");
  await expect(page.getByText(/Inspired by “Why UPI is free/)).toBeVisible({ timeout: 30_000 });
});

test("overview shows this week's test and links to the growth loop", async ({ page }) => {
  await signIn(page);
  await page.goto("/");
  await expect(page.getByTestId("this-weeks-test")).toBeVisible({ timeout: 30_000 });
  await page.getByRole("link", { name: "Growth loop" }).last().click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Growth loop");
  await expect(page.getByText("Live scoreboard")).toBeVisible();
});

test("no page scrolls sideways on a phone", async ({ page, isMobile }) => {
  test.skip(!isMobile, "phone only");
  await signIn(page);
  for (const [path, heading] of PAGES) {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 }).first()).toHaveText(heading, { timeout: 30_000 });
    await page.waitForTimeout(600);
    // a phone widens its layout to fit content that is too wide, so compare with the device's own width
    const over = (await page.evaluate(() => document.documentElement.scrollWidth)) - page.viewportSize()!.width;
    expect(over, `${path} is ${over}px wider than the screen`).toBeLessThanOrEqual(1);
  }
});

test("the study page takes a link and shows what was learned and applied", async ({ page }, testInfo) => {
  await signIn(page);
  await page.goto("/study");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Study", { timeout: 30_000 });
  await expect(page.getByText("What they do").first()).toBeVisible();
  await expect(page.getByText(/Queued as a weekly test/)).toBeVisible();
  // every link a keyboard or screen reader reaches has a name (the thumbnail link once had none)
  const nameless = await page.locator("main a:not([aria-hidden='true'])").evaluateAll((as) =>
    as.filter((a) => !(a.textContent ?? "").trim() && !a.getAttribute("aria-label")).map((a) => a.getAttribute("href")));
  expect(nameless, "links without a name").toEqual([]);
  await page.getByLabel("YouTube link").fill("not a link");
  await page.getByRole("button", { name: "Study it" }).click();
  await expect(page.getByText("That isn't a YouTube video link").first()).toBeVisible();
  // a link of its own per run: sample data keeps every study in server memory, so a fixed link added by
  // the desktop run showed twice on the phone run (strict-mode failure that blocked 2026-12-15's merge)
  const link = `https://youtube.com/shorts/${`${testInfo.project.name.slice(0, 2)}${Date.now().toString(36)}`.padEnd(11, "x").slice(0, 11)}`;
  await page.getByLabel("YouTube link").fill(link);
  await page.getByRole("button", { name: "Study it" }).click();
  await expect(page.getByText(link)).toHaveCount(1);
  await expect(page.getByText(link)).toBeVisible();
});

test("calendar shows likes on each published video and a weekly likes total under the views", async ({ page }) => {
  await signIn(page);
  await page.goto("/calendar");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Calendar", { timeout: 30_000 });
  await expect(page.getByTestId("week-likes").first()).toBeVisible();
  await expect(page.getByTestId("week-views").first()).toBeVisible();
});

test("a channel sample whose contact sheet can't load says so instead of a broken image", async ({ page }) => {
  await signIn(page);
  await page.route("**/api/media/**", (route) => route.fulfill({ status: 404, json: { error: "Not found" } }));
  await page.goto("/channels");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Channels", { timeout: 30_000 });
  // The sheets load lazily, so one below the fold only fails once it is scrolled to: bring each into view.
  const sheets = page.locator("main img[src*='/api/media/']");
  await expect(page.getByText("Contact sheet not available yet").or(sheets).first()).toBeVisible({ timeout: 30_000 });
  await expect.poll(async () => {
    if (await sheets.count()) await sheets.first().scrollIntoViewIfNeeded({ timeout: 2_000 }).catch(() => {});
    return sheets.count();
  }, { timeout: 15_000 }).toBe(0);
  await expect(page.getByText("Contact sheet not available yet").first()).toBeVisible();
});

test("all channels: every stat tile shows its whole label", async ({ page }) => {
  await signIn(page);
  await page.goto("/portfolio");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("All channels", { timeout: 30_000 });
  const tiles = page.getByTestId("portfolio-metric");
  await expect(tiles.first()).toBeVisible();
  const cut = await tiles.locator("dt").evaluateAll((els) => els.filter((e) => e.scrollWidth > e.clientWidth + 1).map((e) => e.textContent));
  expect(cut, "stat tile labels cut off").toEqual([]);
  await expect(tiles.locator("dt", { hasText: "Views 7d" }).first()).toBeVisible();
});

test("tab rows move with the arrow keys and keep one tab in the Tab order", async ({ page, isMobile }) => {
  test.skip(isMobile, "keyboard navigation is a desktop check");
  await signIn(page);
  // Feedback, Videos and Analytics said role="tab" but ignored Left/Right (2026-11-21)
  for (const [path, list] of [["/feedback", "Feedback filter"], ["/videos", "Status"], ["/analytics", "Analytics sections"]] as const) {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 }).first()).toBeVisible({ timeout: 30_000 });
    const tablist = page.getByRole("tablist", { name: list });
    const tabs = tablist.getByRole("tab");
    await expect(tablist.locator('[role="tab"][tabindex="0"]')).toHaveCount(1);
    const selected = tablist.locator('[role="tab"][aria-selected="true"]');
    const before = await selected.textContent();
    await selected.focus();
    await page.keyboard.press("ArrowRight");
    await expect(selected).not.toHaveText(before ?? "", { timeout: 10_000 });
    await expect(tablist.locator('[role="tab"][aria-selected="true"]')).toBeFocused();
    await page.keyboard.press("Home");
    await expect(tabs.first()).toHaveAttribute("aria-selected", "true");
    await expect(tabs.first()).toBeFocused();
  }
});

test("calendar day chips show whole times and counts, or marks when the day is too narrow", async ({ page }) => {
  await signIn(page);
  // 1440 px fits chips; 1280 px (the side panel squeezes each day to ~58 px) clipped every chip to "12.1K ♡62…" and "2… LONG"
  for (const width of [1440, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/calendar");
    await expect(page.getByRole("heading", { level: 1 }).first()).toHaveText(/Calendar/, { timeout: 30_000 });
    await page.waitForLoadState("networkidle");
    const clipped = await page.locator("button[aria-pressed] span").evaluateAll((els) => els
      .filter((e) => (e as HTMLElement).offsetParent && e.children.length === 0 && e.textContent && e.scrollWidth > e.clientWidth + 1)
      .map((e) => e.textContent));
    expect(clipped, `clipped calendar text at ${width}px`).toEqual([]);
    const chips = await page.locator("button[aria-pressed] span.\\@container > span").evaluateAll((els) => els
      .filter((e) => (e as HTMLElement).offsetParent && e.scrollWidth > e.clientWidth + 1).map((e) => e.textContent));
    expect(chips, `overflowing calendar chips at ${width}px`).toEqual([]);
  }
});

test("scorecard keeps the on-target ring beside its reading, with no stray separator on a phone", async ({ page, isMobile }) => {
  await signIn(page);
  await page.goto("/scorecard");
  const ring = page.getByRole("img", { name: /numbers on target/ });
  const reading = page.getByText(/^(\d+ of \d+ on target|Waiting for numbers)$/);
  await expect(ring).toBeVisible();
  await expect(reading).toBeVisible();
  const a = (await ring.boundingBox())!, b = (await reading.boundingBox())!;
  // same row: the reading starts right of the ring and overlaps it vertically
  expect(b.x).toBeGreaterThanOrEqual(a.x + a.width - 1);
  expect(b.y).toBeLessThan(a.y + a.height);
  if (isMobile) {
    const count = page.getByText(/Shorts in the last \d+ days/);
    expect((await count.innerText()).trim().startsWith("·")).toBe(false);
  }
});

test("scorecard says last week's Shorts are still waiting instead of 'no Shorts last week'", async ({ page }) => {
  await signIn(page);
  await page.route("**/api/scorecard", async (route) => {
    const res = await route.fetch();
    const body = await res.json();
    const week = 7 * 86_400_000, now = Date.now();
    // last week's Shorts exist but have no YouTube numbers yet; this week's keep theirs
    for (const s of body.shorts) {
      const t = Date.parse(s.publishAt);
      if (t < now - week && t >= now - 2 * week) { s.stayed = null; s.lostAt5 = null; s.endHold = null; s.relative = null; }
    }
    await route.fulfill({ response: res, json: body });
  });
  await page.goto("/scorecard");
  await expect(page.getByRole("heading", { name: "This week vs last week" })).toBeVisible();
  await expect(page.getByText("last week's still waiting").first()).toBeVisible();
  await expect(page.getByText("no Shorts last week")).toHaveCount(0);
});

test("agents experiments say what each test was judged on, not always views", async ({ page }) => {
  await signIn(page);
  await page.route("**/api/agents", async (route) => {
    const res = await route.fetch();
    const body = await res.json();
    const day = new Date().toISOString().slice(0, 10);
    // the weekly loop records a difference in points; this once showed nothing, and every ratio read "% views"
    body.experiments = [
      { id: "smoke-points", area: "hook", status: "kept", startedAt: day, description: "Points test", result: { metric: "stayed", points: 6.2, p_on_better: 0.84 } },
      { id: "smoke-ratio", area: "look", metric: "heldAfterHook", status: "reverted", startedAt: day, description: "Ratio test", result: { ratio: 0.9, p_on_better: 0.1 } },
      { id: "smoke-adopted", area: "colour", status: "adopted", startedAt: day, description: "Adopted test" },
    ];
    await route.fulfill({ response: res, json: body });
  });
  await page.goto("/agents");
  await page.getByRole("tab", { name: /Experiments/ }).click();
  const results = page.getByTestId("experiment-result");
  await expect(results).toHaveCount(2);
  await expect(results.nth(0)).toHaveText("+6.2 points stayed to watch · 84% sure");
  await expect(results.nth(1)).toHaveText("-10% held after the hook · 90% sure");
  await expect(page.getByText("Adopted", { exact: true })).toBeVisible();
});

test("agents topic feed's empty state names no single niche", async ({ page }) => {
  await signIn(page);
  await page.route("**/api/agents", async (route) => {
    const res = await route.fetch();
    const body = await res.json();
    body.topics = [];
    await route.fulfill({ response: res, json: body });
  });
  await page.goto("/agents");
  await page.getByRole("tab", { name: /Topic feed/ }).click();
  // every channel once read "Research reads the money news", left from the finance channel
  await expect(page.getByText("No topics yet")).toBeVisible();
  await expect(page.getByText(/money news/)).toHaveCount(0);
  await expect(page.getByText(/this channel's niche/)).toBeVisible();
});

test("video page names the channel's own YouTube category, not always Education", async ({ page }) => {
  await signIn(page);
  // each channel's pack names its category: How Tech Works uploads in 28 Science & Technology, the hint once said Education for all
  const tech = await (await page.request.get("/api/channels/how-tech-and-ai-actually-work-chips-ai-p/pack")).json();
  expect(tech.categoryName).toBe("Science & Technology");
  const geo = await (await page.request.get("/api/channels/geography-maps-geopolitical-mysteries/pack")).json();
  expect(geo.categoryName).toBe("Education");
  await page.goto("/videos/v030");
  await page.getByRole("tab", { name: "YouTube details" }).click();
  await expect(page.getByTestId("upload-category")).toHaveText("Education");
  // the page shows whatever the selected channel's pack says
  await page.route("**/api/channels/*/pack", (route) => route.fulfill({ json: tech }));
  await page.reload();
  await page.getByRole("tab", { name: "YouTube details" }).click();
  await expect(page.getByTestId("upload-category")).toHaveText("Science & Technology");
});

test("growth loop shows a cycle the owner adopted as adopted and kept, not as running", async ({ page }) => {
  await signIn(page);
  await page.goto("/growth");
  const row = page.locator("li", { hasText: "A darker look for every beat" });
  await expect(row.getByText("Adopted", { exact: true })).toBeVisible({ timeout: 30_000 });
  await expect(row.getByText("Running", { exact: true })).toHaveCount(0);
  await expect(page.getByText("2 of 3 tests kept")).toBeVisible();
});

test("media route finds a thumbnail in every channel's folder, newly launched ones too", async ({ page }) => {
  const { existsSync, readFileSync, readdirSync } = await import("node:fs");
  const root = `${process.cwd()}/../../`; // playwright runs from apps/dashboard
  const ids = Object.keys((JSON.parse(readFileSync(`${root}config/channels.json`, "utf8")) as { channels: Record<string, unknown> }).channels);
  const probes = ids.flatMap((c) => {
    const dir = `${root}channels/${c}/videos`;
    const v = existsSync(dir) ? readdirSync(dir).filter((d) => /^(v|L)-\d{8}-\d{2,}$/.test(d)).find((d) => existsSync(`${dir}/${d}/thumbnail.png`)) : undefined;
    return v ? [[c, v] as const] : [];
  });
  test.skip(probes.length === 0, "no channel has a local thumbnail");
  await signIn(page);
  for (const [c, v] of probes) {
    const res = await page.request.get(`/api/media/${v}/thumbnail`);
    expect(res.status(), `${c} ${v}`).toBe(200);
    expect(res.headers()["content-type"]).toBe("image/png");
  }
});

test("growth loop's cycle chart labels sit on a solid chip, readable over the dashed 45% line", async ({ page }) => {
  await signIn(page);
  await page.goto("/growth");
  const label = page.locator("main div[title^='Cycle ']").first().locator("xpath=preceding-sibling::span");
  await expect(label).toBeVisible({ timeout: 30_000 });
  const bg = await label.evaluate((el) => getComputedStyle(el).backgroundColor);
  expect(bg).not.toBe("rgba(0, 0, 0, 0)");
});

test("all channels: two channels without a logo get different colours in the side-by-side legend", async ({ page }) => {
  await page.route("**/api/portfolio", async (route) => {
    const res = await route.fetch();
    const data = await res.json() as { channels: { id: string; name: string }[]; daily: Record<string, unknown> };
    const base = data.channels.find((c) => (data.daily[c.id] as unknown[] | undefined)?.length)!;
    for (const [id, name] of [["unbranded-one", "Unbranded One"], ["unbranded-two", "Unbranded Two"]]) {
      data.channels.push({ ...base, id, name });
      data.daily[id] = data.daily[base.id];
    }
    await route.fulfill({ response: res, json: data });
  });
  await signIn(page);
  await page.goto("/portfolio");
  const swatch = (name: string) => page.locator(`span:text-is("${name}") > span[aria-hidden]`).first();
  await expect(page.getByText("Unbranded Two", { exact: true }).first()).toBeVisible({ timeout: 30_000 });
  const [a, b] = await Promise.all(["Unbranded One", "Unbranded Two"].map((n) => swatch(n).evaluate((el) => getComputedStyle(el).backgroundColor)));
  expect(a).not.toBe(b);
});

test("calendar month cards sit two to a row, also on a phone", async ({ page }) => {
  await signIn(page);
  await page.goto("/calendar");
  await expect(page.getByRole("heading", { level: 1 }).first()).toHaveText(/Calendar/, { timeout: 30_000 });
  // stacked one per row on phones they pushed the calendar below the first screen
  const cards = page.getByTestId("month-views").locator(":scope > *");
  await expect(cards).toHaveCount(4);
  const [a, b] = [await cards.nth(0).boundingBox(), await cards.nth(1).boundingBox()];
  expect(a && b && Math.abs(a.y - b.y) < 2).toBe(true);
});

test("delete channel dialog says how many videos go before you type the name", async ({ page }) => {
  await signIn(page);
  await page.goto("/channels");
  await expect(page.getByRole("heading", { level: 1 }).first()).toHaveText(/Channels/, { timeout: 30_000 });
  // the default channel's button is disabled; open the first one that can be deleted
  await page.getByRole("button", { name: "Delete channel" }).and(page.locator(":not([disabled])")).first().click();
  const dialog = page.getByRole("alertdialog");
  await expect(dialog).toBeVisible();
  await expect(dialog.getByTestId("delete-counts")).toHaveText(/\d+ published and \d+ queued video/);
  await dialog.getByRole("button", { name: "Cancel" }).click();
  await expect(dialog).toBeHidden();
});

test("settings shows the channel's own disclaimer from its pack, not the unused platform one", async ({ page }) => {
  await signIn(page);
  // every live channel's pack names its disclaimer, and that is what ships; the Settings field once showed
  // "Illustrative only. Not financial advice." for The Why Atlas and edited a value nothing read
  const geo = await (await page.request.get("/api/channels/geography-maps-geopolitical-mysteries/pack")).json();
  expect(geo.disclaimer).toMatch(/^Maps simplified/);
  await page.goto("/settings");
  await expect(page.getByRole("heading", { level: 1 }).first()).toHaveText(/Settings/, { timeout: 30_000 });
  await expect(page.getByTestId("pack-disclaimer")).toHaveText(geo.disclaimer);
  await expect(page.getByText("Not financial advice", { exact: false })).toHaveCount(0);
  // a channel without a pack disclaimer still edits the setting
  await page.route("**/api/channels/*/pack", (route) => route.fulfill({ json: { ...geo, disclaimer: null } }));
  await page.reload();
  await expect(page.getByRole("textbox", { name: /Disclaimer/ })).toHaveValue("Illustrative only. Not financial advice.");
  await expect(page.getByTestId("pack-disclaimer")).toHaveCount(0);
});

test("videos list says when it stops at the newest 300, instead of silently disagreeing with the tab count", async ({ page }) => {
  await signIn(page);
  // the list API returns at most 300 videos; with more, the All tab counted them all and the grid just showed 300
  await page.route(/\/api\/videos(\?|$)/, async (route) => {
    const res = await route.fetch();
    const videos = (await res.json()) as { id: string }[];
    const many = Array.from({ length: 300 }, (_, i) => ({ ...videos[i % videos.length], id: `${videos[i % videos.length].id}-x${i}` }));
    await route.fulfill({ response: res, json: many });
  });
  await page.goto("/videos");
  await expect(page.getByRole("heading", { level: 1 }).first()).toHaveText(/Videos/, { timeout: 30_000 });
  await expect(page.getByText(/300 shown · only the newest are listed/)).toBeVisible();
});

test("videos sort by most proven demand puts the biggest reference video first", async ({ page }) => {
  await signIn(page);
  const videos = (await (await page.request.get("/api/videos")).json()) as { id: string; origin: { demand: { views: number | null } | null } | null }[];
  const top = [...videos].sort((a, b) => (b.origin?.demand?.views ?? -1) - (a.origin?.demand?.views ?? -1))[0];
  expect(top.origin?.demand?.views).toBeGreaterThan(0);
  await page.goto("/videos");
  await expect(page.getByRole("heading", { level: 1 }).first()).toHaveText(/Videos/, { timeout: 30_000 });
  await page.getByRole("combobox", { name: "Sort" }).click();
  await page.getByRole("option", { name: "Most proven demand" }).click();
  await expect(page).toHaveURL(/sort=demand/);
  await expect(page.locator("main ul > li").first().locator(`a[href="/videos/${top.id}"]`).first()).toBeAttached();
});

test("overview scorecard tiles show each metric's whole name, also on a phone", async ({ page }) => {
  await signIn(page);
  await page.goto("/");
  const labels = page.getByTestId("scorecard-strip-label");
  await expect(labels.first()).toBeVisible({ timeout: 30_000 });
  // the labels were truncated on a phone: "Lost on the secon…", "Still watching at th…"
  await expect(labels.filter({ hasText: "Lost on the second line" })).toBeVisible();
  const cut = await labels.evaluateAll((els) => els.filter((e) => e.scrollWidth > e.clientWidth + 1).map((e) => e.textContent));
  expect(cut, "scorecard labels cut off").toEqual([]);
});

test("agents page shows the shared agents' times on every channel, not 'not for this channel'", async ({ page, context }) => {
  await signIn(page);
  // the auditor, improver and dashboard agents work on every channel; their cards once read "not for this channel" everywhere
  for (const slug of ["geography-maps-geopolitical-mysteries", "india-maps"]) {
    await context.addCookies([{ name: "channel", value: slug, url: "http://localhost:3200" }]);
    await page.goto("/agents");
    for (const [name, time] of [["Auditor", "23:00"], ["Improver", "06:17"], ["Dashboard", "07:37"]]) {
      const card = page.locator(".panel").filter({ has: page.getByText(name, { exact: true }) }).first();
      await expect(card).toContainText(time);
      await expect(card).not.toContainText(/not for this channel/i);
    }
  }
});

test("analytics engagement charts date each video by its IST day, not its UTC day", async ({ page }) => {
  await signIn(page);
  // How Tech uploads at 03:37 IST, which is 22:07 UTC the day before: the charts sliced the UTC date and showed a day early
  await page.route("**/api/analytics/studio**", async (route) => {
    const res = await route.fetch();
    const body = await res.json();
    const row = { videoId: "v030", title: "Late-UTC upload", publishAt: "2026-12-05T22:07:00.000Z", hookHold: 0.9, engagedRatio: 0.6, avgViewPct: 80 };
    await route.fulfill({ response: res, json: { ...body, hookTrend: [row, { ...row, publishAt: "2026-12-07T01:37:00.000Z" }] } });
  });
  await page.goto("/analytics#engagement");
  const hook = page.getByRole("listbox", { name: /Hook hold per video/ });
  await expect(hook.locator('[aria-label^="6 Dec:"]')).toHaveCount(1, { timeout: 30_000 });
  await expect(hook.locator('[aria-label^="5 Dec:"]')).toHaveCount(0);
});

test("analytics realtime says so when no video moved in 48 hours, instead of an empty card", async ({ page }) => {
  await signIn(page);
  await page.route("**/api/analytics/studio**", async (route) => {
    const res = await route.fetch();
    const body = await res.json();
    await route.fulfill({ response: res, json: { ...body, realtime: { ...body.realtime, snapshotAt: new Date().toISOString(), top: [] } } });
  });
  await page.goto("/analytics#realtime");
  const card = page.locator(".panel").filter({ has: page.getByText("Top videos right now", { exact: true }) }).first();
  await expect(card).toContainText("No views in these 48 hours", { timeout: 30_000 });
});

test("all channels: today's slot chips never run under the views figure, also on a phone", async ({ page }) => {
  await signIn(page);
  await page.goto("/portfolio");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("All channels", { timeout: 30_000 });
  const rows = page.locator("[data-testid^='today-']").filter({ has: page.getByTestId("today-views") });
  await expect(rows.first()).toBeVisible();
  // On a phone the chips wrapped under the "1.5K views 24 h" figure and the Open button (2026-12-07)
  const hits = await rows.evaluateAll((lis) => lis.flatMap((li) => {
    const v = li.querySelector("[data-testid='today-views']")!.parentElement!.getBoundingClientRect();
    return [...li.querySelectorAll("[data-testid='today-slots'] > *")].filter((chip) => {
      const c = chip.getBoundingClientRect();
      return c.left < v.right && c.right > v.left && c.top < v.bottom && c.bottom > v.top;
    }).map((chip) => `${li.getAttribute("data-testid")}: ${chip.textContent}`);
  }));
  expect(hits, "slot chips overlapping the views figure").toEqual([]);
});

test("agents page shows each channel's own research, reviewer, scout and studio times", async ({ page }) => {
  await signIn(page);
  // the sample data has one live channel, so answer the switcher's question with the channel under test
  let current = "";
  await page.route("**/api/channels", async (route) => {
    const res = await route.fetch();
    await route.fulfill({ response: res, json: { ...(await res.json()), current } });
  });
  // only the geography channel had its own times; the other five read "not for this channel" for their own research (2026-12-07)
  for (const [slug, times] of [
    ["business-documentaries-rise-and-fall-of", [["Research", "01:02"], ["Reviewer", "21:07"]]],
    ["how-tech-and-ai-actually-work-chips-ai-p", [["Research", "00:37"], ["Scout", "10:07"], ["Studio", "08:50"]]],
  ] as const) {
    current = slug;
    await page.goto("/agents");
    for (const [name, time] of times) {
      const card = page.locator(".panel").filter({ has: page.getByText(name, { exact: true }) }).first();
      await expect(card).toContainText(time, { timeout: 30_000 });
      await expect(card).not.toContainText(/not for this channel/i);
    }
  }
});

test("long videos page opens every tab and range from the link, without console errors", async ({ page }) => {
  const errors = watchConsole(page);
  await signIn(page);
  // the sample's suggested videos carry YouTube thumbnails; serve a sample picture so the test never needs the network
  await page.route("https://i.ytimg.com/**", (route) => route.fulfill({ path: "public/sample/myth_vs_fact/preview.png" }));
  await page.goto("/long");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/Long videos/, { timeout: 30_000 });
  await expect(page.getByRole("tab", { name: "Overview" })).toHaveAttribute("aria-selected", "true");
  for (const name of ["Videos", "Retention", "Reach", "Audience", "Pipeline", "Overview"]) {
    await page.getByRole("tab", { name }).click();
    await expect(page.getByRole("tab", { name })).toHaveAttribute("aria-selected", "true");
    if (name !== "Overview") await expect(page).toHaveURL(new RegExp(`tab=${name.toLowerCase()}`));
    await page.waitForTimeout(300);
  }
  await page.getByRole("radio", { name: "Lifetime" }).click();
  await expect(page).toHaveURL(/range=all/);
  // a link straight to a tab and range lands on it
  await page.goto("/long?tab=videos&range=90");
  await expect(page.getByRole("tab", { name: "Videos" })).toHaveAttribute("aria-selected", "true");
  await expect(page.getByRole("radio", { name: "90 d" })).toHaveAttribute("aria-checked", "true");
  expect(errors, "console errors on /long").toEqual([]);
});

test("analytics reach and audience say the deep stats stopped, instead of empty cards that read as no viewers", async ({ page }) => {
  await signIn(page);
  // sample data: deep stats 6 h old, so no note
  await page.goto("/analytics");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/Analytics/, { timeout: 30_000 });
  await page.getByRole("tab", { name: "Reach" }).click();
  await expect(page.getByRole("tab", { name: "Reach" })).toHaveAttribute("aria-selected", "true");
  await expect(page.getByTestId("deep-stale")).toHaveCount(0);
  // the deep stats job last ran 3 days ago (e.g. YouTube sign-in broke): the tab names the cause
  await page.route("**/api/analytics/studio**", async (route) => {
    const res = await route.fetch();
    const body = await res.json();
    body.refreshed.deep = new Date(Date.now() - 72 * 3_600_000).toISOString();
    await route.fulfill({ response: res, json: body });
  });
  await page.reload();
  await page.getByRole("tab", { name: "Audience" }).click();
  await expect(page.getByTestId("deep-stale")).toContainText("last synced", { timeout: 30_000 });
  await expect(page.getByTestId("deep-stale").getByRole("link", { name: "Notifications" })).toHaveAttribute("href", "/notifications");
});

/** The touch target of a button: its own height and width, or its 44 px hit area (::after, the hit-44 utility) if larger. */
const hitArea = (el: Element) => {
  const s = getComputedStyle(el, "::after");
  const r = el as HTMLElement;
  return Math.min(Math.max(r.offsetWidth, parseFloat(s.width) || 0), Math.max(r.offsetHeight, parseFloat(s.height) || 0));
};

test("small buttons the owner taps on a phone reach the 44 px touch target", async ({ page, isMobile }) => {
  test.skip(!isMobile, "touch targets are a phone matter");
  await signIn(page);
  await page.goto("/portfolio");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/All channels/, { timeout: 30_000 });
  const open = page.locator("main").getByRole("button", { name: /^Open / }).first();
  await expect(open).toBeVisible();
  expect(await open.evaluate(hitArea), "All channels 'Open' hit area").toBeGreaterThanOrEqual(44);
  await page.goto("/study");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/Study/, { timeout: 30_000 });
  const again = page.getByRole("button", { name: "Study again" }).first();
  await expect(again).toBeVisible();
  expect(await again.evaluate(hitArea), "Study again hit area").toBeGreaterThanOrEqual(44);
});

test("calendar lists the next uploads across month edges and jumps to a day", async ({ page }) => {
  await signIn(page);
  await page.goto("/calendar");
  await expect(page.getByRole("heading", { level: 1 }).first()).toHaveText(/Calendar/, { timeout: 30_000 });
  const list = page.getByTestId("next-up");
  await expect(list).toBeVisible();
  const rows = list.locator("li");
  const n = await rows.count();
  expect(n).toBeGreaterThan(0);
  expect(n).toBeLessThanOrEqual(7);
  // the last row may be next month: clicking its date selects that day and shows its month
  const last = rows.nth(n - 1).getByRole("button");
  const label = (await last.getAttribute("aria-label"))!.replace(/^Show | on the calendar$/g, "");
  await last.click();
  const day = label.match(/\d+/)![0];
  await expect(page.getByRole("button", { pressed: true }).first()).toContainText(day);
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  expect(errors).toEqual([]);
});

test("categories name each category's detail, not its short label cut to 'Flags:…', also on a phone", async ({ page }) => {
  await signIn(page);
  await page.goto("/categories");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/Categories/, { timeout: 30_000 });
  const details = page.getByTestId("category-detail");
  await expect(details.filter({ hasText: "lookalikes and hidden meanings" })).toBeVisible();
  const texts = await details.allTextContents();
  expect(texts.filter((t) => /^(Flags|Shape play|Map experiments|What if|Every country)/.test(t)), "detail repeats the short label").toEqual([]);
  const stubs = await details.evaluateAll((els) => els.filter((e) => e.getBoundingClientRect().width < 80).map((e) => e.textContent));
  expect(stubs, "detail squeezed to a stub").toEqual([]);
});


test("categories on a channel with testing off say the mix is final, and no verdict pushes a category up or down", async ({ page }) => {
  // every live channel is strict since 2026-12-21: only the owner changes the mix, but the page still said
  // "Pushed more", "Losing: dropped" and "Dropped at the next improver run"
  const errors = watchConsole(page);
  await signIn(page);
  await page.route("**/api/categories", async (route) => {
    const body = await (await route.fetch()).json();
    await route.fulfill({ json: { ...body, final: { since: "2026-12-21", why: "Testing is over" } } });
  });
  await page.goto("/categories");
  await expect(page.getByTestId("categories-final")).toBeVisible({ timeout: 30_000 });
  await expect(page.getByText(/Your final mix, set 21 Dec/)).toBeVisible();
  await expect(page.getByText(/Pushed more|Pushed less|Dropped at the next improver run|Losing: dropped|Kept by the rules/)).toHaveCount(0);
  await expect(page.getByText(/Stays at 3 of every 14 Shorts: your final mix/).first()).toBeVisible();
  // and without the flag the page still explains what the verdicts change
  await page.unrouteAll({ behavior: "ignoreErrors" });
  await page.reload();
  await expect(page.getByText("Pushed more:", { exact: false }).first()).toBeVisible({ timeout: 30_000 });
  await expect(page.getByTestId("categories-final")).toHaveCount(0);
  expect(errors, errors.join("\n")).toEqual([]);
});

test("a paused channel sits in its own section on Channels, All channels and the switcher, apart from the live ones", async ({ page }) => {
  // owner, 2026-12-16: "so that it doesn't mix up with others"
  const paused = <T extends { id: string; name: string }>(c: T) => ({ ...c, id: "paused-sample", name: "Paused Sample", status: "paused" });
  await page.route("**/api/channels", async (route) => {
    if (route.request().method() !== "GET") return route.continue();
    const res = await route.fetch();
    const data = await res.json() as { channels: { id: string; name: string; status: string }[] };
    data.channels.splice(1, 0, paused(data.channels.find((c) => c.status === "active")!));
    await route.fulfill({ response: res, json: data });
  });
  await page.route("**/api/portfolio", async (route) => {
    const res = await route.fetch();
    const data = await res.json() as { channels: { id: string; name: string; verdict: { call: string } }[]; today: { channelId: string }[] };
    data.channels.splice(1, 0, paused(data.channels.find((c) => c.verdict.call !== "Setting up")!));
    data.today.push({ ...data.today[0], channelId: "paused-sample" });
    await route.fulfill({ response: res, json: data });
  });
  await signIn(page);

  await page.goto("/channels");
  const section = page.getByTestId("paused-channels");
  await expect(section.getByRole("heading", { name: "Paused Sample" })).toBeVisible({ timeout: 30_000 });
  const heads = await page.locator("h2").allTextContents();
  const at = heads.indexOf((await page.locator("#paused-channels").textContent())!);
  expect(at, "the live channels come before the Paused section").toBeGreaterThan(0);
  expect(heads.slice(0, at).some((t) => t.includes("Paused Sample")), "a paused card among the running ones").toBe(false);

  await page.goto("/portfolio");
  await expect(page.getByTestId("paused-channels").getByTestId("portfolio-paused-sample")).toBeVisible({ timeout: 30_000 });
  await expect(page.getByTestId("today-paused-sample")).toHaveCount(0);
  await expect(page.getByRole("row", { name: /Paused Sample/ })).toHaveCount(0);

  await page.getByRole("button", { name: /Switch channel/ }).filter({ visible: true }).first().click();
  const items = await page.getByRole("menu").evaluate((m) => Array.from(m.children).map((c) => c.textContent ?? ""));
  const label = items.indexOf("Paused");
  expect(label, "no Paused label in the switcher").toBeGreaterThan(0);
  expect(items.slice(label).some((t) => t.includes("Paused Sample")), "the paused channel under the Paused label").toBe(true);
  expect(items.slice(0, label).some((t) => t.includes("Paused Sample")), "the paused channel among the running ones").toBe(false);
});

test("a paused channel's queue and calendar say it is paused, not that uploads start at Launch", async ({ page }) => {
  // Craze & Crash and Disaster Desk are paused (launched long ago); their queue read "uploads start at Launch"
  await page.route("**/api/channels", async (route) => {
    if (route.request().method() !== "GET") return route.continue();
    const res = await route.fetch();
    const data = await res.json() as { current: string; channels: { id: string; status: string }[] };
    data.channels.forEach((c) => { if (c.id === data.current) c.status = "paused"; });
    await route.fulfill({ response: res, json: data });
  });
  await signIn(page);
  await page.goto("/queue");
  await expect(page.getByText(/channel paused: nothing uploads until you resume it/).first()).toBeVisible({ timeout: 30_000 });
  await expect(page.getByText(/uploads start at Launch/)).toHaveCount(0);
  await page.goto("/calendar");
  await expect(page.getByText(/This channel is paused: nothing uploads until you resume it/)).toBeVisible({ timeout: 30_000 });
  await expect(page.getByText(/in setup/)).toHaveCount(0);
});

test("the story editor's score shows on the queue and the video page, with a Short shipped under target marked", async ({ page }) => {
  await signIn(page);
  await page.goto("/queue");
  await expect(page.getByText(/^Story \d\.\d$/).first()).toBeVisible({ timeout: 30_000 });
  // v031 passed cleanly; v033 shipped at the floor after its last rewrite round (sample data)
  await page.goto("/videos/v031");
  const row = page.locator("dt", { hasText: /^Story$/ }).locator("+ dd");
  await expect(row).toContainText("8.1 / 10", { timeout: 30_000 });
  await expect(row).toContainText("Most surprising:");
  await expect(row).not.toContainText("Under target");
  await page.goto("/videos/v033");
  await expect(row).toContainText("7.3 / 10", { timeout: 30_000 });
  await expect(row).toContainText("Under target");
  await expect(row).toContainText("Angle:");
});

test("Overview shows the story editor's average next to the animation average, with Shorts shipped under target counted", async ({ page }) => {
  await signIn(page);
  await page.goto("/");
  // sample data: three scored Shorts (8.1, 8.4 and 7.3, the last shipped under the 8 target)
  const badge = page.getByTestId("story-avg");
  await expect(badge).toBeVisible({ timeout: 30_000 });
  await expect(badge).toHaveText(/^Story \d\.\d avg · 1 under$/);
  await expect(badge).toHaveAttribute("title", /last 3 scored Shorts; 1 shipped under the 8 target/);
});

test("Facebook shows image posts and Stories with their slots, a failed post's error, and the Stories switch", async ({ page }, testInfo) => {
  await signIn(page);
  // sample Reels have no thumbnail files, so only page errors count here (not the thumbnails' 404s)
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/facebook");
  await expect(page.getByText("Image posts and Stories", { exact: true })).toBeVisible({ timeout: 30_000 });
  await expect(page.getByText("09:00 IST").first()).toBeVisible();
  await expect(page.getByText(/Invalid parameter \(code 100\)/).first()).toBeVisible();
  await expect(page.getByText("3 tries").first()).toBeVisible();
  // the switch changes the shared sample channel: flip it in one project only, so the other never sees it off
  if (testInfo.project.name === "desktop-light") {
    const stories = page.getByRole("switch", { name: "Stories" });
    await expect(stories).toBeChecked();
    await stories.click();
    await expect(stories).not.toBeChecked({ timeout: 15_000 });
    await expect(page.getByText("Off: nothing goes out")).toBeVisible();
    await stories.click();
    await expect(stories).toBeChecked({ timeout: 15_000 });
    await expect(page.getByText("Off: nothing goes out")).toHaveCount(0);
  }
  expect(errors, errors.join("\n")).toEqual([]);
});

test("growth loop says testing is off when the owner paused it, and promises no next test", async ({ page }) => {
  // every live channel's cycle/backlog.json carries `paused` since 2026-12-21 (formats.json strict); the page
  // used to say "Next cycle: First-second test" and mark a challenger "Next" anyway
  const errors = watchConsole(page);
  await signIn(page);
  await page.route("**/api/growth", async (route) => {
    const body = await (await route.fetch()).json();
    await route.fulfill({ json: { ...body, status: body.status ? { ...body.status, running: null, experiment: null } : null, running: null,
      paused: { since: "2026-12-21", by: "owner", why: "Testing is over: final formats only. No challenger starts while research/formats.json has `strict`." } } });
  });
  await page.goto("/growth");
  await expect(page.getByText("Testing is off", { exact: true })).toBeVisible({ timeout: 30_000 });
  await expect(page.getByText(/Testing off since 21 Dec/)).toBeVisible();
  await expect(page.getByText("none while testing is off")).toBeVisible();
  await expect(page.getByText("Next", { exact: true })).toHaveCount(0);
  await expect(page.getByText(/`strict`/)).toHaveCount(0);
  // and the Overview drops its empty "This week's test" card instead of saying "Between tests" every day
  const growth = page.waitForResponse("**/api/growth");
  await page.goto("/");
  await growth;
  await expect(page.getByText("Daily output", { exact: true })).toBeVisible({ timeout: 30_000 });
  await page.waitForLoadState("networkidle");
  await expect(page.getByText("This week's test", { exact: true })).toHaveCount(0);
  await expect(page.getByText("Between tests")).toHaveCount(0);
  expect(errors, errors.join("\n")).toEqual([]);
});

test("a Facebook-only channel's queue and video page say its Page posts, with no YouTube upload actions", async ({ page }) => {
  // Body Opened Up (2026-12-24): "Upload now" and "Mark as uploaded" are YouTube steps, and the server refuses Upload now for it
  await page.route("**/api/channels", async (route) => {
    if (route.request().method() !== "GET") return route.continue();
    const res = await route.fetch();
    const data = await res.json() as { current: string; channels: { id: string; settings: Record<string, unknown> }[] };
    data.channels.forEach((c) => { if (c.id === data.current) c.settings = { ...c.settings, facebookOnly: true }; });
    await route.fulfill({ response: res, json: data });
  });
  await signIn(page);
  await page.goto("/queue");
  await expect(page.getByText(/This channel posts to Facebook only/)).toBeVisible({ timeout: 30_000 });
  await expect(page.getByText(/its Facebook Page posts daily at/).first()).toBeVisible();
  await expect(page.getByText("Already scheduled on YouTube")).toHaveCount(0);
  await page.getByRole("button", { name: "More actions" }).first().click();
  await expect(page.getByRole("menuitem", { name: /Open video/ })).toBeVisible();
  await expect(page.getByRole("menuitem", { name: /Upload now/ })).toHaveCount(0);
  await page.keyboard.press("Escape");
  await page.goto("/videos/v031");
  await expect(page.getByRole("button", { name: /Download video|Edit/ }).or(page.getByRole("link", { name: /Download video/ })).first()).toBeVisible({ timeout: 30_000 });
  await expect(page.getByRole("button", { name: /Mark as uploaded/ })).toHaveCount(0);
});

test("on a phone the Facebook tables keep the Reel and Page names in view while the numbers scroll", async ({ page, isMobile }) => {
  test.skip(!isMobile, "the name column only sticks below the md breakpoint");
  await signIn(page);
  for (const [path, head] of [["/facebook", /^Reel$/i], ["/all-facebook", /^Page$/i]] as const) {
    await page.goto(path);
    const table = page.locator("table", { has: page.locator("thead th", { hasText: head }) }).first();
    await expect(table).toBeVisible({ timeout: 30_000 });
    await table.scrollIntoViewIfNeeded();
    const left = (await table.evaluate((el) => el.parentElement!.getBoundingClientRect().left));
    await table.evaluate((el) => { el.parentElement!.scrollLeft = 400; });
    const cell = table.locator("tbody tr").first().locator("td, th").first();
    await expect.poll(async () => Math.round((await cell.boundingBox())!.x - left), { timeout: 5_000 }).toBe(0);
  }
});
