import assert from "node:assert/strict";
import { test } from "node:test";

import { buildCategories, parseCategoriesDoc, type CategoryVideo } from "../../apps/dashboard/src/lib/categories.ts";

// The Categories page's "Old and retired categories" table (auditor, 2026-12-13). A category still in the mix that also
// had Shorts before the plan (Geography's why_shaped and what_if_world) was listed there with its all-time count, so its
// Shorts since the plan were counted twice: once in the main table, once as "no longer made".
const now = Date.parse("2026-12-12T12:00:00Z");
const doc = parseCategoriesDoc({
  mixSince: "2026-12-09",
  catalog: [
    { id: "why_shaped", name: "Why shaped", mix: 2 },
    { id: "map_experiment", name: "Map experiment", mix: 3 },
    { id: "gone", name: "Gone", mix: 0, retired: true, retiredWhy: "Killed" },
  ],
});
const v = (id: string, story: string, publishAt: string, views: number): CategoryVideo =>
  ({ id, title: id, story, status: "published", publishAt, youtubeId: `yt-${id}`, views });
const videos = [
  v("a", "why_shaped", "2026-12-01T10:00:00Z", 100),   // before the plan
  v("b", "why_shaped", "2026-12-10T10:00:00Z", 500),   // since the plan
  v("c", "map_experiment", "2026-12-10T12:00:00Z", 900),
  v("d", "gone", "2026-12-02T10:00:00Z", 50),
  v("e", "old_kind", "2026-11-30T10:00:00Z", 70),       // a category from before the plan, not in the catalog
];

test("a live category's Short since the plan is counted once, in the main table", () => {
  const c = buildCategories(doc, videos, now);
  const main = c.rows.find((r) => r.id === "why_shaped")!;
  assert.equal(main.published, 1);
  const old = c.old.find((r) => r.id === "why_shaped");
  assert.ok(old, "its Shorts from before the plan stay listed");
  assert.equal(old.published, 1);
  assert.equal(old.views, 100);
  const published = c.rows.reduce((a, r) => a + r.published, 0) + c.old.reduce((a, r) => a + r.published, 0);
  assert.equal(published, videos.length);
});

test("retired and pre-plan categories keep their all-time Shorts", () => {
  const c = buildCategories(doc, videos, now);
  assert.equal(c.old.find((r) => r.id === "gone")?.published, 1);
  assert.equal(c.old.find((r) => r.id === "old_kind")?.published, 1);
  assert.equal(c.totals.before, 3);
});
