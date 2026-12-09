// Study-rule piece for the flat kit (2026-12-09, the geography study of "Spain's Strangest Borders"): a spoken
// count. Figures come in from params.fig (Python's), never typed here.
import React from "react";
import { countState } from "../three/studied2Geo";
import { Glow, Txt } from "./kit";
import { useClock } from "./life";

/** Spoken count increment: a bold counter in the middle of the frame that steps up as the narration lists or
 * totals things ("one neighbour… two… three"): on each spoken word in `hits` (frames) it shows the next figure of
 * `values` (from params.fig: "1", "2", "3", or "4 countries") and punches up to 1.2x, settling back in 8 frames.
 * Pair each hit with the thing counted appearing on the map (a pin, a country lighting). `label` is a small line
 * under it; nothing shows before the first hit unless `from` is given. */
export const CountPop: React.FC<{ x: number; y: number; size: number; values: string[]; hits: number[]; from?: string; label?: string; color?: string; stroke?: string }> = ({
  x, y, size, values, hits, from, label, color = "#ffffff", stroke = "#1b1b24",
}) => {
  const { t } = useClock();
  const { shown, scale } = countState(t, hits);
  const value = shown > 0 ? values[Math.min(shown, values.length) - 1] : from;
  if (value === undefined) return null;
  const flash = scale - 1;
  return (
    <g transform={`translate(${x} ${y}) scale(${scale}) translate(${-x} ${-y})`}>
      <Glow x={x} y={y} r={size * 1.1} color={color} o={0.18 + flash * 2} />
      <Txt x={x} y={y} size={size} fill={color} stroke={stroke} weight={800}>{value}</Txt>
      {label ? <Txt x={x} y={y + size * 0.75} size={Math.max(44, size * 0.32)} fill={color} stroke={stroke} weight={700}>{label}</Txt> : null}
    </g>
  );
};
