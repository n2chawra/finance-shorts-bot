import { describe, expect, it } from "vitest";
import { splitNameBottom } from "../src/doc/splitLayout";
import { LONG_CAPTION_TOP } from "../src/fx/captionZone";

// doc-split-caption-band (L-20261127-31): a long video's split names and figures sit above the captions
describe("split names in a long video", () => {
  it("end above the captions band in 1920x1080", () => {
    const w = 1920, h = 1080;
    expect(h - splitNameBottom(w, h, h)).toBeLessThan(h * LONG_CAPTION_TOP);
  });
  it("keep the Short's layout", () => {
    expect(splitNameBottom(1080, 1920, 960)).toBeCloseTo(960 * 0.07);
  });
});
