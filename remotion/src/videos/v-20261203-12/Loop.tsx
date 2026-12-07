// "And all of it from a few specks of coral you can barely see on the map." The new lands sink back into the sea until
// only the atolls are left; the specks blink; a coral ring glows; the camera pulls back to the whole Pacific, where
// faint belts reappear round every coast, back to the first frame.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { KIRIBATI_GROUPS, KZ_FADE, Map, On, Pole, Rings, TARAWA, mix } from "./props";
import { MapLabel } from "../../flat/map";
import { Lift } from "../../flat/map";
import { KZ_AT } from "./Turn";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const an = m.at("and", 2), al = m.at("all", 8), fe = m.at("few", 16), sp = m.at("specks", 18), co = m.at("coral", 28), ba = m.at("barely", 44), ma = m.at("map", 60);
    const sink = m.lerp([an, fe + 10], [1, 0]);
  const f = mix({ center: [-169, 5], scale: 900 }, { center: [-168.5, -1.0], scale: 1400 }, m.lerp([an, m.end], [0, 1]));
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.02 + m.wave(90, 0.008)}>
        <Map f={f} detail="50m">
          <g opacity={KZ_FADE(m.lerp([al, al + 12], [0, 1]))}><Lift name="Kazakhstan" to={KZ_AT} k={1} fill="#00afca" flag="Kazakhstan" flagK={1} /></g>
                    {KIRIBATI_GROUPS.map((g) => <Rings key={g.id} id={`o${g.id}`} pts={g.pts} look={{ land: sink, flag: "Kiribati", flagK: sink, dots: m.lerp([ma, ma + 14], [0, 0.6]), glow: m.pulse(sp, 12) }} />)}
          <On at={TARAWA} draw={(x, y) => <Pole x={x + 10} y={y} flag="Kiribati" k={m.lerp([ba, ma], [0, 1])} t={m.t} s={1.3} />} />
          <MapLabel at={[-168, 9.5]} text="KIRIBATI" size={72} k={m.lerp([ba, ma], [0, 1])} />
          <On at={TARAWA} draw={(x, y) => <circle cx={x} cy={y} r={30 + 10 * m.pulse(co, 14)} fill="none" stroke="#ffe08a" strokeWidth={6} opacity={m.pulse(co, 30)} />} />
        </Map>
      </View>
    </Stage>
  );
};
export default Loop;
