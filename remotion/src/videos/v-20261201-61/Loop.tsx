// Loop: "आपके स्टेट में एक सदन या दो? और महाराष्ट्र के पास?" The filled map lifts on "आपके", a one-plate bubble pops on
// "एक" and a two-plate bubble on "दो"; on "महाराष्ट्र" the camera pushes back to Maharashtra and Gujarat as in frame 0.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { AtState, COL, F, GJ, MH, MapWith, NamePlate, PlateBubble, SIX, TN, lerpF } from "./props";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ap = m.at("aapke", 2), ek = m.at("ek", 14), d2 = m.at("do", 26), mh = m.at("maha", 36);
  const back = m.lerp([mh - 4, m.end - 4], [0, 1]);
  const f = lerpF(lerpF(F.tn, F.allBig, m.lerp([0, ap + 16], [0, 1])), F.hook, back);
  const cur = Object.fromEntries(SIX.filter((s) => s !== MH).map((s) => [s, { fill: COL[s]!, k: 1 - back, lift: 0.25 * (1 - back) }]));
  const gone = 1 - m.lerp([mh, mh + 10], [0, 1]);
  return (
    <Stage p={p} bg="#16354d" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.012)}>
        <MapWith f={f} t={m.t} done={[]} cur={{ ...cur, [MH]: { fill: COL[MH]!, lift: 0.25 + 0.2 * m.pulse(ap + 4, 14) }, [GJ]: { fill: COL[GJ]!, k: Math.max(m.lerp([ap, ap + 12], [0, 1]) * (1 - back), m.lerp([mh, m.end - 4], [0, 1])) }, [TN]: { fill: COL[TN]!, k: 1 - back } }}>
          <AtState state={MH}>{(x, y) => (
            <g>
              <NamePlate x={x + 70} y={y - 60} k={m.lerp([mh, m.end - 6], [0, 1])} text="विधान सभा" t={m.t} bg="#ffe2c9" />
              <NamePlate x={x + 70} y={y + 100} k={m.lerp([mh + 4, m.end - 4], [0, 1])} text="विधान परिषद" t={m.t + 7} bg="#ffc43d" />
            </g>
          )}</AtState>
          <AtState state={GJ}>{(x, y) => (
            <g>
              <NamePlate x={x - 20} y={y - 30} k={m.lerp([mh + 6, m.end - 4], [0, 1])} text="विधान सभा" t={m.t + 3} bg="#d6eeff" />
              <NamePlate x={x - 20} y={y + 110} k={m.lerp([mh + 8, m.end - 2], [0, 1])} text="विधान परिषद" t={m.t + 5} empty />
            </g>
          )}</AtState>
        </MapWith>
      </View>
      <g opacity={gone}>
        <PlateBubble x={300} y={330} k={m.pop(ek, 10)} n={1} word="एक" t={m.t} />
        <PlateBubble x={760} y={330} k={m.pop(d2, 10)} n={2} word="दो" t={m.t} />
      </g>
    </Stage>
  );
};
export default Loop;
