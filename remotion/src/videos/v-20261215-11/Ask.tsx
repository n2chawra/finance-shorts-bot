// "Canada is even bigger than the United States. Could it cover the rest?" It opens where the drop left the camera,
// close on the United States lying on Siberia. "Canada": the camera rises over the pole to Canada, which traces round
// in white and fills with its flag; "bigger": Canada lifts off its continent with a shadow and a BIGGER stamp slams on
// it; "Could": the camera swings back down over the red land still bare west of the United States, which pulses;
// "rest": a question mark drops onto it and wobbles.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, Stamp, View, motion } from "../../flat/kit";
import { DropOn } from "../../flat/momentsMore";
import { On, PMap, POLE, QMark, SEA, Soviet, US, US_FILL, WHOLE, camMix } from "./props";
import { US_TO, USA_END } from "./Usa";
import { ASK_END } from "./Slide";

const UP = camMix(POLE, WHOLE, 0.2);

const Ask: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ca = m.at("canada", 11), bi = m.at("bigger", 35), co = m.at("could", 85), re = m.at("rest", 100);
  const cam = camMix(camMix(USA_END, UP, m.lerp([ca - 6, ca + 22], [0, 1])), ASK_END, m.lerp([co - 4, co + 20], [0, 1]));
  return (
    <Stage p={p} bg={SEA} vignette={0.35}>
      <View zoom={1.02 + m.wave(90, 0.008)}>
        <PMap cam={cam} colors={{ Canada: { fill: "#f6f1e6", k: m.lerp([ca, ca + 8], [0, 1]), flag: "Canada", trace: m.lerp([ca, ca + 20], [0, 1]), traceColor: "#ffffff", lift: m.lerp([bi, bi + 12], [0, 1]) } }}>
          <Soviet red={1} hit={co + 2} />
          <DropOn name={US} to={US_TO} k={1} fill={US_FILL} t={m.t} label="USA" labelSize={56} />
          <On at={[-100, 62]} draw={(x, y) => <Stamp x={x} y={y + 40} text="BIGGER" size={64} k={m.pop(bi + 6)} />} />
          <On at={[62, 55]} draw={(x, y) => <QMark x={x} y={y - 40} k={m.pop(re)} size={240} />} />
        </PMap>
      </View>
    </Stage>
  );
};
export default Ask;
