// Hook: "यूपी का एक सांसद कितने लोगों का? और केरलम का?" Frame 0: India's official map at night, UP (teal) and Keralam
// (sand) lit, each tied to a round lens of the same size holding its one Lok Sabha chair. UP traces and its lens punches
// on "यूपी", its MP's chair bounces on "सांसद", people pour into UP's lens round the chair and a question badge pops on
// "लोगों"; the camera eases a little south on "और", Keralam traces, its lens punches, people pour into it and the same
// badge pops on "केरलम". Only the crowds differ; the two lenses carry equal weight.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { Ask, F, KER, LENS_KER, LENS_UP, Lens, MapView, OnMap, SAND, TEAL, UP, lerpFrame, states } from "./props";


const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const up = m.at("hoo0", 2), sa = m.at("hoo1", 14), lo = m.at("hoo2", 26), au = m.at("hoo3", 40), ke = m.at("hoo4", 50);
  const frame = lerpFrame(F.india, lerpFrame(F.india, F.south, 0.08), m.lerp([au - 4, ke + 16], [0, 1]));
  const ku = 1 + 0.12 * m.pulse(up + 3, 6) + 0.08 * m.pulse(sa + 3, 6);
  const kk = 1 + 0.12 * m.pulse(ke + 3, 6);
  return (
    <Stage p={p} bg="#0f2235" vignette={0.35}>
      <View zoom={1.03 + m.wave(80, 0.008)}>
        <MapView frame={frame} states={states(
          { trace: m.lerp([up, up + 20], [0, 1]), lift: m.lerp([up, up + 10], [0.3, 0.7]) },
          { trace: m.lerp([ke, ke + 20], [0, 1]), lift: m.lerp([ke, ke + 10], [0.3, 0.7]) },
        )}>
          <OnMap at={UP}>{(x, y) => (
            <Lens lx={LENS_UP[0]} ly={LENS_UP[1]} sx={x} sy={y} k={ku} crowd={m.lerp([lo - 6, lo + 26], [0, 1])} n={84} t={m.t} rim={TEAL} seed="hu" label="यूपी" />
          )}</OnMap>
          <OnMap at={KER}>{(x, y) => (
            <Lens lx={LENS_KER[0]} ly={LENS_KER[1]} sx={x} sy={y} k={kk} crowd={m.lerp([ke + 4, ke + 30], [0, 1])} n={56} t={m.t} rim={SAND} seed="hk" dot="#fff3df" label="केरलम" />
          )}</OnMap>
        </MapView>
        <Alive x={LENS_UP[0] + 170} y={LENS_UP[1] - 150} hit={lo + 10}><Ask x={LENS_UP[0] + 170} y={LENS_UP[1] - 150} k={m.pop(lo, 10)} r={58} /></Alive>
        <Alive x={LENS_KER[0] + 170} y={LENS_KER[1] - 150} hit={ke + 24}><Ask x={LENS_KER[0] + 170} y={LENS_KER[1] - 150} k={m.pop(ke + 14, 10)} r={58} /></Alive>
      </View>
    </Stage>
  );
};
export default Hook;
