/**
 * The map whip (study rule `map-whip-transition`, 2026-12-04, from "Spain's Strangest Borders"): when the camera moves
 * between distant places, it whips: a high speed horizontal pan with motion blur, and a quick ~15% zoom out and back in,
 * so the location cut reads as one fast move instead of a slide or a hard cut.
 */
import React, { useId } from "react";
import { Easing } from "remotion";
import { rng, useFrameSize } from "./kit";
import { useClock } from "./life";

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const WHIP = Easing.bezier(0.75, 0, 0.25, 1);

/** The whip's numbers at story frame `t` for a whip peaking at `at` over `dur` frames: `k` the camera's eased progress
 * 0 → 1 (slow, very fast through `at`, slow), `p` the raw progress, `bump` 0..1..0 (how fast it is going now). */
export function whip(t: number, at: number, dur = 14): { k: number; p: number; bump: number } {
  const p = clamp01((t - (at - dur / 2)) / Math.max(1, dur));
  return { k: WHIP(p), p, bump: Math.pow(Math.sin(Math.PI * p), 2) };
}

/**
 * A map whip transition: wraps the map (or two places) and, around frame `at` (a spoken word), pans it at high speed
 * horizontally with a horizontal motion blur and speed streaks, zooming out ~15% (`zoom`) and back in, so a camera
 * move between two distant regions reads as a whip. `children` may be a function of the whip's eased progress `k`:
 * drive the camera with it (`(k) => <WorldMap center={lerp(A, B, k)} …>`). With `cut`, the old place slides out and
 * the new slides in (`(k) => k < 0.5 ? A : B`), `pan` (a share of the frame width) setting how far. `dir` 1 pans to
 * the east (the picture moves left), -1 to the west; `strength` scales the blur and streaks. On a vintage `WorldMap`
 * (its relief and grain cover the frame only) pass `zoomOn="map"`: the picture is not shrunk, the function gets the
 * zoom as a second argument (`(k, z) => <WorldMap scale={S * z} …>`), so the map pulls out and back with no edge showing.
 */
export const MapWhip: React.FC<{
  at: number; dur?: number; dir?: 1 | -1; strength?: number; zoom?: number; zoomOn?: "group" | "map"; cut?: boolean; pan?: number; streaks?: boolean;
  children: React.ReactNode | ((k: number, z: number) => React.ReactNode);
}> = ({ at, dur = 14, dir = 1, strength = 1, zoom = 0.15, zoomOn = "group", cut = false, pan = 0.35, streaks = true, children }) => {
  const { w, h } = useFrameSize();
  const { t } = useClock();
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const { k, p, bump } = whip(t, at, dur);
  const blur = Math.min(60, 46 * strength * bump);
  const z = 1 - zoom * Math.sin(Math.PI * p), s = zoomOn === "map" ? 1 : z;
  // a cut: the old place rushes out against `dir`, the new one rushes in from the other side and settles
  const off = cut && p > 0 && p < 1 ? -dir * pan * w * (p < 0.5 ? WHIP(p * 2) : WHIP(p * 2 - 1) - 1) : 0;
  const body = typeof children === "function" ? (children as (k: number, z: number) => React.ReactNode)(k, z) : children;
  const r = rng(`whip${at}`);
  const lines = streaks && bump > 0.05 ? Array.from({ length: 9 }, () => ({ y: r() * h, l: 0.25 + r() * 0.45, o: 0.15 + r() * 0.25, x: r(), th: 3 + r() * 6 })) : [];
  return (
    <g>
      {blur > 0.4 ? (
        <defs>
          <filter id={`wb${uid}`} x="-20%" y="0" width="140%" height="100%" colorInterpolationFilters="sRGB">
            <feGaussianBlur stdDeviation={`${blur} 0`} />
          </filter>
        </defs>
      ) : null}
      <g transform={`translate(${w / 2 + off} ${h / 2}) scale(${s}) translate(${-w / 2} ${-h / 2})`} filter={blur > 0.4 ? `url(#wb${uid})` : undefined}>{body}</g>
      {lines.length ? (
        <g data-probe="skip" opacity={bump * strength}>
          {lines.map((ln, i) => {
            const len = ln.l * w, x0 = ((ln.x - dir * p * 1.6) % 1 + 1) % 1 * (w + len) - len;
            return <rect key={i} x={x0} y={ln.y} width={len} height={ln.th} rx={ln.th / 2} fill="#ffffff" opacity={ln.o} />;
          })}
        </g>
      ) : null}
    </g>
  );
};
