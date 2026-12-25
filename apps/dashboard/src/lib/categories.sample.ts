import { buildCategories, type Categories } from "./categories";

/** Sample data for running the dashboard without a database: a geography-like fixed mix. */
export async function getCategories(): Promise<Categories> {
  return buildCategories({
    strict: { since: "2026-12-21", final: "2026-12-21" },
    formats: [
      { id: "maps_through_time", name: "How a map changed over time (year slider)", mix: 5 },
      { id: "what_if_world", name: "What if: a world that changed (one rule changes the whole world)", mix: 4 },
      { id: "map_experiment", name: "Map experiments: can countries ___?", mix: 3 },
      { id: "every_continent", name: "The biggest/most ___ of every continent (superlatives on a map)", mix: 1 },
      { id: "flag_lookalikes", name: "Flags: lookalikes, hidden meanings, flags that changed", mix: 1, group: "trial" },
      { id: "shape_play", name: "Shape play: what a country's outline does", mix: 0 },
    ],
  }, null);
}
