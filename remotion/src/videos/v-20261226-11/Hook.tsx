// Britain wasn't the first out: frame 0 has Britain already torn off its spot, grey, drifting west into the Atlantic as
// the biggest thing on screen, its home a dashed hole on the map, over the blue union and an empty FIRST OUT sign. On
// "Britain" the island swings like a loose raft; on "first" a NOT FIRST stamp slams onto it and rides with it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Alive, Stamp } from "../../flat/life";
import { Char } from "../../flat/cast";
import { Slide } from "../../flat/map";
import { EraScene, Hole, On } from "./Atlas";
import { LOOKS } from "./props";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const d = m.lerp([0, m.end], [0, 1], (x) => x);
  const b = m.at("britain", 14), f = m.at("first", 34);
  // a raft on a swell: a slow roll, and on "Britain" one big swing that overshoots and settles
  const kick = m.t >= b ? Math.sin((m.t - b) / 4.2) * Math.exp(-(m.t - b) / 16) : 0;
  const rot = -6 + Math.sin(m.t / 22) * 2.2 + kick * 9;
  const to: [number, number] = [-12.0 - 4.0 * d, 54.4 + Math.sin(m.t / 18) * 0.25];
  const uk = (
    <On ll={to} draw={(x, y) => (
      <g transform={`rotate(${rot} ${x} ${y})`}>
        <Slide name="United Kingdom" to={to} k={1} fill="#9a9486" flag="United Kingdom" flagK={0.5} label="BRITAIN" labelSize={58} ghost={0.9} />
        <Stamp x={x + 10} y={y + 150} text="NOT FIRST" size={64} k={m.t >= f ? 1 : 0} enter={f} rot={-10} />
      </g>
    )} />
  );
  // foam trailing off the island's east side: it is moving
  const wake = (
    <On ll={[to[0] + 4.2, to[1] - 0.6]} draw={(x, y) => (
      <g opacity={0.7}>
        {[0, 1, 2, 3].map((i) => {
          const ph = ((m.t / 26 + i / 4) % 1);
          return <path key={i} d={`M${x + ph * 120},${y - 120 + i * 70} q30,-14 60,0 t60,0`} fill="none" stroke="#e8f4f6" strokeWidth={6} strokeLinecap="round" opacity={1 - ph} />;
        })}
      </g>
    )} />
  );
  // a Briton left standing on the empty spot, turning to stare after the island on "first"
  const who = (
    <On ll={[0.9, 51.2]} draw={(x, y) => (
      <Alive x={x} y={y} k={m.pop(0, 6)} hit={f} seed="hook" shadow={50}>
        <Char x={x} y={y + m.wave(64, 3)} s={115} outfit="suit" face={m.t >= f ? "shock" : "worried"} look={[-1, 0]} armR={[150 * m.lerp([f - 2, f + 10], [0.3, 1]), 110]} />
      </Alive>
    )} />
  );
  return <EraScene p={p} look={LOOKS.west} below={<Hole k={1} t={m.t} />} extra={<g>{wake}{uk}{who}</g>} />;
};
export default Hook;
