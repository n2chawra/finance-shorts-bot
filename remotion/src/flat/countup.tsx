// Study-rule piece for the flat kit (2026-12-17, the geography study of "Why the USA Is Almost Impossible to
// Invade", rule `rapid-number-countup`): a big figure that counts up fast and lands on the spoken word. The figure
// comes in from params.fig (Python's string); the numbers in between are that figure scaled by code (rollText).
import React, { useId } from "react";
import { EASE, Glow, INK, Txt } from "./kit";
import { landPunch, rollK, rollText } from "./countupGeo";
import { useClock } from "./life";
import { fitLine } from "../design/fit";

export { landPunch, rollK } from "./countupGeo";

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

/** Graphic metric count-up: when the narration states a precise large quantity ("4,000 kilometres of coast",
 * "330 million people"), a big bold figure counts up rapidly from zero at `x`,`y` and lands exactly on the spoken
 * word that says it (`land`, that word's frame; the count starts at `start`, by default 24 frames earlier), then
 * punches to 1.15x with a glow flash and holds. `fig` is the final figure from params.fig with its words ("4,000
 * km", "330 million"): only its number rolls, the unit and the grouping stay. Ghost copies trail it while it rolls.
 * `label` is a small line under it (what it counts), `out` fades it; the figure shrinks to fit `maxW` (820 px). One per Short at most, for the story's one
 * big quantity; keep it above the captions' band and pair it with the thing counted on the map. */
export const CountUpBig: React.FC<{
  x: number; y: number; fig: string; land: number; start?: number; size?: number; label?: string;
  color?: string; stroke?: string; glow?: string; out?: number;
  maxW?: number;
}> = ({ x, y, fig, land, start, size: want = 190, maxW = 820, label, color = "#ffffff", stroke = INK, glow = "#ffd84a", out }) => {
  const { t } = useClock();
  // the final figure sets the size (bold, with the stroke), clear of the right-edge buttons; never under 44 px
  const size = Math.max(44, fitLine(fig, want * 1.08, maxW) / 1.08);
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const from = start ?? land - 24;
  if (t < from) return null;
  const fade = out === undefined ? 1 : 1 - EASE(clamp01((t - out) / 8));
  if (fade <= 0) return null;
  const k = rollK(t, from, land);
  const rolling = k < 1;
  const shown = rollText(fig, k);
  const s = landPunch(t, land);
  const flash = (s - 1) / 0.15;
  const enter = EASE(clamp01((t - from) / 5));
  return (
    <g opacity={fade * enter}>
      <defs><filter id={`cu${uid}`} x="-20%" y="-40%" width="140%" height="180%"><feGaussianBlur stdDeviation={`0 ${size * 0.05}`} /></filter></defs>
      <Glow x={x} y={y} r={size * 1.3} color={glow} o={0.15 + 0.45 * flash} />
      {rolling ? [0.3, 0.15].map((o, i) => (
        <g key={i} opacity={o} filter={`url(#cu${uid})`} data-probe="skip">
          <text x={x} y={y + (i + 1) * size * 0.16} fontFamily="Poppins" fontWeight={900} fontSize={size} fill={color} textAnchor="middle" dominantBaseline="central">{rollText(fig, Math.max(0, k - 0.06 * (i + 1)))}</text>
        </g>
      )) : null}
      <g transform={`translate(${x} ${y}) scale(${s}) translate(${-x} ${-y})`}>
        <Txt x={x} y={y} size={size} fill={color} stroke={stroke} weight={900}>{shown}</Txt>
      </g>
      {label ? <g opacity={EASE(clamp01((t - land) / 6))}><Txt x={x} y={y + size * 0.72} size={Math.max(48, size * 0.28)} fill={color} stroke={stroke} weight={700}>{label}</Txt></g> : null}
    </g>
  );
};
