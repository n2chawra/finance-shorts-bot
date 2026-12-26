// So in 1973, Britain got in at last: the envoy's boat that France turned back twice sets out across the Channel again
// from frame 0 and, on "got", runs up onto the French coast and stays; Britain traces gold on its name, then Britain,
// Ireland and Denmark paint in gold and cool to blue, and an IN stamp lands on "last". A Frenchman on the coast waves.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { Char } from "../../flat/cast";
import { EraScene, On } from "./Atlas";
import { LOOKS, Ship } from "./props";

const FROM: [number, number] = [-1.3, 50.42];
const TO: [number, number] = [1.55, 50.9];

const Join: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const w = m.at("got", 50);
  const u = m.lerp([0, w], [0.05, 1], (x) => 1 - Math.pow(1 - x, 2));
  const at: [number, number] = [FROM[0] + (TO[0] - FROM[0]) * u, FROM[1] + (TO[1] - FROM[1]) * u];
  const lean = m.t >= w ? Math.sin((m.t - w) / 2.5) * Math.exp(-(m.t - w) / 8) * 10 : 0;
  const boat = (
    <On ll={at} draw={(x, y) => (
      <Alive x={x} y={y} k={1} hit={w} seed="joinboat" idle={0.3}>
        <g transform={`rotate(${lean} ${x} ${y})`}>
          <Ship x={x} y={y} s={1.4} t={m.t} />
          <Char x={x - 28} y={y + 2} s={58} outfit="suit" face={m.t >= w ? "grin" : "neutral"} armR={[m.t >= w ? 160 : 100, 60]} />
        </g>
      </Alive>
    )} />
  );
  const who = (
    <On ll={[2.6, 50.2]} draw={(x, y) => (
      <Alive x={x} y={y} k={m.pop(0, 6)} hit={w} seed="join" shadow={50}>
        <Char x={x} y={y + m.wave(64, 3)} s={100} outfit="suit" face={m.t >= w ? "grin" : "neutral"} look={[-1, 0]}
          armR={[150 * m.lerp([w - 2, w + 10], [0.35, 1]), 120]} />
      </Alive>
    )} />
  );
  return <EraScene p={p} look={LOOKS.today} extra={<g>{boat}{who}</g>} />;
};
export default Join;
