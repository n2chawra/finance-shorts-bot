// "That's more than one whole Russia, with only two of the three countries in." The meter overflows in green over the
// RUSSIA line; the merged Canada and USA glow as one and a BIGGER stamp slams on them; across the Pacific the crown on
// Russia wobbles and tilts; Mexico waits below, still unlit.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, Stamp, View, motion } from "../../flat/kit";
import { CA_FILL, Crown, Map, Merged, Meter, NA_RU, On, RU_FILL, Sea, SEA, US, US_FILL } from "./props";

type Params = { fig?: { ca?: string } };

const Turn: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const share = (parseFloat((p.beat.params as Params).fig?.ca ?? "") || 0) / 100;
  const mo = m.at("more", 2), wh = m.at("whole", 14), ru = m.at("russia", 26), tw = m.at("two", 44), th = m.at("three", 64);
  const wob = m.t > ru ? Math.sin((m.t - ru) / 3) * 18 * Math.exp(-(m.t - ru) / 40) - 12 * m.lerp([ru, ru + 20], [0, 1]) : 0;
  return (
    <Stage p={p} bg={SEA} vignette={0.35}>
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <Map f={{ center: [-150, 54], scale: 580 }} colors={{ Russia: { fill: RU_FILL, k: 1, flag: "Russia" }, Mexico: { fill: "#c9b48a", k: 1 } }}>
          <Sea />
          <Merged names={["Canada", US]} glow={0.4 + 0.6 * m.pulse(tw, 16)} />
          <On at={[150, 64]} draw={(x, y) => <Crown x={x} y={y - 80} s={140} k={1} tilt={wob} t={m.t} />} />
          <On at={[-108, 26]} draw={(x, y) => <g opacity={0.5 + 0.5 * m.pulse(th, 14)}><circle cx={x} cy={y} r={90} fill="none" stroke="#ffffff" strokeWidth={6} strokeDasharray="14 10" /></g>} />
        </Map>
        <Meter x={760} y={360} w={150} h={520} k={1} mark="RUSSIA" t={m.t}
          layers={[{ level: share, color: CA_FILL, label: "CANADA" }, { level: 0.56, color: US_FILL, label: "USA" }, { level: 0.04 * m.lerp([mo, mo + 10], [0, 1]) * (1 + 0.5 * m.pulse(wh, 12)), color: "#4fd06a" }]} />
        <Stamp x={380} y={640} text="BIGGER" size={70} k={m.pop(wh)} hit={tw} />
      </View>
    </Stage>
  );
};
export default Turn;
