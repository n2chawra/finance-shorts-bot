/** The flat camera's limits (no fonts or React here, so tests can import it). */

/** The camera's closest push (owner, 2026-11-16, on the GTA Short: "Camera kinda looks zoom in. Zoom out a
 * little bit so that all things comes in picture"). Its shots pushed to 1.5-1.75x and cut the TV, the
 * rider, the queue and the signs at the edges; QA's top failure (things cut at the edge) had hit 30
 * videos in 14 days. A close-up is drawn big in the place, not reached by zooming past this. */
export const MAX_ZOOM = 1.3;
/** The first video the ceiling applies to: published videos re-render exactly as they were. */
export const MAX_ZOOM_SINCE = 20261117;

/** The zoom ceiling for a video, read from its id (v-YYYYMMDD-NN, L-YYYYMMDD-NN); none for older ones. */
export function maxZoomFor(id: string): number {
  const d = id.match(/^[A-Za-z]+-(\d{8})-/);
  return d && Number(d[1]) >= MAX_ZOOM_SINCE ? MAX_ZOOM : Infinity;
}

/** Map labels keep themselves inside the frame (2026-12-24): a country or realm name the camera cut at the edge
 * ('NOVA SCOTIA', 'PRUSSIA', 'SOVIET UNION': the geography channel's top render failure, 6 Shorts in 3 days) slides
 * in just far enough to be read whole. From this video on; published videos re-render exactly as they were. */
export const KEEP_IN_SINCE = 20261225;
export const KEEP_IN_MARGIN = 24;

/** Whether a video's map labels keep themselves in the frame, read from its id. */
export function keepInFor(id: string): boolean {
  const d = id.match(/^[A-Za-z]+-(\d{8})-/);
  return !!d && Number(d[1]) >= KEEP_IN_SINCE;
}

/** The shift (in screen px) that brings a box centred at (x, y), `hw` x `hh` half-size on screen, inside a w x h frame
 * with a margin: none when it already fits or lies wholly off the frame (nobody sees it; the layout gate skips it). */
export function keepInShift(x: number, y: number, hw: number, hh: number, w: number, h: number, margin = KEEP_IN_MARGIN): [number, number] {
  if (x + hw <= 0 || x - hw >= w || y + hh <= 0 || y - hh >= h) return [0, 0];
  const axis = (c: number, half: number, size: number) => {
    if (2 * (half + margin) >= size) return size / 2 - c;          // wider than the frame: centre it
    if (c - half < margin) return margin - (c - half);
    if (c + half > size - margin) return size - margin - (c + half);
    return 0;
  };
  // only the top edge and the sides: the bottom zone is the layout gate's own rule, a label there is moved by the director
  const dy = y - hh < margin ? margin - (y - hh) : 0;
  return [axis(x, hw, w), dy];
}
