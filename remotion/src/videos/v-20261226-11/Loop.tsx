// Taking more land than Britain: Britain's outline is carried beside white Greenland at true size on "land" (the kit's
// Slide keeps its real area on the Mercator map), tiny next to it; on "Greenland" the camera swings back and the island
// drifts on to exactly the hook's frame-0 spot, grey with its flag and its BRITAIN label, so the loop runs straight on.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { Char } from "../../flat/cast";
import { Slide } from "../../flat/map";
import { EraScene, Hole, On } from "./Atlas";
import { LOOKS } from "./props";

const BESIDE: [number, number] = [-27, 62.5];
const HOOK: [number, number] = [-12.0, 54.4];

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.at("land", 30), g = m.at("greenland", 90), s0 = m.at("britains", 20);
  const k = m.lerp([s0, f + 14], [0, 1]);
  const back = m.lerp([g - 6, m.end], [0, 1], (x) => 1 - Math.pow(1 - x, 2));
  const at: [number, number] = back > 0 ? [BESIDE[0] + (HOOK[0] - BESIDE[0]) * back, BESIDE[1] + (HOOK[1] - BESIDE[1]) * back] : BESIDE;
  const rot = -6 * back;
  const uk = m.t >= s0 - 2 ? (
    <On ll={at} draw={(x, y) => (
      <g transform={`rotate(${rot} ${x} ${y})`}>
        <Slide name="United Kingdom" to={at} k={back > 0 ? 1 : k} fill={back > 0 ? "#9a9486" : "#2f63c8"} flag={back > 0 ? "United Kingdom" : undefined} flagK={0.5 * back}
          label={back > 0.5 ? "BRITAIN" : undefined} labelSize={58} ghost={0.9 * back} opacity={m.lerp([s0 - 2, s0 + 4], [0, 1])} />
      </g>
    )} />
  ) : null;
  // a Greenlander on the south coast waves on "land" as Britain is laid beside the island
  const who = (
    <On ll={[-31.0, 67.5]} draw={(x, y) => (
      <Alive x={x} y={y} k={m.pop(0, 6)} hit={f} seed="loop" shadow={50}>
        <Char x={x} y={y + m.wave(64, 3)} s={110} outfit="tee" face={m.t >= f ? "grin" : "neutral"} armR={[150 * m.lerp([f - 2, f + 10], [0.3, 1]), 120]} />
      </Alive>
    )} />
  );
  return <EraScene p={p} look={LOOKS.west} below={<Hole k={m.lerp([g, g + 20], [0, 1])} t={m.t} />} extra={<g>{uk}{who}</g>} />;
};
export default Loop;
