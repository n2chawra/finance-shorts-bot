// Britain walks out: on "walked" its blue drains grey and empties from its spot while the island itself lifts off, grey
// with its flag, and on "out" drifts west into the Atlantic to exactly where the hook found it (the same picture and
// framing as frame 0), its old home a dashed hole; a Briton on the Dover cliffs waves it off; on "ever" a ? drops onto
// the FIRST VOTED OUT sign.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { Char } from "../../flat/cast";
import { Slide } from "../../flat/map";
import { EraScene, Hole, On } from "./Atlas";
import { LOOKS } from "./props";

const HOME: [number, number] = [-2.6, 54.2];
const HOOK: [number, number] = [-12.0, 54.4];

const Exit: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const w = m.at("walked", 40), o = m.at("out", w + 8);
  const lift = m.lerp([w, w + 12], [0, 1]);
  // it lifts on "walked" (a small rise and tilt), then drifts on "out" with weight: slow start, long glide
  const go = m.lerp([o - 2, m.end + 6], [0, 1], (x) => 1 - Math.pow(1 - x, 2.2));
  const at: [number, number] = [HOME[0] + (HOOK[0] - HOME[0]) * go, HOME[1] + (HOOK[1] - HOME[1]) * go + Math.sin(m.t / 18) * 0.2 * go];
  const rot = -6 * go + Math.sin(m.t / 22) * 1.5 * go - 3 * lift * (1 - go);
  const uk = m.t >= w ? (
    <On ll={at} draw={(x, y) => (
      <g transform={`translate(0 ${-14 * lift}) rotate(${rot} ${x} ${y})`}>
        <Slide name="United Kingdom" to={at} k={1} fill="#9a9486" flag="United Kingdom" flagK={0.5 * lift} label={go > 0.3 ? "BRITAIN" : undefined} labelSize={58} ghost={0.9 * go} />
      </g>
    )} />
  ) : null;
  // a Briton on the French side of the Channel waves the island off
  const who = (
    <On ll={[2.2, 50.4]} draw={(x, y) => (
      <Alive x={x} y={y} k={m.pop(0, 6)} hit={o} seed="exit" shadow={50}>
        <Char x={x} y={y + m.wave(64, 3)} s={105} outfit="suit" face={m.t >= w ? "worried" : "neutral"} look={[-1, 0]}
          armR={[150 * m.lerp([o - 2, o + 10], [0.3, 1]) + Math.sin(m.t / 4) * 20 * m.lerp([o, o + 10], [0, 1]), 120]} />
      </Alive>
    )} />
  );
  return <EraScene p={p} look={LOOKS.west} below={<Hole k={m.lerp([w + 10, w + 30], [0, 1])} t={m.t} />} extra={<g>{uk}{who}</g>} />;
};
export default Exit;
