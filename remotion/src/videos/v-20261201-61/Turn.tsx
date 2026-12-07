// Turn: "गुजरात समेत बाकी सब राज्यों में बस एक सदन, विधानसभा।" Gujarat traces blue on "गुजरात"; the camera pulls back to
// all of India on "बाकी" and every other state washes pale blue in a wave from west to east; single "विधान सभा" plates pop
// on "एक"; the six two-house states pulse gold on "विधानसभा".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { INDIA_STATES, type StateFx } from "../../flat/india";
import { AtState, COL, F, GJ, MapWith, NamePlate, SIX, lerpF } from "./props";

const ONE = ["Rajasthan", "Madhya Pradesh", "Odisha", "West Bengal"];
// west-to-east order for the wash, by rough longitude
const LON: Record<string, number> = { Gujarat: 71, Rajasthan: 74, Punjab: 75, Haryana: 76, Goa: 74, Kerala: 76, "Tamil Nadu": 78, "Madhya Pradesh": 78, "Himachal Pradesh": 77, Uttarakhand: 79, Chhattisgarh: 82, Odisha: 84, Jharkhand: 85, "West Bengal": 88, Sikkim: 88, Assam: 92, Meghalaya: 91, Tripura: 92, Mizoram: 93, Manipur: 94, Nagaland: 94, "Arunachal Pradesh": 94 };

const Turn: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const gj = m.at("gujarat", 2), bk = m.at("baki", 18), ek = m.at("ek", 36), vs = m.at("vidhansabha", 50);
  const f = lerpF(F.south, F.allBig, m.lerp([0, bk + 18], [0, 1]));
  const states: Record<string, StateFx> = {};
  for (const s of SIX) states[s] = { fill: COL[s]!, lift: 0.25 + 0.4 * m.pulse(vs + 2, 14), trace: m.lerp([vs, vs + 20], [0, 1]) };
  for (const s of INDIA_STATES) {
    if (SIX.includes(s)) continue;
    if (s === GJ) { states[s] = { fill: COL[GJ]!, k: m.lerp([gj, gj + 10], [0, 1]), trace: m.lerp([gj, gj + 22], [0, 1]), traceColor: "#bfe6ff" }; continue; }
    const lon = LON[s] ?? 80;
    states[s] = { fill: "#a9cfe6", k: m.lerp([bk + (lon - 70) * 0.9, bk + (lon - 70) * 0.9 + 10], [0, 1]) };
  }
  return (
    <Stage p={p} bg="#16354d" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.012)}>
        <MapWith f={f} t={m.t} done={[]} cur={states}>
          {[GJ, ...ONE].map((s, i) => (
            <AtState key={s} state={s}>{(x, y) => <NamePlate x={x} y={y - 30} k={m.pop(ek + i * 3 - (s === GJ ? ek - gj - 4 : 0), 10)} text="विधान सभा" t={m.t + i * 4} bg="#d6eeff" size={44} />}</AtState>
          ))}
        </MapWith>
      </View>
    </Stage>
  );
};
export default Turn;
