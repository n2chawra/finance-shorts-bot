// Shared pieces of v-20261224-12 (the world sized by its people): the plane seen from above, from our long video L-20261216-11.
import React from "react";
import { INK } from "../../flat/kit";

export type LL = [number, number];

export const PlaneTop: React.FC<{ x: number; y: number; angle?: number; s?: number; color?: string }> = ({ x, y, angle = 0, s = 1, color = "#ffffff" }) => (
  <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${s})`}>
    <ellipse cx={-4} cy={10} rx={30} ry={8} fill={INK} opacity={0.2} />
    <path d="M 30 0 Q 26 -6 14 -5 L -26 -4 Q -30 0 -26 4 L 14 5 Q 26 6 30 0 Z" fill={color} stroke={INK} strokeWidth={3} />
    <path d="M 8 -4 L -2 -32 L -12 -32 L -8 -4 Z M 8 4 L -2 32 L -12 32 L -8 4 Z" fill={color} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
    <path d="M -20 -3 L -28 -14 L -32 -14 L -28 -3 Z M -20 3 L -28 14 L -32 14 L -28 3 Z" fill={color} stroke={INK} strokeWidth={2.5} />
    <circle cx={32} cy={0} r={3} fill="#d8323c" />
  </g>
);

/** Where a landing plane is: from off-frame high at `a` (approach) down to the strip at `l` (touch down), rolling on
 * to `stopX` by `st` (stop). Returns x, y, pitch and a bump for the touchdown bounce. */
export default { PlaneTop };
