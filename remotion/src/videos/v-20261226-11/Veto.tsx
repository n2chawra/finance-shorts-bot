// France kept Britain out twice: Britain's envoy sails from Dover for Calais; on "kept" a NO stamp slams on Calais and
// the boat bumps, swings round and limps back; on "twice" it tries again and a second NO slams beside the first. Then
// the camera pulls out north-west, where a ? rises over the far north and a blank application flutters under it: the
// first to vote out never even asked.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { Char } from "../../flat/cast";
import { EraScene, On } from "./Atlas";
import { LOOKS, Ship } from "./props";

const DOVER: [number, number] = [-1.3, 50.42];   // off the English south coast, so the run across reads at this zoom
const CALAIS: [number, number] = [1.62, 50.92];

const Veto: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const k1 = m.at("kept", 20), tw = m.at("twice", 45);
  // two runs at Calais: out from Dover, bump on the word, turn and back; the second starts ~0.5 s before "twice"
  const run = (hit: number, start: number) => {
    const goIn = m.lerp([start, hit], [0, 1], (x) => x * (2 - x));
    const back = m.lerp([hit + 3, hit + 26], [0, 1]);
    const bump = m.t >= hit ? Math.sin((m.t - hit) / 2) * Math.exp(-(m.t - hit) / 6) : 0;
    return { u: 0.9 * goIn * (1 - back) - 0.04 * bump, flip: m.t >= hit + 6, rock: bump * 14, active: m.t >= start && m.t <= hit + 30 };
  };
  const r1 = run(k1, Math.max(0, k1 - 26));
  const r2 = run(tw, Math.max(k1 + 27, tw - 18));
  const r = r2.active ? r2 : r1;
  const u = Math.max(0, r.u);
  const at: [number, number] = [DOVER[0] + (CALAIS[0] - DOVER[0]) * u, DOVER[1] + (CALAIS[1] - DOVER[1]) * u];
  const boat = (
    <On ll={at} draw={(x, y) => (
      <Alive x={x} y={y} k={1} hit={r2.active ? tw : k1} seed="veto" idle={0.3}>
      <g transform={`rotate(${r.rock} ${x} ${y}) translate(${x} ${y}) scale(${r.flip ? -1 : 1} 1) translate(${-x} ${-y})`}>
        <Ship x={x} y={y} s={2.0} t={m.t} />
        <Char x={x - 40} y={y + 2} s={80} outfit="suit" face={m.t >= k1 ? "sad" : "neutral"} armR={[120, 40]} />
        <path d={`M${x - 40},${y + 6} l-18,-6 M${x - 40},${y + 4} l-34,10`} stroke="#f2fbfd" strokeWidth={4} opacity={u > 0.05 && u < 0.85 ? 0.9 : 0} />
      </g>
      </Alive>
    )} />
  );
  return <EraScene p={p} look={LOOKS.west} extra={boat} />;
};
export default Veto;
