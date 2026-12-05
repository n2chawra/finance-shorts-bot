/**
 * Textured territory highlight (study rule `textured-country-fill`, 2026-12-04, from "Spain's Strangest Borders"):
 * when a country or region is first named, a semi-transparent coloured pattern is laid inside its border and the
 * border's perimeter glows.
 */
import React, { useContext, useId } from "react";
import { EASE, shade } from "./kit";
import { useClock } from "./life";
import { MapCtx, country } from "./map";

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const prog = (t: number, a: number, d: number) => EASE(clamp01((t - a) / Math.max(1, d)));
/** 0 → 1 over 3 frames, back to 0 over 12: one pulse of light from frame `c`. */
const pulse = (t: number, c: number | undefined) => (c === undefined || t < c ? 0 : t < c + 3 ? (t - c) / 3 : Math.max(0, 1 - (t - c - 3) / 12));

/**
 * A textured territory highlight for a country or region when it is first named: a semi-transparent coloured pattern
 * (`pattern` "hatch" stripes, "dots" or "cross" hatching, `gap` px apart, at `angle`) overlaid inside its border
 * vector, over a faint tint, with a glowing stroke round its perimeter. From frame `at` the glowing border draws round
 * over `dur` frames while the pattern paints in from the middle; as the border closes the glow pulses once, then
 * breathes softly and the pattern drifts. `hit` pulses it again on a word, `out` fades it. Inside a `WorldMap` (or
 * `IndiaMap`) give the Natural Earth `name`; anywhere else give the outline as `d` (an SVG path in frame pixels).
 */
export const TexturedTerritory: React.FC<{
  name?: string; d?: string; detail?: "110m" | "50m"; color?: string; pattern?: "hatch" | "dots" | "cross"; gap?: number; angle?: number;
  opacity?: number; tint?: number; width?: number; at?: number; dur?: number; hit?: number; out?: number;
}> = ({ name, d: d0, detail = "50m", color = "#ff6a3d", pattern = "hatch", gap = 22, angle = 45, opacity = 0.6, tint = 0.2, width = 5, at = 0, dur = 20, hit, out }) => {
  const map = useContext(MapCtx);
  const { t } = useClock();
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const c = name && map ? country(name, detail) : undefined;
  const d = d0 ?? (c && map ? map.path(c) ?? undefined : undefined);
  if (!d || t < at) return null;
  const draw = prog(t, at, dur), fill = prog(t, at + dur * 0.15, dur);
  const fade = out === undefined ? 1 : 1 - prog(t, out, 8);
  if (fade <= 0) return null;
  const glow = 0.55 + 0.1 * Math.sin(t / 7) + 0.9 * pulse(t, at + dur) + 0.7 * pulse(t, hit);
  const [[x0, y0], [x1, y1]] = c && map ? map.path.bounds(c) : [[0, 0], [2000, 2000]];
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, R = Math.hypot(x1 - x0, y1 - y0) / 2 + 4;
  const drift = (t * 0.35) % gap, lw = gap * 0.3, light = shade(color, 0.55);
  const dash = draw < 1 ? `${draw} 1` : undefined;
  return (
    <g data-probe="skip" opacity={fade}>
      <defs>
        <pattern id={`tx${uid}`} patternUnits="userSpaceOnUse" width={gap} height={gap} patternTransform={`rotate(${angle}) translate(${drift} 0)`}>
          {pattern === "dots" ? <circle cx={gap / 2} cy={gap / 2} r={gap * 0.2} fill={color} />
            : <rect x={0} y={(gap - lw) / 2} width={gap} height={lw} fill={color} />}
          {pattern === "cross" ? <rect x={(gap - lw) / 2} y={0} width={lw} height={gap} fill={color} /> : null}
        </pattern>
        <clipPath id={`tc${uid}`}><circle cx={cx} cy={cy} r={R * fill} /></clipPath>
        <filter id={`tg${uid}`} x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation={width * 1.6} /></filter>
      </defs>
      <g clipPath={d0 ? undefined : `url(#tc${uid})`} opacity={d0 ? fill : 1}>
        <path d={d} fill={color} opacity={tint} />
        <path d={d} fill={`url(#tx${uid})`} opacity={opacity} />
      </g>
      <path d={d} fill="none" stroke={color} strokeWidth={width * 3.2} strokeLinejoin="round" opacity={Math.min(1, glow)} filter={`url(#tg${uid})`} pathLength={1} strokeDasharray={dash} />
      <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinejoin="round" strokeLinecap="round" pathLength={1} strokeDasharray={dash} />
      <path d={d} fill="none" stroke={light} strokeWidth={width * 0.4} strokeLinejoin="round" opacity={0.5 + 0.5 * Math.min(1, glow - 0.45)} pathLength={1} strokeDasharray={dash} />
      {draw < 1 ? <path d={d} fill="none" stroke="#fffbe6" strokeWidth={width * 2.2} strokeLinecap="round" pathLength={1} strokeDasharray="0.012 1" strokeDashoffset={-Math.max(0, draw - 0.012)} /> : null}
    </g>
  );
};
