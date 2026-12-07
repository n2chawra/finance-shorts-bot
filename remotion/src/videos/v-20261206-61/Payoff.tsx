// "और मणिपुर, मेघालय, त्रिपुरा? हर साल जनवरी में तीनों एक ही दिन अपना स्टेटहुड डे मनाते हैं।" Night over the three
// states: each bobs on its name; the जनवरी page drops on "जनवरी"; strings join the three to one day on "तीनों"; the day
// is ringed on "दिन"; fireworks burst over each on "स्टेटहुड" and again on "मनाते".
import React from "react";
import { Alive } from "../../flat/life";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { StateTag, type StateFx } from "../../flat/india";
import { useAt } from "../../flat/map";
import { AT, DayPage, F, Firework, MN, MN_C, ML, ML_C, TR, TR_C, MapView, Str, lerpFrame } from "./props";

const Fx: React.FC<{ s: number; m2: number; t: number }> = ({ s, m2 }) => {
  const at = useAt();
  const pts: [[number, number], string][] = [[AT[MN]!, MN_C], [AT[ML]!, ML_C], [AT[TR]!, TR_C]];
  return (
    <>
      {pts.map(([ll, c], i) => {
        const xy = at(ll);
        if (!xy) return null;
        return (
          <g key={i}>
            <Firework x={xy[0]} y={xy[1] - 220} k={s} color={c} />
            <Firework x={xy[0] + 70} y={xy[1] - 300} k={m2 - i * 0.12} color="#ffd84a" r={100} />
          </g>
        );
      })}
    </>
  );
};

const Strings: React.FC<{ k: number; t: number }> = ({ k, t }) => {
  const at = useAt();
  return (
    <>
      {[AT[MN]!, AT[ML]!, AT[TR]!].map((ll, i) => {
        const xy = at(ll);
        return xy ? <Str key={i} x1={xy[0]} y1={xy[1]} x2={240} y2={1020} k={k - i * 0.1} t={t + i * 10} /> : null;
      })}
    </>
  );
};

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const mn = m.at("manipur", 4), ml = m.at("meghalaya", 12), tr = m.at("tripura", 20), jn = m.at("janvari", 34), tn = m.at("teenon", 44), dn = m.at("din", 54), sh = m.at("statehood", 66), mt = m.at("manate", 80);
  const frame = lerpFrame(lerpFrame(F.three, F.threeClose, m.lerp([jn - 4, jn + 14], [0, 0.7])), F.three, m.lerp([sh, sh + 20], [0, 1]));
  const states: Record<string, StateFx> = {
    [MN]: { fill: MN_C, lift: 0.4 + 0.5 * m.pulse(mn + 4, 10) },
    [ML]: { fill: ML_C, lift: 0.4 + 0.5 * m.pulse(ml + 4, 10) },
    [TR]: { fill: TR_C, lift: 0.4 + 0.5 * m.pulse(tr + 4, 10) },
  };
  return (
    <Stage p={p} bg="#121c33" vignette={0.36}>
      <View zoom={1.02 + m.wave(80, 0.01) + 0.03 * m.pulse(sh + 2, 7)}>
        <MapView frame={frame} states={states} dim={0.62}>
          <StateTag state={MN} at={AT[MN]} k={1 + 0.15 * m.pulse(mn, 10)} size={52} dy={-40} bg={MN_C} />
          <StateTag state={ML} at={AT[ML]} k={1 + 0.15 * m.pulse(ml, 10)} size={52} dy={-40} bg={ML_C} />
          <StateTag state={TR} at={AT[TR]} k={1 + 0.15 * m.pulse(tr, 10)} size={52} dy={-40} bg={TR_C} />
          <Strings k={m.lerp([tn, tn + 16], [0, 1]) * (1 - m.lerp([sh, sh + 10], [0, 1]))} t={m.t} />
          <Fx s={m.lerp([sh, sh + 30], [0, 1.4])} m2={m.lerp([mt, mt + 30], [0, 1.4])} t={m.t} />
        </MapView>
      </View>
      <Alive x={240} y={1150} hit={dn}><DayPage x={240} y={930} k={m.pop(jn - 4, 12)} t={m.t} circle={m.lerp([dn, dn + 16], [0, 1])} month="जनवरी" s={0.75} /></Alive>
    </Stage>
  );
};

export default Payoff;
