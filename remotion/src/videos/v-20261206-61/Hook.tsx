// Hook: "मणिपुर, मेघालय और त्रिपुरा, एक ही दिन स्टेट कैसे बने?" Frame 0: the three states already painted on the
// north-east; each traces and lifts on its name, a calendar page with one day ringed drops on "दिन", and a question
// mark pops between them on "कैसे" as the camera pushes in.
import React from "react";
import { Alive } from "../../flat/life";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { StateTag, type StateFx } from "../../flat/india";
import { AT, DayPage, F, MN, MN_C, ML, ML_C, TR, TR_C, MapView, OnMap, Question, lerpFrame } from "./props";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const mn = m.at("manipur", 2), ml = m.at("meghalaya", 12), tr = m.at("tripura", 22), dn = m.at("din", 34), ks = m.at("kaise", 42);
  const frame = lerpFrame(F.three, F.threeClose, m.lerp([ks - 4, m.end], [0, 0.6]));
  const fx = (c: string, f: number): StateFx => ({ fill: c, trace: m.lerp([f, f + 22], [0, 1]), lift: 0.25 + 0.6 * m.pulse(f + 6, 12) });
  const states: Record<string, StateFx> = { [MN]: fx(MN_C, mn), [ML]: fx(ML_C, ml), [TR]: fx(TR_C, tr) };
  return (
    <Stage p={p} bg="#173b3a" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01) + 0.03 * m.pulse(ks + 2, 6)}>
        <MapView frame={frame} states={states} dim={0.5}>
          <StateTag state={MN} at={AT[MN]} k={1 + 0.15 * m.pulse(mn + 2, 10)} size={54} dy={-40} />
          <StateTag state={ML} at={AT[ML]} k={1 + 0.15 * m.pulse(ml + 2, 10)} size={54} dy={-40} />
          <StateTag state={TR} at={AT[TR]} k={1 + 0.15 * m.pulse(tr + 2, 10)} size={54} dy={-40} />
          <OnMap at={[92.6, 24.6]}>{(x, y) => <Alive x={x} y={y} hit={ks + 4}><Question x={x} y={y} k={m.pop(ks, 10)} r={64} /></Alive>}</OnMap>
        </MapView>
      </View>
      <DayPage x={270} y={980} k={m.pop(dn - 6, 12)} t={m.t} circle={m.lerp([dn, dn + 18], [0, 1])} s={0.8} />
    </Stage>
  );
};

export default Hook;
