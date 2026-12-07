// A snowy Andes peak standing up on the map with `k`.
import React from "react";
import { INK } from "../../flat/kit";

export const Peak: React.FC<{ x: number; y: number; s: number; k?: number }> = ({ x, y, s, k = 1 }) => {
  if (k <= 0) return null;
  const q = Math.min(1.1, k);
  return (
    <g transform={`translate(${x} ${y}) scale(1 ${q}) translate(${-x} ${-y})`}>
      <path d={`M${x - s},${y} L${x},${y - s * 1.2} L${x + s},${y} Z`} fill="#8d7a68" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <path d={`M${x - s * 0.38},${y - s * 0.75} L${x},${y - s * 1.2} L${x + s * 0.38},${y - s * 0.75} L${x + s * 0.15},${y - s * 0.65} L${x},${y - s * 0.8} L${x - s * 0.15},${y - s * 0.65} Z`} fill="#ffffff" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
    </g>
  );
};
export default Peak;
