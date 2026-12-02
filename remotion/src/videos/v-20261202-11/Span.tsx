// The Nanay bridge drawn across the river between its two banks: pillars rising one by one with `pillars`, the deck laid
// across with `deck`, lampposts along it; `trees` grows a wall of jungle at its north end.
import React from "react";
import { Ball, INK, Limb } from "../../flat/kit";
import { useAt } from "../../flat/map";
import { BRIDGE } from "./props";

export const Span: React.FC<{ pillars: number; deck: number; lamps?: number; t: number }> = ({ pillars, deck, lamps = 0, t }) => {
  const at = useAt();
  const a = at(BRIDGE[0]), b = at(BRIDGE[1]);
  if (!a || !b) return null;
  const n = 7;
  const pts = Array.from({ length: n }, (_, i) => [a[0] + ((b[0] - a[0]) * (i + 0.5)) / n, a[1] + ((b[1] - a[1]) * (i + 0.5)) / n] as [number, number]);
  const dk = Math.min(1, deck);
  const e: [number, number] = [a[0] + (b[0] - a[0]) * dk, a[1] + (b[1] - a[1]) * dk];
  return (
    <g>
      {pts.map((q, i) => {
        const k = Math.max(0, Math.min(1, pillars * n - i));
        if (k <= 0) return null;
        return <rect key={i} x={q[0] - 14} y={q[1] - 50 * k + 30} width={28} height={50 * k} fill="#c4bfb4" stroke={INK} strokeWidth={4} />;
      })}
      {dk > 0 ? (
        <g>
          <Limb a={a} b={e} w={34} color="#9aa0ad" sw={5} />
          <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} stroke="#f4efe0" strokeWidth={4} strokeDasharray="18 14" />
        </g>
      ) : null}
      {lamps > 0 ? pts.filter((_, i) => i % 2 === 0).map((q, i) => (
        <g key={i} opacity={Math.min(1, lamps * 3 - i * 0.5)}>
          <Limb a={[q[0] + 22, q[1] - 4]} b={[q[0] + 22, q[1] - 70]} w={6} color="#55585f" sw={2} />
          <Ball x={q[0] + 22} y={q[1] - 74} r={9} fill="#ffe08a" sw={2} shadow={false} />
        </g>
      )) : null}
      <circle cx={e[0]} cy={e[1]} r={0.001 + 0 * t} fill="none" />
    </g>
  );
};
export default Span;
