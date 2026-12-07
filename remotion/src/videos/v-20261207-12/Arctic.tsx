// "And its Arctic islands would carry the union far up toward the North Pole." Looking down on the pole: on
// "Arctic" the camera glides north over Canada's islands; on "islands" they fill blue; on "carry" gold stars run north
// over them; on "far" the northernmost tip pulses; on "North" a pole marker pops up; on "Pole" the EU flag plants on
// the northernmost island as the camera closes.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel, MapPin } from "../../flat/map";
import { PlantedFlag } from "../../flat/polar";
import { AMap, CANADA, EU_BLUE, NORTHC, On, Star, camMix, euColors, type LL } from "./props";

const STARS: LL[] = [[-95, 70], [-92, 73], [-88, 75.5], [-84, 78], [-78, 80.2], [-72, 82]];

const Arctic: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ar = m.at("arctic", 2), is = m.at("islands", 12), ca = m.at("carry", 30), fa = m.at("far", 46), no = m.at("north", 56), po = m.at("pole", 64);
  const cam = camMix(camMix(CANADA, NORTHC, m.lerp([ar, is + 14], [0, 1])), { center: [-75, 81], scale: 1900 }, m.lerp([po, m.end + 10], [0, 1]));
  return (
    <Stage p={p} bg="#4f8fa6" vignette={0.35}>
      <View zoom={1.02 + m.wave(90, 0.01)}>
        <AMap cam={cam} colors={{ ...euColors(() => 1), Canada: { fill: EU_BLUE, k: 0.5 + 0.5 * m.lerp([is, is + 16], [0, 1]), lift: 0.4 * m.pulse(fa, 14) } }}>
          {STARS.map((s, i) => <On key={i} at={s} draw={(x, y) => <Star x={x} y={y} r={30} t={m.t} k={m.lerp([ca + i * 3, ca + i * 3 + 6], [0, 1])} />} />)}
          <MapPin at={[0, 89.9]} k={m.pop(no)} hit={po} r={34} color="#ffffff" />
          <MapLabel at={[0, 87.5]} text="NORTH POLE" size={50} k={m.pop(no)} />
          <PlantedFlag at={[-70, 82.6]} name="European Union" k={m.pop(po)} s={1.5} t={m.t} />
        </AMap>
      </View>
    </Stage>
  );
};
export default Arctic;
