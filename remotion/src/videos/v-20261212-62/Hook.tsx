// Hook: "मौर्य साम्राज्य की सरहद आज के भारत के बाहर तक जाती थी।" Frame 0: today's official India map close on Bihar, the
// Patna pin glowing, the ochre empire already spreading from it. Bihar flashes and the pin ripples on "मौर्य", the
// dashed edge draws round on "सरहद", the camera pulls back on "आज", India's outline traces on "भारत", the edge pushes
// past the western border on "बाहर" and a question badge pops on Kandahar on "जाती".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { MapPin } from "../../flat/map";
import { BorderLine } from "../../flat/india";
import { Approx, Badge, EdgeDraw, Empire, F, GOLD, KANDAHAR, Map, OnMap, PATNA, dirs, lerpFrame } from "./props";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ma = m.at("maurya", 0), sa = m.at("sarhad", 10), aa = m.at("aaj", 22), bh = m.at("bharat", 34), ba = m.at("bahar", 46), ja = m.at("jaati", 58);
  const frame = lerpFrame(F.bihar, F.wide, m.lerp([aa - 4, aa + 30], [0, 1]));
  const grow = m.lerp([0, sa], [0.05, 0.16]) + m.lerp([sa, aa + 16], [0, 0.39]);
  const west = m.lerp([ba - 4, ja + 10], [0, 1]);
  return (
    <Stage p={p} bg="#1d3a52" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <Map frame={frame} states={{ Bihar: { fill: GOLD, lift: 0.6 + 0.4 * m.pulse(ma + 4, 16), trace: 1 }, ...(m.t >= bh ? {} : {}) }}>
          <Empire reach={dirs(grow, grow * 0.9, grow + west * 0.5, grow * 0.5)} />
          {/* "भारत": today's India's western border lights up, so "बाहर" has a line to cross */}
          <BorderLine name="Pakistan" k={m.lerp([bh - 2, bh + 18], [0, 1])} color="#ffffff" width={10} />
          <EdgeDraw k={m.lerp([sa, ja + 6], [0, 1])} />
          <Alive x={540} y={900} hit={ma + 2}><MapPin at={PATNA} k={1} color="#d8432f" hit={ma + 2} /></Alive>
          <OnMap at={[74, 21]}>{(x, y) => <Approx x={x} y={y} k={m.pop(bh, 9)} />}</OnMap>
          <OnMap at={KANDAHAR}>{(x, y) => <Alive x={x} y={y} hit={ja + 6}><Badge x={x + 30} y={y - 90} k={m.pop(ja, 9)} t={m.t} /></Alive>}</OnMap>
        </Map>
      </View>
    </Stage>
  );
};

export default Hook;
