// "Give the sea long enough, and it will take the whole island back. And then, who owns it?" Waves ring the island off
// Iceland's coast; it shrinks; the sea washes over it; only foam is left; the question mark pops back over the spot, as
// in the first frame.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Foam, Isle, Map, On, QMark, SURTSEY, Waves, Scenery, mix, type Frame } from "./props";

const A: Frame = { center: [-20.45, 63.40], scale: 45000 };
const B: Frame = { center: [-20.5, 63.345], scale: 60000 };

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const se = m.at("sea", 4), lo = m.at("long", 14), wh = m.at("whole", 34), ba = m.at("back", 46), ow = m.at("owns", 70);
  const f = mix(A, B, m.lerp([0, m.end], [0, 1]));
  const r = 150 - m.lerp([lo, ba], [0, 150]) + m.lerp([ow - 2, ow + 8], [0, 190]);
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.03 + m.wave(80, 0.008)}>
        <Map f={f}>
          <Scenery t={m.t} />
          <On at={SURTSEY} draw={(x, y) => (
            <g>
              <Waves x={x} y={y - 60} t={m.t * 1.3} n={6} k={m.lerp([se, se + 10], [0, 1])} />
              <Foam x={x} y={y} r={Math.max(30, r) * 1.4} t={m.t} k={1} />
              <Isle x={x} y={y} r={r} t={m.t} steam={m.lerp([ow, ow + 10], [0, 1])} />
              {m.t >= wh && m.t < ow ? <circle cx={x} cy={y} r={Math.max(20, r * 1.3)} fill="#bfe6ee" opacity={0.5 * m.pulse(wh + 8, 14)} /> : null}
              <QMark x={x + 150} y={y - Math.max(r, 60) - 110} size={150} k={m.pop(ow, 10)} t={m.t} />
            </g>
          )} />
        </Map>
      </View>
    </Stage>
  );
};
export default Loop;
