// "That's nearly as big as all of China, at {china}: the biggest hot desert on Earth." China's real outline slides in
// beside the Sahara at true scale and fills with its flag; the China sign drops in; the Sahara glows hot orange, heat
// shimmer rises, and the camera pulls back over Africa.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, countText, motion } from "../../flat/kit";
import { Lift } from "../../flat/map";
import { AFRICA, Biome, Map, On, SAHARA, SAND, Sign, mix } from "./props";

type Params = { fig?: { china?: string } };

const China: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const china = (p.beat.params as Params).fig?.china ?? "";
  const th = m.at("that's", 2), ne = m.at("nearly", 8), bi = m.at("big", 18), ch = m.at("china", 30), bg = m.at("biggest", 66), ho = m.at("hot", 74), ea = m.at("earth", 86);
  const f = mix(mix(AFRICA, { center: [14, 12], scale: 520 }, m.lerp([th, ne + 10], [0, 1])), { center: [15, 14], scale: 420 }, m.lerp([ea - 4, ea + 20], [0, 1]));
  const hot = m.lerp([bg, bg + 12], [0, 1]);
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.03 + m.wave(70, 0.008)}>
        <Map f={f} lon0={0} political={0.15}>
          <Biome id="chs" ring={SAHARA} color={hot > 0 ? "#f0a24a" : SAND} k={1} texture="dune" t={m.t} glow={m.pulse(ne, 12) + m.pulse(bg, 14)} />
          <Lift name="China" to={[16, 1]} k={m.lerp([th, ne + 6], [0, 1])} fill="#de2910" flag="China" flagK={m.lerp([bi, bi + 10], [0, 1])} />
          <On at={[10, 26]} draw={(x, y) => <g opacity={hot * 0.8}>
            {[0, 1, 2, 3].map((i) => <path key={i} d={`M${x - 180 + i * 120},${y + 40} q12,-20 0,-40 t0,-40`} stroke="#fff3b0" strokeWidth={6} fill="none" transform={`translate(0,${-((m.t * 2.5 + i * 11) % 50)})`} />)}
          </g>} />
        </Map>
      </View>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <Sign x={540} y={430} label="KM² OF CHINA" value={countText(china, m.lerp([ch, ch + 22], [0.5, 1]))} k={m.pop(ch - 4, 12)} pulse={m.pulse(ho, 10)} />
      </svg>
    </Stage>
  );
};
export default China;
