// "Russia alone is already {rc_ratio} the size of Canada, and Canada is huge." Russia lit, China dimmed; a sign with
// the ratio drops; Canada's flag-filled outline drops onto Russia at true scale; Canada's home outline glows.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Lift, MapLabel } from "../../flat/map";
import { Sign } from "../../flat/life";
import { AMap, RUSSIA, RU_FILL, SEA, camMix } from "./props";

type Params = { fig?: { ratio?: string } };

const Size: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fig = (p.beat.params as Params).fig ?? {};
  const ru = m.at("russia", 2), al = m.at("alone", 10), ar = m.at("already", 20), si = m.at("size", 36), ca = m.at("canada", 48), hu = m.at("huge", 70);
  const cam = camMix(RUSSIA, { center: [100, 62], scale: 620 }, m.lerp([ca, m.end], [0, 1]));
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.33}>
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <AMap cam={cam} colors={{ Russia: { fill: RU_FILL, k: 1, flag: "Russia", lift: 0.3 * m.pulse(ru, 14) }, China: { fill: "#e8d4a2", k: m.lerp([al, al + 10], [0, 1]) }, Canada: { fill: "#e2574c", k: 1, trace: m.lerp([hu, hu + 20], [0, 1]) } }}>
          <Lift name="Canada" to={[98, 63]} k={m.lerp([ca - 8, ca + 8], [0, 1])} fill="#e2574c" flag="Canada" flagK={m.lerp([ca, ca + 10], [0, 1])} />
          <MapLabel at={[98, 70.5]} text="CANADA" size={56} k={m.pop(ca + 4)} hit={hu} />
          <MapLabel at={[70, 56]} text="RUSSIA" size={56} hit={ru} />
        </AMap>
      </View>
      <Sign x={540} y={1330} text={`${fig.ratio ?? ""} CANADA`} w={600} h={120} k={m.pop(ar)} hit={si} />
    </Stage>
  );
};
export default Size;
