// Rise: "पर कुछ घंटों में पानी चढ़ता है, और पत्थर डूबने लगते हैं।"
// The middle of the causeway at water level: "घंटों": the sun swings and the shadows turn; "पानी": the sea creeps over the
// rock flats toward the path; "चढ़ता": it climbs the kerb; "पत्थर": the paving darkens wet from the shore outward;
// "डूबने": the water closes over the path and the pilgrims turn back to the shore.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { HA_SUN, Pilgrims, Surge, pilgrims } from "../../three/daylight/hajiali";
import type { V3 } from "../../three/daylight/stage";
import { HA, SeaSet, camFlow, k01 } from "./props";

const CROWD = pilgrims(14, 190, 250, "rs");

const Rise: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const hours = m.at("घंटों", 20);
  const water = m.at("पानी", 40);
  const climb = m.at("चढ़ता", 52);
  const stones = m.at("पत्थर", 80);
  const sink = m.at("डूबने", 96);
  const s = k01(f, hours, 30);
  const sun: V3 = [HA_SUN[0] * (1 - 0.5 * s), HA_SUN[1] + 8 * s, HA_SUN[2] - 30 * s];
  const level = -0.35 + 0.5 * k01(f, water, 24) + 0.4 * k01(f, climb, 26) + 0.55 * k01(f, sink, 30);
  const pose = camFlow(f, [
    { at: 0, pos: [205, 2.3, 13], look: [222, 0.4, -1], fov: 44 },
    { at: climb, pos: [210, 1.9, 10], look: [221, 0.6, 1.5], fov: 42 },
    { at: sink, pos: [209, 2.6, 10], look: [221, 0.7, 0], fov: 42 },
  ], 22, 0.1);
  return (
    <SeaSet f={f} pose={pose} level={level} sun={sun} wet={k01(f, stones, 10)} wetX={-60 + 340 * k01(f, stones, 30)} at={[220, 0, 0]} hit={climb}>
      <Pilgrims crowd={CROWD} f={f} back={f > sink ? 1 : 0} backAt={sink} hit={sink} />
      <Surge f={f} at={stones - 2} x0={200} x1={244} len={20} side={-1} />
    </SeaSet>
  );
};
export default Rise;
