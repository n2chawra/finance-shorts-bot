// From São Paulo a column of bandeirantes walks west along a trail across the faded line, past an empty fort, to CAPTIVES and gold.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { Char } from "../../flat/cast";
import { EraScene, On } from "./Atlas";
import { useAt } from "../../flat/map";
import { LOOKS, col, type LL } from "./props";

const TRAIL: LL[] = [[-46.6, -23.5], [-50.5, -22.0], [-54.0, -19.6], [-56.0, -16.5]];

/** Where along the trail (0 → 1) a walker is, in frame pixels. */
const Party: React.FC<{ k: number; t: number; hit: number; enter: number }> = ({ k, t, hit, enter }) => {
  const at = useAt();
  const P = TRAIL.map((q) => at(q)).filter(Boolean) as [number, number][];
  if (P.length < 2) return null;
  const seg = P.slice(1).map((q, i) => Math.hypot(q[0] - P[i]![0], q[1] - P[i]![1]));
  const total = seg.reduce((a, b) => a + b, 0);
  const pos = (kk: number): [number, number] => {
    let left = total * Math.max(0, Math.min(1, kk));
    for (let i = 0; i < seg.length; i++) {
      if (left <= seg[i]! || i === seg.length - 1) {
        const v = Math.min(1, left / (seg[i]! || 1));
        return [P[i]![0] + (P[i + 1]![0] - P[i]![0]) * v, P[i]![1] + (P[i + 1]![1] - P[i]![1]) * v];
      }
      left -= seg[i]!;
    }
    return P[0]!;
  };
  return (
    <g>
      {[2, 1, 0].map((j) => {
        const [x, y] = pos(Math.max(0, k - j * 0.09));
        const step = Math.abs(Math.sin(t / 4 + j * 1.3));
        return (
          <Alive key={j} x={x} y={y} enter={enter + j * 4} hit={hit + j * 3} seed={`bd${j}`} shadow={60}>
            <Char x={x} y={y - step * 10} s={j === 0 ? 120 : 108} outfit="shirt" top={col(j === 1 ? "brown" : "olive")} face={j === 0 ? "grin" : "neutral"} blink
              armL={[30 + 25 * Math.sin(t / 4 + j), 20]} armR={j === 0 ? [150, 30] : [-20 - 25 * Math.sin(t / 4 + j), 20]} look={[-1, 0]} />
          </Alive>
        );
      })}
    </g>
  );
};

const West: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const go = m.at("bandeirantes", 40), walk = m.at("pushed", go + 10);
  const k = 0.04 + 0.96 * m.lerp([walk, walk + 75], [0, 1]);
  return <EraScene p={p} look={LOOKS.west} extra={m.t >= go ? <Party k={m.t >= walk ? k : 0.0} t={m.t} hit={m.at("hunting", walk + 30)} enter={go} /> : null} />;
};
export default West;
