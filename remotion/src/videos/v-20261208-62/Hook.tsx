// Hook: "यूपी, एमपी और महाराष्ट्र, तीनों यूरोप के देशों जितने बड़े।" Frame 0: India with UP, MP and Maharashtra lit and
// the UK, Poland and Italy hovering beside them in their flags. Each state traces and lifts on its name; the countries
// bob toward their states on "यूरोप"; a question mark pops on "बड़े".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { StateTag, type StateFx } from "../../flat/india";
import { AT, F, IT_C, Laid, MH, MH_C, MP, MP_C, MapView, PL_C, Question, UK_C, UP, UP_C, mix } from "./props";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const up = m.at("up", 2), mp = m.at("mp", 10), mh = m.at("mh", 18), eu = m.at("europe", 30), bd = m.at("bade", 44);
  const fx = (c: string, f: number): StateFx => ({ fill: c, trace: m.lerp([f, f + 20], [0, 1]), lift: 0.4 + 0.5 * m.pulse(f + 6, 12) });
  const states: Record<string, StateFx> = { [UP]: fx(UP_C, up), [MP]: fx(MP_C, mp), [MH]: fx(MH_C, mh) };
  const near = 0.12 * m.lerp([eu, eu + 16], [0, 1]);
  return (
    <Stage p={p} bg="#14324a" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01) + 0.05 * m.lerp([eu, m.end], [0, 1])}>
        <MapView frame={F.india} states={states} dim={0.5}>
          <Laid name="United Kingdom" to={mix(AT.ukHover, AT.up, near)} fill={UK_C} up={8 + m.wave(50, 8)} />
          <Laid name="Poland" to={mix(AT.plHover, AT.mp, near)} fill={PL_C} up={8 + m.wave(56, 8, 1)} />
          <Laid name="Italy" to={mix(AT.itHover, AT.mh, near)} fill={IT_C} up={8 + m.wave(62, 8, 2)} />
          <StateTag state={UP} at={AT.up} k={1 + 0.15 * m.pulse(up + 2, 10)} size={46} bg={UP_C} />
          <StateTag state={MP} at={AT.mp} k={1 + 0.15 * m.pulse(mp + 2, 10)} size={46} bg={MP_C} />
          <StateTag state={MH} at={AT.mh} k={1 + 0.15 * m.pulse(mh + 2, 10)} size={46} bg={MH_C} />
        </MapView>
      </View>
      <Alive x={820} y={560} hit={bd + 4}><Question x={820} y={560} k={m.pop(bd, 10)} /></Alive>
    </Stage>
  );
};

export default Hook;
