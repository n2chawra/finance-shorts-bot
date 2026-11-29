// "Its highest summit, Mont Blanc, rises over France and Italy." The tallest peak rises above the others; a flag plants on
// its top; MONT BLANC writes on; snow glints; France lights on one side and Italy on the other.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Glow, Limb, Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { Alps, MONT_BLANC, Map, On, Peak, mix, type Frame } from "./props";

const A: Frame = { center: [7.0, 45.6], scale: 9000 };
const B: Frame = { center: [6.9, 45.75], scale: 13000 };

const Summit: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const hi = m.at("highest", 2), su = m.at("summit", 14), mo = m.at("mont", 28), bl = m.at("blanc", 36), fr = m.at("france", 50), it = m.at("italy", 62);
  const f = mix(A, B, m.lerp([su - 4, su + 20], [0, 1]));
  const rise = m.pop(hi, 12);
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.03 + m.wave(80, 0.008)}>
        <Map f={f} colors={{ France: { fill: "#002395", k: m.lerp([fr, fr + 10], [0.1, 0.35]), lift: 0.2 * m.pulse(fr + 6, 10) }, Italy: { fill: "#009246", k: m.lerp([it, it + 10], [0.15, 0.55]), lift: 0.2 * m.pulse(it + 6, 10) } }}>
          <Alps peak={0.3} />
          <On at={MONT_BLANC} draw={(x, y) => (
            <g>
              <Peak x={x} y={y + 60} s={150 + 60 * Math.min(1, rise)} k={1} />
              <Glow x={x + 20} y={y - 150 - 60 * Math.min(1, rise)} r={60} color="#ffffff" o={0.8 * m.pulse(bl + 4, 10)} />
              {m.t >= su ? (
                <g opacity={Math.min(1, m.pop(su, 12))}>
                  <Limb a={[x, y - 120 - 72 * Math.min(1, rise)]} b={[x, y - 250 - 72 * Math.min(1, rise)]} w={8} color="#6b4a2a" sw={2} />
                  <path d={`M${x},${y - 250 - 72 * Math.min(1, rise)} l70,22 l-70,22 Z`} fill="#c8102e" stroke="#1d1a2b" strokeWidth={3} />
                </g>
              ) : null}
            </g>
          )} />
          <MapLabel at={[6.86, 46.25]} text="MONT BLANC" size={58} k={m.pop(mo, 12)} type={m.lerp([mo, mo + 14], [0, 1])} />
          <MapLabel at={[5.95, 45.05]} text="FRANCE" size={52} k={m.pop(fr + 4, 12)} type={m.lerp([fr + 4, fr + 14], [0, 1])} />
          <MapLabel at={[7.85, 45.05]} text="ITALY" size={52} k={m.pop(it + 4, 12)} type={m.lerp([it + 4, it + 12], [0, 1])} />
        </Map>
      </View>
    </Stage>
  );
};
export default Summit;
