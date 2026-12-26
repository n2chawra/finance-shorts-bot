// East: "पर चौड़ाई कम पड़ी, बंगाल से अरुणाचल तक खाली।" On "चौड़ाई" a width ruler snaps across Argentina's body, short
// of India's width; West Bengal paints gold on "बंगाल" as land left bare, the northeast follows state by state up to
// Arunachal Pradesh on "अरुणाचल", and a "खाली" sign swings onto the bare east on "खाली". The ruler's white part is
// Argentina's width; a red part runs on from its end to India's east edge: the width it lacks. The meter tubes slide
// out of the way as the camera comes in on the east.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Sign } from "../../flat/life";
import type { StateFx } from "../../flat/india";
import { Argentina, F, GOLD, IndiaView, LAT, Meter, OnMap, Rim, TUBE, lerpFrame, Ruler } from "./props";

export const EAST = ["West Bengal", "Sikkim", "Assam", "Meghalaya", "Tripura", "Mizoram", "Manipur", "Nagaland", "Arunachal Pradesh"];
export const eastFx = (k: (i: number) => number, fill = GOLD): Record<string, StateFx> =>
  Object.fromEntries(EAST.map((n, i) => [n, { fill, paint: k(i), from: [88.2, 22.5] as [number, number], lift: 0.3 * k(i) }]));

const East: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ch = m.at("e0", 4), ba = m.at("e1", 22), ar = m.at("e2", 40), kh = m.at("e3", 56);
  const frame = lerpFrame(F.wide, F.east, m.lerp([ba - 6, ba + 20], [0, 1]));
  const k = (i: number) => (i === 0 ? m.lerp([ba, ba + 10], [0, 1]) : m.lerp([ba + 6 + ((ar - ba) * i) / EAST.length, ba + 14 + ((ar - ba) * i) / EAST.length], [0, 1]));
  const away = 420 * m.lerp([ba - 8, ba + 8], [0, 1]);
  const short = m.lerp([ch + 12, ch + 24], [0, 1]);
  return (
    <Stage p={p} bg="#16354d" vignette={0.3}>
      <View zoom={1.03 + m.wave(70, 0.01) + 0.03 * m.pulse(ch + 24, 8)}>
        <IndiaView frame={frame} t={m.t} states={eastFx(k)}>
          <Rim k={1} o={0.5} />
          <Argentina lat={LAT.laid} lift={0.15} />
          <Ruler a={[71.2, 26]} b={[84.2, 26]} k={m.lerp([ch, ch + 12], [0, 1])} color="#ffffff" hit={ch + 12} out={kh + 4} />
          <Ruler a={[84.2, 26]} b={[95.5, 26]} k={short} color="#e8453c" ticks={6} hit={ch + 26} out={kh + 4} />
          <OnMap at={[92.5, 25.6]}>{(x, y) => <Sign x={Math.min(x, 820)} y={y - 30} pole={150} text="खाली" size={60} color="#ffffff" k={m.pop(kh - 2, 12)} hit={kh + 4} />}</OnMap>
        </IndiaView>
        <Meter id="land" x={TUBE.land + away} k={1} level={0.66} t={m.t} label="ज़मीन" />
        <Meter id="people" x={TUBE.people + away} k={1} level={0} t={m.t} label="लोग" color="#f2a33a" q={1} />
      </View>
    </Stage>
  );
};
export default East;
