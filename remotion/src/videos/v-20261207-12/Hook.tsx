// Hook: "What if Canada joined the European Union?" Frame 0: the North Atlantic on an equal-area map, the union in
// its blue with gold stars over Europe, and Canada across the ocean already painted the same blue, gold stars on it.
// On "What" the stars twinkle; on "Canada" its border traces and its maple leaf flag waves; on "joined" a blue wave
// rolls over it; on "Union" the EU flag unfurls inside Canada as the camera eases in.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { PlantedFlag } from "../../flat/polar";
import { AMap, ATLANTIC, EU_BLUE, On, StarRing, camMix, euColors } from "./props";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const wh = m.at("what", 2), ca = m.at("canada", 12), jo = m.at("joined", 22), un = m.at("union", 40);
  const cam = camMix(ATLANTIC, { center: [-50, 57], scale: 980 }, m.lerp([un, m.end], [0, 1]));
  return (
    <Stage p={p} bg="#4f8fa6" vignette={0.35}>
      <View zoom={1.02 + m.wave(90, 0.01)}>
        <AMap cam={cam} colors={{ ...euColors(() => 1), Canada: { fill: EU_BLUE, k: 1, lift: 0.3 + 0.5 * m.pulse(jo, 16), trace: m.lerp([ca, ca + 24], [0, 1]), flag: m.t >= un ? "European Union" : "Canada" } }}>
          <On at={[14, 50]} draw={(x, y) => <StarRing x={x} y={y} R={150} r={22} t={m.t + 6 * m.pulse(wh, 10)} />} />
          <On at={[-100, 58]} draw={(x, y) => <StarRing x={x} y={y} R={260} r={30} t={m.t + 6 * m.pulse(wh, 10)} />} />
          <PlantedFlag at={[-75, 47]} name="Canada" k={m.pop(ca)} s={1.6} t={m.t} />
          <MapLabel at={[-100, 66]} text="CANADA" size={64} hit={ca} />
          <MapLabel at={[14, 57]} text="EUROPEAN UNION" size={46} hit={un} />
        </AMap>
      </View>
    </Stage>
  );
};
export default Hook;
