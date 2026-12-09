// "अफ्रीका में कहाँ जाएँगे, मिस्र या केन्या? कमेंट कीजिए।" Over Africa: the camera drifts on "अफ्रीका", Africa's countries
// brighten on "कहाँ", Egypt fills with its flag on "मिस्र", Kenya on "केन्या", then the flags fade and India floats
// beside Africa as in the first frame on "कमेंट".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { IndiaLift } from "../../flat/india";
import { FlagArt } from "../../flat/flags";
import { FLOAT, FlagCard, SAFF, W, World, africa, lerpFrame } from "./props";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const af = m.at("africa", 2), kh = m.at("kahan", 10), ms = m.at("misr", 18), ky = m.at("kenya", 26), cm = m.at("comment", 34);
  const a = lerpFrame(W.africa, { center: [26, -2], scale: 1450 }, m.lerp([af, af + 20], [0, 1]));
  const frame = lerpFrame(a, W.both, m.lerp([cm, cm + 18], [0, 1]));
  const out = 1 - m.lerp([cm, cm + 10], [0, 1]);
  const colors = africa(0.8 + 0.2 * m.pulse(kh + 6, 14), {
    Egypt: { fill: "#ce1126", k: m.lerp([ms, ms + 8], [0, 1]) * out },
    Kenya: { fill: "#006600", k: m.lerp([ky, ky + 8], [0, 1]) * out },
  });
  return (
    <Stage p={p} bg="#13314a" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <World frame={frame} colors={colors} india={false}>
          <IndiaLift to={FLOAT} k={1} fill={SAFF} o={m.lerp([cm, cm + 12], [0, 1])} />
        </World>
      </View>
      <Alive x={760} y={380} hit={ms}><FlagCard x={760} y={380} k={m.pop(ms, 10)} name="Egypt" label="मिस्र" o={out} rot={4}><FlagArt name="Egypt" x={-90} y={-80} w={180} h={120} /></FlagCard></Alive>
      <Alive x={760} y={1060} hit={ky}><FlagCard x={760} y={1060} k={m.pop(ky, 10)} name="Kenya" label="केन्या" o={out} rot={-4}><FlagArt name="Kenya" x={-90} y={-80} w={180} h={120} /></FlagCard></Alive>
    </Stage>
  );
};

export default Loop;
