// "Follow it, and it flows through {fact2} countries: China, Myanmar, Laos, Thailand, Cambodia and Vietnam." A small
// boat sets off from the top of the river; a counter sign shows the countries; each country fills with its flag on its
// name as the boat floats past it down to Vietnam.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, countText, motion } from "../../flat/kit";
import type { Fill } from "../../flat/map";
import { Boat, Map, River, Signpost, WIDE, mix, useRiver, type Frame } from "./props";

const LIST: { name: string; ev: string; fill: string; at: number }[] = [
  { name: "China", ev: "china", fill: "#de2910", at: 0.3 },
  { name: "Myanmar", ev: "myanmar", fill: "#fecb00", at: 0.45 },
  { name: "Laos", ev: "laos", fill: "#002868", at: 0.55 },
  { name: "Thailand", ev: "thailand", fill: "#a51931", at: 0.66 },
  { name: "Cambodia", ev: "cambodia", fill: "#032ea1", at: 0.85 },
  { name: "Vietnam", ev: "vietnam", fill: "#da251d", at: 1.0 },
];
const NEAR: Frame = { center: [101.8, 18.5], scale: 2300 };
type Params = { fig?: { n?: string } };

const BoatOn: React.FC<{ k: number; t: number }> = ({ k, t }) => {
  const { point } = useRiver();
  const [x, y] = point(k);
  return <Boat x={x} y={y - 8} s={70} t={t} />;
};

const Countries: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fig = (p.beat.params as Params).fig ?? {};
  const fo = m.at("follow", 2), fl = m.at("flows", 14), la = m.at("laos", 70), vi = m.at("vietnam", 120);
  const colors: Record<string, Fill> = {};
  LIST.forEach((c) => {
    const e = m.at(c.ev, 400);
    colors[c.name] = { fill: c.fill, k: m.lerp([e, e + 10], [0.15, 0.9]), flag: c.name, lift: 0.25 * m.pulse(e + 6, 10) };
  });
  const times = LIST.map((c) => m.at(c.ev, 400));
  let bk = m.lerp([fo, times[0]!], [0, 0.3]);
  for (let i = 1; i < LIST.length; i++) if (m.t >= times[i - 1]!) bk = m.lerp([times[i - 1]!, times[i]!], [LIST[i - 1]!.at, LIST[i]!.at]);
  const f = mix(WIDE, NEAR, m.lerp([la - 10, la + 20], [0, 1]) * (1 - 0.3 * m.lerp([vi, vi + 20], [0, 1])));
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.02 + m.wave(80, 0.008)}>
        <Map f={f} colors={colors}>
          <River t={m.t} />
          <BoatOn k={bk} t={m.t} />
        </Map>
      </View>
      <Signpost x={540} y={640} w={460} text={`${countText(fig.n ?? "", m.lerp([fl, fl + 16], [0, 1]))} COUNTRIES`} size={56} k={m.pop(fl, 11)} />
    </Stage>
  );
};
export default Countries;
