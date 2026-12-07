// "And Russia, the giant of every world map, would slip to second place." Russia glows with its flag and its crown
// shines; the camera pulls back to show both on the map across the Pacific; on "slip" the crown lifts off Russia and
// flies over the Bering Strait onto the new country; on "second" a silver medal drops onto Russia.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Glow, Stage, View, motion } from "../../flat/kit";
import { MapLabel, useAt } from "../../flat/map";
import { Crown, Map, Medal, Merged, On, RU_FILL, Sea, SEA, US, mixF } from "./props";

const Fly: React.FC<{ k: number; t: number; shine: number }> = ({ k, t, shine }) => {
  const at = useAt();
  const a = at([140, 63]), b = at([-125, 56]);
  if (!a || !b) return null;
  const x = a[0] + (b[0] - a[0]) * k, y = a[1] - 80 + (b[1] - a[1]) * k - Math.sin(Math.PI * k) * 260;
  return (
    <g>
      {shine > 0 ? <Glow x={x} y={y} r={140} color="#ffe066" o={0.6 * shine} /> : null}
      <Crown x={x} y={y} s={150 + 40 * Math.sin(Math.PI * k)} k={1} tilt={-20 * Math.sin(Math.PI * k)} t={t} />
    </g>
  );
};

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ru = m.at("russia", 2), gi = m.at("giant", 16), wo = m.at("world", 34), sl = m.at("slip", 52), se = m.at("second", 72), be = m.at("behind", 86), ex = m.at("existed", 104);
  const f = mixF({ center: [115, 55], scale: 780 }, { center: [-172, 56], scale: 540 }, m.lerp([wo - 4, sl + 6], [0, 1]));
  return (
    <Stage p={p} bg={SEA} vignette={0.35}>
      <View zoom={1.02 + m.wave(80, 0.01) + 0.06 * m.lerp([se, se + 12], [0, 1])}>
        <Map f={f} colors={{ Russia: { fill: RU_FILL, k: 1, flag: "Russia", trace: m.lerp([ru, ru + 20], [0, 1]) } }}>
          <Sea />
          <Merged names={["Canada", US, "Mexico"]} glow={Math.max(m.lerp([sl + 20, sl + 30], [0, 1]) * 0.6, m.pulse(be, 18))} />
          <Fly k={m.lerp([sl, sl + 26], [0, 1])} t={m.t} shine={m.pulse(gi, 20)} />
          <MapLabel at={[150, 67]} text="RUSSIA" size={58} k={1} hit={se} />
          <MapLabel at={[-147, 52]} text="NEW COUNTRY" size={54} k={m.pop(be)} hit={ex} />
          <On at={[148, 62]} draw={(x, y) => <Medal x={x} y={y - 40} k={m.pop(se)} text="★" t={m.t} />} />
        </Map>
      </View>
    </Stage>
  );
};
export default Payoff;
