import { buildCategories, parseCategoriesDoc, type Categories, type CategoryVideo } from "./categories";

const DAY = 86_400_000;

/** Sample data for running the dashboard without a database: a geography-like mix a week into the plan. */
export async function getCategories(): Promise<Categories> {
  const now = Date.now();
  const at = (daysAgo: number) => new Date(now - daysAgo * DAY).toISOString();
  const since = new Date(now - 12 * DAY + 5.5 * 3_600_000).toISOString().slice(0, 10);
  const plan: [string, number[]][] = [
    ["why_shaped", [1400, 980, 3600, 1210, 1500, 1100, 1320]], ["your_country", [2200, 1800, 2600, 1900, 2100, 2400]],
    ["shape_play", [640, 820, 590, 700, 610, 680]], ["what_if_world", [1100, 900]], ["war_contested", [1700]],
    ["map_experiment", [450, 380, 520]],
  ];
  const videos: CategoryVideo[] = [];
  let n = 0;
  for (const [story, views] of plan) {
    views.forEach((v, i) => videos.push({ id: `v-sample-${++n}`, title: `${story.replace(/_/g, " ")} Short ${i + 1}`, story, status: "published", publishAt: at(11 - i), youtubeId: "x", views: v }));
    videos.push({ id: `v-sample-${++n}`, title: `${story.replace(/_/g, " ")} next`, story, status: "queued", publishAt: null, youtubeId: null, views: null });
  }
  for (let i = 0; i < 12; i++) videos.push({ id: `v-old-${i}`, title: `Old ranking Short ${i}`, story: i % 3 ? "ranking_map" : "place_resources", status: "published", publishAt: at(20 + i), youtubeId: "x", views: 900 + 40 * i });
  const f = (verdict: string, n: number, medianViews: number | null, breakouts = 0, why = "") => ({ name: null, n, medianViews, medianStayed: 0.6, medianVsSimilar: 0.6, sharesPer1k: 0.3, breakouts, verdict, why });
  const doc = parseCategoriesDoc({
    generatedAt: at(0.3), since, mixSince: since, minN: 6, minAgeDays: 7, breakout: 3000,
    rules: { keep: "any breakout, or median views >= 1.5x baseline …", kill: "no breakout and median views <= baseline …", extend: "otherwise: 6 more Shorts" },
    baseline: { n: 31, medianViews: 1077, medianStayed: 0.583 },
    formats: {
      why_shaped: f("keep", 6, 1355, 1, "1 breakout(s) at 3,000+ views"), your_country: f("keep", 6, 2150, 0, "median views 2,150 >= 1.5x the baseline's 1,077"),
      shape_play: f("kill", 6, 655, 0, "no breakout, median views 655 <= baseline 1,077"), what_if_world: f("pending", 2, 1000, 0, "2 of 6 Shorts at 7+ days"),
      war_contested: f("pending", 1, 1700, 0, "1 of 6 Shorts at 7+ days"), map_experiment: f("pending", 3, 450, 0, "3 of 6 Shorts at 7+ days"),
    },
    catalog: [
      { id: "why_shaped", name: "Why a place is shaped like that", mix: 3, group: null, tier: "core" },
      { id: "your_country", name: "Every country on one map: find yours", mix: 3, group: null, tier: "core" },
      { id: "shape_play", name: "Shape play: what a country's outline does", mix: 2, group: null, tier: "core" },
      { id: "what_if_world", name: "What if: a world that changed", mix: 2, group: null, tier: "core" },
      { id: "war_contested", name: "Why this place is fought over", mix: 1, group: "war", tier: "test" },
      { id: "map_experiment", name: "Map experiments: can countries ___?", mix: 1, group: null, tier: "core" },
      { id: "flag_lookalikes", name: "Flags: lookalikes and hidden meanings", mix: 0, group: "trial", tier: "trial" },
      { id: "ranking_map", name: "Rankings and comparisons on a map", mix: null, retired: true, retiredWhy: "Replaced by the category plan" },
      { id: "place_resources", name: "A place and what makes it rich or poor", mix: null, retired: true, retiredWhy: "Replaced by the category plan" },
    ],
    due: [
      { id: "what_if_world", mix: 2, count: 1, deficit: 1, blocked: false, why: "" }, { id: "why_shaped", mix: 3, count: 2, deficit: 1, blocked: false, why: "" },
      { id: "war_contested", mix: 1, count: 0, deficit: 1, blocked: false, why: "" }, { id: "flag_lookalikes", mix: 0, count: 0, deficit: 0, blocked: false, why: "" },
      { id: "your_country", mix: 3, count: 3, deficit: 0, blocked: true, why: "told 3 of the last 14 Shorts (quota 3)" },
      { id: "map_experiment", mix: 1, count: 1, deficit: 0, blocked: true, why: "early stop: its first 3 Shorts …" },
    ],
    earlyStops: { map_experiment: "early stop: its first 3 Shorts since the plan all stayed under 700 views at 48 h (450, 380, 520)" },
  });
  return buildCategories(doc, videos, now);
}
