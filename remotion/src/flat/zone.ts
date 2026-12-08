/**
 * Where a map piece may put a card, a pill or a badge, by frame (2026-12-08, long videos on the geography channel).
 * A Short keeps its labels 50 px from the left, 110 px from the right (YouTube's buttons), 140 px from the top and
 * above the captions' box (340 px from the bottom edge): the numbers the Short pieces always used, unchanged. A long
 * video (1920 × 1080) has no buttons over it and its captions start at `LONG_CAPTION_TOP` of the height, so the
 * same pieces may use the whole width and come down to just above the captions.
 */
import { LONG_CAPTION_TOP } from "../fx/captionZone";

export type Zone = { minX: number; maxX: number; minY: number; maxY: number };

export function labelZone(w: number, h: number): Zone {
  if (h > w) return { minX: 50, maxX: w - 110, minY: 140, maxY: h - 340 };
  return { minX: 50, maxX: w - 50, minY: 50, maxY: Math.round(h * LONG_CAPTION_TOP) - 14 };
}
