// Border: "नागालैंड की म्यांमार वाली सीमा, {fact2} लंबी है।" Nagaland pulses and the pot, bed and flags shrink back into
// Longwa's pin on "नागालैंड"; Nagaland's own stretch of the Myanmar border draws itself bright north to south on "सीमा";
// the length sign drops on the line as the figure is spoken and punches on "लंबी".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { At, C, LenSign, Longwa, MapBeat, SIGN, Stretch, paramsOf } from "./props";

const Border: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const { fig } = paramsOf(p);
  const na = m.at("nagaland2", 2), se = m.at("seema", 20), la = m.at("lambi", 60), num = se + 25;
  const shrink = 1 - m.lerp([na, na + 12], [0, 1]);
  return (
    <MapBeat p={p} source keys={[[0, C.longwa], ["seema", C.naga, 30]]} border={() => 1} flagK={() => 0.55 + 0.4 * m.pulse(na + 30, 14)}
      states={() => ({ Nagaland: { fill: "#2fb5a5", lift: 0.15 + 0.35 * m.pulse(na + 6, 12) + 0.25 * m.pulse(la + 4, 12) } })}>
      {() => (
        <g>
          <Stretch state="Nagaland" lat={[27.1, 25.1]} k={m.lerp([se - 2, se + 30], [0, 1])} width={14 + 8 * m.pulse(la + 4, 12)} />
          <Longwa m={m} name="" pinK={1} hit={se + 4} potK={shrink} bedK={shrink} myFlag={shrink} inFlag={shrink} s={1.35} />
          <At at={SIGN.Nagaland!}>{(x, y) => <LenSign x={x} y={y} text={fig.len ?? ""} k={m.pop(num - 4, 9)} hit={la + 2} dx={190} dy={-190} fs={72} />}</At>
        </g>
      )}
    </MapBeat>
  );
};
export default Border;
