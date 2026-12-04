import assert from "node:assert/strict";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import { buildChallenger, kitCatalog, mergeRules, studiedRulesMarkdown, toRules, type Rule } from "../lib/apply.ts";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const GEO = "geography-maps-geopolitical-mysteries";
const TECH = "how-tech-and-ai-actually-work-chips-ai-p";
const study = (id: string) => ({ id, youtubeId: `yt-${id}`, title: `Video ${id}` });

test("kitCatalog reads the geography channel's flat kit", () => {
  const c = kitCatalog(ROOT, GEO);
  assert.equal(c.kit, "flat");
  assert.ok(c.pieces.length > 0);
  assert.ok(c.pieces.includes("MapRoute"));
  assert.ok(c.abilities.includes("camera push"));
});

test("kitCatalog reads the tech channel's three kit", () => {
  const c = kitCatalog(ROOT, TECH);
  assert.equal(c.kit, "three");
  assert.deepEqual(c.kits, ["three"]);
  assert.ok(c.pieces.length > 0);
});

test("toRules maps a distinctive word to a piece and leaves the unmatchable as lack", () => {
  const c = kitCatalog(ROOT, GEO);
  const rules = toRules(study("s1"), {
    techniques: [
      { id: "route-draw", name: "Animated route", when: "a journey is named", how: "draw the route line across the sea", area: "map", seenAt: [] },
      { id: "liquid-morph", name: "Xylophonic quasar", when: "any beat", how: "zorbify the glimmerwave", area: "map", seenAt: [] },
    ],
    whyItWorks: [],
  } as never, c, "2026-12-04T00:00:00Z");
  const route = rules.find((r) => r.id === "route-draw")!;
  assert.ok(route.kit.have.includes("MapRoute"));
  assert.equal(route.kit.lack, null);
  const none = rules.find((r) => r.id === "liquid-morph")!;
  assert.deepEqual(none.kit.have, []);
  assert.ok(none.kit.lack && none.kit.lack.includes("remotion/src/flat/"));
});

const rule = (id: string, studyId: string, at = "2026-12-01T00:00:00Z", lack: string | null = null): Rule => ({
  id, name: id, when: "always", how: `do ${id}`, area: "camera",
  from: [{ studyId, youtubeId: `yt-${studyId}`, title: null, at }], kit: { have: lack ? [] : ["camera push"], lack },
});

test("mergeRules adds studies to the same id, ranks repeats first and caps at 20", () => {
  const existing = Array.from({ length: 25 }, (_, i) => rule(`r${i}`, "a"));
  const merged = mergeRules(existing, [rule("r7", "b", "2026-12-02T00:00:00Z")]);
  assert.equal(merged.length, 20);
  assert.equal(merged[0]!.id, "r7");
  assert.equal(merged[0]!.from.length, 2);
  // the same study again doesn't add twice
  assert.equal(mergeRules(merged, [rule("r7", "b")])[0]!.from.length, 2);
});

test("buildChallenger skips ids already in challengers or history", () => {
  const rules = [rule("x", "a", undefined, "build x"), rule("y", "a", undefined, "build y"), rule("z", "a", undefined, "build z")];
  const c = buildChallenger(rules, { challengers: [{ id: "study-x" }], history: [{ id: "study-y" }] }, "2026-12-04");
  assert.equal(c?.id, "study-z");
  assert.equal(c?.build, "build z");
  assert.equal(buildChallenger(rules, { challengers: [{ id: "study-x" }, { id: "study-y" }, { id: "study-z" }] }, "2026-12-04"), null);
});

test("studiedRulesMarkdown lists the rule under the never-copy header", () => {
  const md = studiedRulesMarkdown([rule("push-in", "a")], []);
  assert.ok(md.includes("# Studied: rules from videos the owner picked"));
  assert.ok(md.includes("never their words, characters, art"));
  assert.ok(md.includes("**R-push-in**"));
  assert.ok(md.includes("Our kit: camera push"));
});
