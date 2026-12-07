// "तो श्रीलंका? तमिलनाडु के ठीक बगल में, ये तो बराबर दिखता है।" Sri Lanka traces and fills maroon on its name; Tamil
// Nadu paints orange on "तमिलनाडु"; a dotted line spans the strait on "बगल"; a question mark pops between them on
// "बराबर".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { Neighbour, SeaRipples, StateTag } from "../../flat/india";
import { useAt } from "../../flat/map";
import { F, LK_C, STRAIT, MapView, OnMap, Question, TN, TN_C, lerpFrame } from "./props";

const Strait: React.FC<{ k: number }> = ({ k }) => {
  const at = useAt();
  const a = at([79.3, 10.0]), b = at([80.1, 9.4]);
  if (!a || !b || k <= 0) return null;
  const q = Math.min(1, k);
  return <line data-probe="skip" x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * q} y2={a[1] + (b[1] - a[1]) * q} stroke="#ffffff" strokeWidth={12} strokeDasharray="4 18" strokeLinecap="round" />;
};

const Lanka: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const lk = m.at("lanka", 2), tn = m.at("tamilnadu", 14), bg = m.at("bagal", 28), bb = m.at("barabar", 40);
  const frame = lerpFrame(F.south, STRAIT, m.lerp([0, bg + 16], [0.5, 1]));
  return (
    <Stage p={p} bg="#14324a" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01) + 0.03 * m.pulse(bb + 2, 7)}>
        <MapView frame={frame} states={{ [TN]: { fill: TN_C, k: 0.7 + 0.3 * m.lerp([tn, tn + 12], [0, 1]), lift: 0.3 + 0.4 * m.pulse(tn + 6, 10) } }}>
          <SeaRipples t={m.t} />
          <Neighbour name="Sri Lanka" fill={LK_C} k={m.lerp([lk, lk + 12], [0.85, 1])} lift={0.3 + 0.4 * m.pulse(lk + 6, 10)} />
          <StateTag state={TN} k={m.pop(tn, 10)} size={52} dy={60} bg={TN_C} />
          <StateTag state={TN} text="श्रीलंका" at={[80.7, 7.8]} k={m.pop(lk + 4, 10)} size={52} dy={-70} bg="#ffffff" />
          <Strait k={m.lerp([bg, bg + 12], [0, 1])} />
          <OnMap at={[80.0, 10.6]}>{(x, y) => <Alive x={x} y={y} hit={bb + 6}><Question x={x} y={y} k={m.pop(bb, 10)} r={58} /></Alive>}</OnMap>
        </MapView>
      </View>
    </Stage>
  );
};

export default Lanka;
