// "आपका स्टेट कितना पुराना है? सबसे नया तो अभी स्कूल में होता।" Frame 0: India's official map, every state outlined and
// unpainted, a calendar with a question mark already hanging. The state outlines flicker across India on "आपका", the calendar
// punches on "पुराना", a dashed outline pulses on one southern state on "नया" as the camera pushes in, and a school bag drops
// onto it on "स्कूल".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import type { StateFx } from "../../flat/india";
import { useAt } from "../../flat/map";
import { ALL, Calendar, F, MapView, NEWEST, SchoolBag, lerpFrame } from "./props";

const Bag: React.FC<{ k: number; hit: number }> = ({ k, hit }) => {
  const xy = useAt()([79.0, 18.0]);
  return xy ? <SchoolBag x={xy[0]} y={xy[1] + 40} k={k} hit={hit} s={0.9} /> : null;
};

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const aa = m.at("aapka", 2), pu = m.at("purana", 16), na = m.at("naya", 34), sc = m.at("school", 50);
  const frame = lerpFrame(F.india, F.deccan, m.lerp([na, na + 20], [0, 0.55]));
  const states: Record<string, StateFx> = Object.fromEntries(ALL.map((s, i) => [s, {
    fill: "#ffe7b8", k: 0.55 * m.pulse(aa + (i % 9) * 2, 10),
    trace: s === NEWEST ? m.lerp([na, na + 20], [0, 1]) : 0, lift: s === NEWEST ? 0.3 * m.lerp([na, na + 10], [0, 1]) : 0,
  }]));
  return (
    <Stage p={p} bg="#2a1c12" vignette={0.3}>
      <View zoom={1.03 + m.wave(70, 0.012)}>
        <MapView t={m.t} frame={frame} states={states}>
          <Bag k={m.pop(sc, 10)} hit={sc + 10} />
        </MapView>
      </View>
      <Calendar x={760} y={330} k={1} year="?" hit={pu} w={300} />
    </Stage>
  );
};
export default Hook;
