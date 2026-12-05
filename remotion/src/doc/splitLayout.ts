import { LONG_CAPTION_TOP } from "../fx/captionZone";

/** Where a split side's name and figure end, measured from the panel's bottom: in a long (landscape) video
 * above the captions band, so the captions never land between the two figures (L-20261127-31,
 * doc-split-caption-band). A Short keeps its own layout. */
export function splitNameBottom(w: number, h: number, ph: number): number {
  if (h > w) return ph * 0.07;
  return Math.max(ph * 0.07, h * (1 - LONG_CAPTION_TOP) + 24 * (Math.min(w, h) / 1080));
}
