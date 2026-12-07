// "And around {fact4}, the biggest of all is planned to follow: the space station itself." Point Nemo from above:
// on "around" a year sign drops by the pin; on "biggest" the space station appears high above, huge; on "planned" its
// orbit line bends down toward the pin; on "follow" it tips and starts to fall; on "station" it glows red as it heats
// and the camera closes; on "itself" it streaks down over the pin with a long fiery trail.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Sign, Stage, View, motion } from "../../flat/kit";
import { SpaceStation } from "../../flat/space";
import { MID, NEMO, NIGHT, NMap, NemoPin, On, WIDE, camMix } from "./props";

type Params = { fig?: { year?: string } };

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const year = (p.beat.params as Params).fig?.year ?? "";
  const ar = m.at("around", 4), bi = m.at("biggest", 30), pl = m.at("planned", 45), fo = m.at("follow", 60), st = m.at("station", 80), it = m.at("itself", 95);
  const cam = camMix(WIDE, MID, m.lerp([st, st + 24], [0, 1]));
  const fall = m.lerp([fo, m.end + 10], [0, 1]);
  const bend = m.lerp([pl, pl + 16], [0, 1]);
  const sx = 300 + 260 * fall, sy = 380 + 520 * fall * fall;
  return (
    <Stage p={p} bg={NIGHT} vignette={0.45}>
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <NMap cam={cam}>
          <On at={NEMO} draw={(x, y) => (
            <g>
              <NemoPin x={x} y={y + 120} k={1} t={m.t} glow={m.lerp([it, it + 10], [0, 1])} />
              <Sign x={x + 250} y={y - 40} text={year} w={260} h={120} size={70} color="#f6e2a8" k={m.pop(ar)} hit={it} />
            </g>
          )} />
        </NMap>
      </View>
      {bend > 0 ? <path d={`M -80 ${380 - 80} Q 420 ${300 - 40 * bend} ${1160} ${300 + 900 * bend}`} fill="none" stroke="#ffffff" strokeWidth={8} strokeDasharray="20 16" opacity={0.7} /> : null}
      {m.t > bi - 4 ? <g opacity={m.lerp([bi - 4, bi + 6], [0, 1])}><SpaceStation x={sx} y={sy} w={560 - 120 * fall} rot={-20 + 55 * m.lerp([fo, fo + 20], [0, 1])} heat={m.lerp([st - 6, it + 10], [0, 1])} t={m.t} /></g> : null}
    </Stage>
  );
};
export default Payoff;
