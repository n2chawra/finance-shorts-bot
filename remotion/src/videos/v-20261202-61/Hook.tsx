// Hook: "गुजरात और महाराष्ट्र का जन्मदिन एक ही दिन क्यों है?" Frame 0: Gujarat (saffron) and Maharashtra (blue) lit side
// by side, their tags on. Each traces and lifts on its name, a calendar with a cake drops on "जन्मदिन", one day is
// circled on "दिन", and on "क्यों" a question mark pops on their border as the camera pushes in.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { StateTag, type StateFx } from "../../flat/india";
import { AT, Cake, DayPage, F, GJ, GJ_C, MH, MH_C, MapView, OnMap, Question, lerpFrame } from "./props";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const gj = m.at("gujarat", 2), mh = m.at("maharashtra", 12), jd = m.at("janmdin", 24), dn = m.at("din", 36), ky = m.at("kyun", 44);
  const frame = lerpFrame(F.both, F.mid, m.lerp([ky - 4, m.end], [0, 0.7]));
  const states: Record<string, StateFx> = {
    [GJ]: { fill: GJ_C, trace: m.lerp([gj, gj + 22], [0, 1]), lift: 0.2 + 0.6 * m.pulse(gj + 6, 12) },
    [MH]: { fill: MH_C, trace: m.lerp([mh, mh + 22], [0, 1]), lift: 0.2 + 0.6 * m.pulse(mh + 6, 12) },
  };
  return (
    <Stage p={p} bg="#16354d" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01) + 0.03 * m.pulse(ky + 2, 6)}>
        <MapView frame={frame} states={states} dim={0.5}>
          <StateTag state={GJ} at={AT[GJ]} k={1 + 0.15 * m.pulse(gj + 2, 10)} size={56} dy={-30} />
          <StateTag state={MH} at={AT[MH]} k={1 + 0.15 * m.pulse(mh + 2, 10)} size={56} dy={-30} />
          <OnMap at={[73.6, 21.0]}>{(x, y) => <Question x={x} y={y} k={m.pop(ky, 10)} r={70} />}</OnMap>
        </MapView>
      </View>
      <DayPage x={290} y={1000} k={m.pop(jd, 12)} t={m.t} circle={m.lerp([dn, dn + 18], [0, 1])} s={0.85} />
      <Cake x={290} y={990} s={0.7} k={m.pop(jd + 6, 12)} lit={m.lerp([dn, dn + 10], [0, 1])} t={m.t} />
    </Stage>
  );
};

export default Hook;
