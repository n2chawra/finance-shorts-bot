import { describe, expect, it, vi } from "vitest";

// the kit loads Poppins from the bundle's public folder, which a node test has no server for
vi.mock("../src/design/fonts", () => ({ FONT: "Poppins" }));
import { nibAt, reach, sheetGrid } from "../src/flat/mapmaker";
import { whip } from "../src/flat/whip";

// Char's own hand formula (cast.tsx): shoulder at (x + 0.2 s side, y - 1.66 s), upper 0.4 s, fore 0.38 s
const hand = (x: number, y: number, s: number, [a1, a2]: [number, number]) => {
  const d = (deg: number) => [Math.sin((deg * Math.PI) / 180), Math.cos((deg * Math.PI) / 180)] as const;
  const sh = [x + 0.2 * s, y - 1.66 * s];
  return [sh[0]! + d(a1)[0] * 0.4 * s + d(a2)[0] * 0.38 * s, sh[1]! + d(a1)[1] * 0.4 * s + d(a2)[1] * 0.38 * s];
};

describe("MapMaker helpers", () => {
  it("reach puts a Char's hand on a reachable target", () => {
    const t: [number, number] = [520, 950];
    const [hx, hy] = hand(330, 1560, 360, reach(330, 1560, 360, t));
    expect(hx).toBeCloseTo(t[0], 1); expect(hy).toBeCloseTo(t[1], 1);
  });
  it("the nib rides the stroke being drawn and rests lifted before it", () => {
    const lines = [{ pts: [[0, 0], [100, 0]] as [number, number][], at: 10, dur: 10 }];
    expect(nibAt(lines, 0, 400, 300).drawing).toBe(false);
    const mid = nibAt(lines, 15, 400, 300);
    expect(mid.drawing).toBe(true); expect(mid.x).toBeGreaterThan(0); expect(mid.x).toBeLessThan(100);
    expect(nibAt(lines, 20, 400, 300).x).toBeCloseTo(100, 3);
  });
  it("a grid alternates direction so the quill only hops", () => {
    const g = sheetGrid(400, 300, { at: 0, cols: 2, rows: 1 });
    expect(g[0]!.pts![0]![1]).toBeLessThan(g[1]!.pts![0]![1]);
    expect(g[1]!.at - g[0]!.at).toBeGreaterThan(g[0]!.dur!);
  });
  it("the whip is fastest at its word and done after it", () => {
    expect(whip(30, 30, 14).bump).toBeCloseTo(1, 5);
    expect(whip(40, 30, 14).k).toBe(1);
    expect(whip(20, 30, 14).k).toBe(0);
  });
});
