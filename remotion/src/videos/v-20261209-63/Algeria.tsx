// "सबसे बड़ा देश, अल्जीरिया, भारत पर रखिए। भारत फिर भी {dzc_ratio} बड़ा।" India's official map: Algeria lifts with its flag
// on "अल्जीरिया" and lands on India on "रखिए", India's edges flash round it on "फिर", the ratio sign stamps on "बड़ा।".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { SourceLine, Stage, View, motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { Lift } from "../../flat/map";
import { StateUnion, INDIA_STATES } from "../../flat/india";
import { F, GOLD, IndiaView, MID, SAFF, SX, Sign, lerpFrame } from "./props";

type Params = { fig?: { ratio?: string } };

const Algeria: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fg = (p.beat.params as Params).fig;
  const bd = m.at("bada", 2), al = m.at("algeria", 8), rk = m.at("rakhiye", 22), ph = m.at("phir", 32), b2 = m.at("bada2", 42);
  const frame = lerpFrame(F.wide, F.india, m.lerp([rk - 4, rk + 14], [0, 1]));
  const k = m.lerp([al, rk], [0, 1]);
  return (
    <Stage p={p} bg="#13314a" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01) + 0.05 * m.pulse(rk + 2, 8)}>
        <IndiaView frame={frame}>
          <StateUnion names={[...INDIA_STATES]} fill={SAFF} lift={0.2} />
          <g opacity={0.85}><Lift name="Algeria" to={MID} k={k} fill="#3f9a6a" flag="Algeria" flagK={m.lerp([al, al + 8], [0, 1])} sx={SX} /></g>
          <g opacity={0.3 + 0.6 * m.pulse(ph + 6, 14) + 0.2 * m.pulse(bd + 6, 12)}><StateUnion names={[...INDIA_STATES]} fill="none" trace={1} traceColor={GOLD} /></g>
        </IndiaView>
      </View>
      <Alive x={540} y={300} hit={b2 + 4}><Sign x={540} y={300} k={m.pop(b2, 10)} value={fg?.ratio ?? ""} unit="बड़ा" fill={SAFF} /></Alive>
      <SourceLine p={p} />
    </Stage>
  );
};

export default Algeria;
