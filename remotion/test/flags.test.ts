// The flag table (src/flat/flags.tsx, 2026-11-19) names countries as the map does, so `flag: "<name>"` on a
// map fill finds both its outline and its flag.
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { feature } from "topojson-client";
import world50 from "world-atlas/countries-50m.json";
import { HISTORIC_FLAGS, NATION_FLAGS, UNION_FLAGS, hasFlag } from "../src/flat/flags";

const keys = [...readFileSync(new URL("../src/flat/flags.tsx", import.meta.url), "utf8").matchAll(/^ {2}(?:"([^"]+)"|([A-Za-z]+)): /gm)].map((m) => m[1] ?? m[2]!);

describe("flags", () => {
  it("has a few dozen flags, each a Natural Earth country name", () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const topo = world50 as any;
    const names = new Set((feature(topo, topo.objects.countries) as unknown as { features: { properties: { name: string } }[] }).features.map((c) => c.properties.name));
    expect(keys.length).toBeGreaterThan(40);
    for (const k of keys) {
      // a historic state (the Soviet Union, for v-20261128-11's 1959 signers) and a union (the European Union, for
      // v-20261207-12) are not on today's map, nor is a nation inside a country (Wales, Scotland: v-20261223-12)
      expect(names.has(k), k).toBe(!HISTORIC_FLAGS.includes(k) && !UNION_FLAGS.includes(k) && !NATION_FLAGS.includes(k));
      expect(hasFlag(k)).toBe(true);
    }
    for (const k of [...HISTORIC_FLAGS, ...UNION_FLAGS, ...NATION_FLAGS]) expect(keys.includes(k), k).toBe(true);
    expect(hasFlag("Atlantis")).toBe(false);
  });
});
