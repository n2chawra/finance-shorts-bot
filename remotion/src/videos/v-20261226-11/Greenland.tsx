// Not even close: the camera sweeps north-west to huge Greenland, still blue; on "voted" the FIRST VOTED OUT sign flips
// to GREENLAND, on "out" a red arrow pushes away from Europe and on "left" its blue drains to white ice as the slider
// spins back to the year; then a fishing boat works the south-west coast and a cod leaps out of the sea on "over":
// the fish it left over. A Greenlander on the east coast cheers the vote.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion, INK } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { Char } from "../../flat/cast";
import { EraScene, On } from "./Atlas";
import { LOOKS, Ship } from "./props";

const Cod: React.FC<{ x: number; y: number; a: number }> = ({ x, y, a }) => (
  <g transform={`translate(${x} ${y}) rotate(${a})`}>
    <path d="M-46,0 Q-10,-24 30,-6 L52,-20 L46,0 L52,20 L30,6 Q-10,24 -46,0 Z" fill="#9db7a8" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <circle cx={-28} cy={-4} r={4} fill={INK} />
    <path d="M-6,-14 q8,14 0,28" fill="none" stroke={INK} strokeWidth={3} />
  </g>
);

const Greenland: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const v = m.at("voted", 60), fi = m.at("fish", 150), ov = m.at("over", fi - 10);
  // the fishing boat: sails up the coast from just before "over" to the end of the beat
  const sail = m.lerp([ov - 20, m.end], [0, 1], (x) => x);
  const boatAt: [number, number] = [-52.5 + 2.2 * sail, 62.2 + 1.2 * sail];
  const boat = m.t >= ov - 20 ? (
    <On ll={boatAt} draw={(x, y) => (
      <Alive x={x} y={y} k={m.pop(ov - 20)} hit={fi} seed="boat" idle={0.4}>
        <Ship x={x} y={y} s={1.3} t={m.t} />
        <path d={`M${x - 70},${y + 20} q-30,8 -70,2`} fill="none" stroke="#eef8fa" strokeWidth={5} strokeLinecap="round" opacity={0.8} />
      </Alive>
    )} />
  ) : null;
  // a cod leaps on an arc beside the boat on "over" and splashes back
  const lp = m.lerp([ov, ov + 22], [0, 1], (x) => x);
  const cod = lp > 0 && lp < 1 ? (
    <On ll={[boatAt[0] + 1.8, boatAt[1] - 0.6]} draw={(x, y) => (
      <g>
        <Cod x={x + lp * 120} y={y - Math.sin(Math.PI * lp) * 170} a={-50 + lp * 100} />
        {lp > 0.85 ? <ellipse cx={x + 120} cy={y + 6} rx={40 * (lp - 0.85) * 8} ry={10} fill="none" stroke="#eef8fa" strokeWidth={5} /> : null}
      </g>
    )} />
  ) : null;
  const who = (
    <On ll={[-27.0, 68.6]} draw={(x, y) => (
      <Alive x={x} y={y} k={m.pop(m.at("greenland", 40) + 6)} hit={v} seed="greenland" shadow={50}>
        <Char x={x} y={y + m.wave(64, 3)} s={105} outfit="tee" face={m.t >= v ? "happy" : "neutral"} look={[-1, 0]} armR={[150 * m.lerp([v - 2, v + 10], [0.3, 1]), 120]} />
      </Alive>
    )} />
  );
  return <EraScene p={p} look={LOOKS.return} extra={<g>{boat}{cod}{who}</g>} />;
};
export default Greenland;
