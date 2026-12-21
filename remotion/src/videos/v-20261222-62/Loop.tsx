// Loop: "आपके घर से कोई खाड़ी में है? केरलम से उतने ही लोग…" The camera pulls back to India and the Gulf with every arc glowing
// on "आपके", travellers run up every arc again on "खाड़ी", the camera pushes into Keralam and the cloth drops back over the
// tall stack on "केरलम", and the first travellers set off up the arc on "लोग…" (frame 0 of the hook).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { C, Crowd, FlightArc, MapBeat, MoneyStack, SEA, Travellers, lit, paramsOf, usePts } from "./props";

const Over: React.FC<{ m: ReturnType<typeof motion>; q: string }> = ({ m, q }) => {
  const { ker, gulf } = usePts();
  if (!ker) return null;
  const kh = m.at("khadi2", 20), kr = m.at("keralam3", 44);
  const a: [number, number] = [ker[0] - 10, ker[1] - 30];
  const cover = m.lerp([kr + 4, kr + 18], [0, 1]);
  return (
    <g>
      {gulf.map((g, i) => g ? (
        <g key={i}>
          <FlightArc a={a} b={g} k={1} bend={-160 - i * 30} />
          <Travellers a={a} b={g} from={kh + i * 3} t={m.t} n={4} speed={60} bend={-160 - i * 30} s={1.1} />
        </g>
      ) : null)}
      <MoneyStack x={ker[0] - 170} y={ker[1] + 70} h={130 * m.pop(kr - 4, 12, 140)} w={200} k={1} t={m.t} />
      <MoneyStack x={ker[0] + 140} y={ker[1] + 70} h={360 * m.pop(kr, 12, 140)} w={230} k={1} hit={kr + 18} cover={cover} t={m.t} label={q} />
      <Crowd x={ker[0] - 330} y={ker[1] + 330} n={4} from={kr + 6} t={m.t} s={1.4} gap={40} />
    </g>
  );
};

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const { labels } = paramsOf(p);
  return (
    <MapBeat p={p} keys={[[0, { c: [76.3, 10.6], ppd: 70 }], ["aapke", SEA, 30], ["keralam3", C.kerClose, 26]]}
      states={() => ({ Kerala: { ...lit("Kerala"), lift: 0.3 * m.pulse(m.at("keralam3", 44) + 6, 14) } })}>
      {() => <Over m={m} q={labels.q ?? "?"} />}
    </MapBeat>
  );
};
export default Loop;
