import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

// owner, 2026-12-11 on L-20261211-11: "the end showing character from other channel which is wrong. dont show them."
describe("the end card", () => {
  const src = readFileSync(join(__dirname, "../src/scenes/stage.tsx"), "utf8");
  const end = src.slice(src.indexOf("export const EndScene"));
  it("draws none of the deleted finance channel's cast", () => {
    for (const who of ["rohan", "priya", "sharma", "<Sikka", "<Actor"]) expect(end).not.toContain(who);
  });
});
