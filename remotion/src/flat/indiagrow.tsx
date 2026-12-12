// IndiaGrow: today's India swelling to show how big something was (owner, 2026-12-12, on v-20261212-62: "rather than
// [a] line, increase India's map to show how big Maurya was; feels more engaging and loved by Indians").
import React from "react";
import { WorldMap } from "./map";
import { IndiaOutline } from "./india";

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const CENTER: [number, number] = [80.5, 22.5];   // the middle of India's official outline, as MiniIndia frames it

const Sheet: React.FC<{ x: number; y: number; w: number; fill: string; lines: boolean }> = ({ x, y, w, fill, lines }) => (
  <g transform={`translate(${x - w / 2} ${y - w / 2})`}>
    <WorldMap w={w} h={w} kind="flat" center={CENTER} scale={w * 1.75} only={[]} sea="none" land="none">
      <IndiaOutline sheet={fill} lines={lines} />
    </WorldMap>
  </g>
);

/** Today's India grows to show how big something was: India's official outline (state lines and all) drawn `size` px
 * wide around screen (x, y), and behind it a second copy of the same official outline swelling until its AREA is
 * `ratio` times India's (its width √ratio times), as `grow` goes 0 -> 1 on a spoken word. Use it, instead of bars,
 * whenever a line compares an empire, kingdom, region or old map with today's India ("how big was the Maurya empire
 * next to today's India"): the size is felt on India's own map. A faint ghost outline shows the target size first
 * (`ghost`, 0 -> 1), the grown copy is `fill` (ochre), it pulses when it lands, and today's
 * India stays on top in `today`. `ratio` is a computed number from params (an @result, e.g. the area over India's),
 * never typed; the figure itself goes on a sign from params.fig. Pick `size` so size × √ratio fits the frame. */
export const IndiaGrow: React.FC<{
  x: number; y: number; size: number; ratio: number; grow: number;
  ghost?: number; fill?: string; today?: string; k?: number; t?: number;
}> = ({ x, y, size, ratio, grow, ghost = 1, fill = "#c9822b", today = "#f08a3c", k = 1, t = 0 }) => {
  if (k <= 0) return null;
  const r = Math.max(0.05, Number.isFinite(ratio) ? ratio : 1);
  const g = clamp(grow);
  const eased = 1 - Math.pow(1 - g, 3);
  const area = 1 + (r - 1) * eased;                 // the copy's area over India's, 1 -> ratio
  const big = size * Math.sqrt(Math.max(0.05, area));
  const target = size * Math.sqrt(r);
  const landed = g >= 0.98 ? Math.max(0, 1 - (t % 40) / 40) : 0;   // a soft pulse once it reaches the target
  return (
    <g opacity={clamp(k * 2)}>
      {ghost > 0 ? (
        <g opacity={0.55 * clamp(ghost) * (1 - eased * 0.6)}>
          <Sheet x={x} y={y} w={target} fill="none" lines={false} />
        </g>
      ) : null}
      {g > 0 ? (
        <g>
          <g opacity={0.9}><Sheet x={x} y={y} w={big} fill={fill} lines={false} /></g>
          {landed > 0 ? <g opacity={landed * 0.5}><Sheet x={x} y={y} w={big * (1 + 0.04 * (1 - landed))} fill="#ffd84a" lines={false} /></g> : null}
        </g>
      ) : null}
      <Sheet x={x} y={y} w={size} fill={today} lines />
    </g>
  );
};
