// A wooden sign on a post for "What if Alaska and Russia were joined by land?" (the loop's pick-one signs).
import React from "react";
import { Block, INK, Limb, Txt } from "../../flat/kit";

/** A wooden sign on a post: a title and a big value (both ≥ 48 px), sliding up as `k` goes 0 → 1 */
export const Sign: React.FC<{ x: number; y: number; w: number; title: string; value: string; k: number; pulse?: number; tone?: string }> = ({ x, y, w, title, value, k, pulse = 0, tone = "#f4e6c4" }) => {
  if (k <= 0) return null;
  const s = 1 + 0.08 * pulse;
  const dy = (1 - Math.min(1, k)) * 60;
  return (
    <g opacity={Math.min(1, k * 2)} transform={`translate(${x} ${y + dy}) scale(${s}) translate(${-x} ${-y})`}>
      <Limb a={[x, y + 90]} b={[x, y + 230]} w={16} color="#6b4a2a" sw={4} />
      <Block x={x - w / 2} y={y - 100} w={w} h={200} fill={tone} r={16} />
      <Txt x={x} y={y - 48} size={48} fill="#6b4a2a">{title}</Txt>
      <Txt x={x} y={y + 30} size={84} fill={INK}>{value}</Txt>
    </g>
  );
};

export default Sign;
