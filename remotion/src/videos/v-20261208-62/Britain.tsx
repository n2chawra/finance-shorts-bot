// "ब्रिटेन को उठाकर यूपी पर रखा, तो यूपी निकला ब्रिटेन का {up_pct}।" The UK punches on "ब्रिटेन", lifts on "उठाकर",
// slides over UP on "यूपी", drops with a thud on "रखा"; the share board drops on "निकला".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { SourceLine, Stage, View, motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { StateTag } from "../../flat/india";
import { AT, Board, F, Laid, MapView, UK_C, UP, UP_C, lerpFrame, mix } from "./props";

type Params = { fig?: { pct?: string } };

const Britain: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fg = (p.beat.params as Params).fig ?? {};
  const br = m.at("britain", 2), ut = m.at("uthakar", 10), up = m.at("up", 18), rk = m.at("rakha", 28), nk = m.at("nikla", 42), b2 = m.at("brit2", 48);
  const frame = lerpFrame(lerpFrame(F.north, F.up, m.lerp([0, rk], [0.2, 1])), F.north, m.lerp([nk, nk + 18], [0, 0.25]));
  const slide = m.lerp([up - 4, rk], [0.12, 1]);
  const lift = m.lerp([ut, ut + 8], [0, 1]) * (1 - m.lerp([rk, rk + 6], [0, 1]));
  const shake = rk > 0 ? Math.sin((m.t - rk) * 1.7) * 7 * m.pulse(rk + 6, 10) : 0;
  return (
    <Stage p={p} bg="#14324a" vignette={0.3}>
      <View zoom={1.03 + m.wave(80, 0.01) + 0.04 * m.pulse(rk + 4, 8)} cx={540 + shake}>
        <MapView frame={frame} states={{ [UP]: { fill: UP_C, lift: 0.5 } }}>
          <Laid name="United Kingdom" to={mix(AT.ukHover, AT.up, slide)} fill={UK_C} up={60 * lift + 20 * m.pulse(br + 4, 8) + 16 * m.pulse(b2 + 4, 8)} o={0.9} flagK={0.85} />
          <StateTag state={UP} at={AT.up} k={1} size={50} dy={-30} bg={UP_C} />
        </MapView>
      </View>
      <Alive x={560} y={1170} hit={nk + 6}><Board x={560} y={1170} k={m.pop(nk, 11)} title="यूपी = ब्रिटेन का" value={fg.pct ?? ""} bg="#2c4a9a" /></Alive>
      <SourceLine p={p} />
    </Stage>
  );
};

export default Britain;
