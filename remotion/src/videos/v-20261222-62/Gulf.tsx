// Gulf (promise, the sharpen): "और खाड़ी में तो केरलम के लोग घटे, फिर भी असली झटका अभी बाकी है।" The hook's arc splits and lands
// on four Gulf cities on "और" (the UAE's pin biggest), a 'खाड़ी देश' tag drops and crowds of Keralam's travellers land on
// the pins on "खाड़ी", a green Keralam pennant goes up over each crowd on "केरलम", the crowds thin as people turn and walk
// back down the arcs, a red down arrow beside the tag, on "घटे,", and the camera swings back to the covered stack on
// Keralam, which jolts and grows under its cloth, on "झटका".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, Tag, motion } from "../../flat/kit";
import { Alive, Ring } from "../../flat/life";
import { Crowd, FlightArc, MapBeat, MoneyStack, SEA, Travellers, UaeFlag, lit, paramsOf, usePpd, usePts, C } from "./props";

const Pennant: React.FC<{ x: number; y: number; k: number; t: number; seed: number }> = ({ x, y, k, t, seed }) => {
  if (k <= 0) return null;
  const w = Math.sin(t / 5 + seed) * 5;
  return (
    <g transform={`translate(${x} ${y}) scale(${Math.min(1.1, k)})`} data-probe="skip">
      <line x1={0} y1={0} x2={0} y2={-70} stroke={INK} strokeWidth={5} />
      <path d={`M0 -70 L46 ${-58 + w} L0 -46 Z`} fill="#2fb57a" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    </g>
  );
};

const Over: React.FC<{ m: ReturnType<typeof motion>; khadi: string }> = ({ m, khadi }) => {
  const { ker, gulf } = usePts();
  if (!ker) return null;
  const au = m.at("aur", 2), kh = m.at("khadi", 10), kg = m.at("keralam_g", 26), gh = m.at("ghate", 40), jh = m.at("jhatka", 66);
  const thin = m.lerp([gh, gh + 24], [0, 1]);
  const a: [number, number] = [ker[0] - 10, ker[1] - 30];
  const crowdAt = [0, 2];
  const ppd = usePpd();
  const jolt = m.pop(jh, 8, 180);
  return (
    <g>
      {gulf.map((g, i) => g ? (
        <g key={i}>
          <FlightArc a={a} b={g} k={m.lerp([au + i * 3, au + i * 3 + 16], [0, 1])} bend={-160 - i * 30} />
          {m.t < gh ? <Travellers a={a} b={g} from={au + i * 4} t={m.t} n={3} speed={60} bend={-160 - i * 30} s={1.1} /> : null}
          {m.t >= gh ? <Travellers a={g} b={a} from={gh + i * 4} t={m.t} n={2} speed={70} bend={-160 - i * 30} s={1.1} loop={false} /> : null}
          <Alive x={g[0]} y={g[1]} k={m.pop(au + 10 + i * 3, 8)} hit={i === 0 ? au + 30 : undefined} ring="#ffffff" ringR={50}>
            <circle cx={g[0]} cy={g[1]} r={i === 0 ? 26 : 18} fill="#ffcd3a" stroke={INK} strokeWidth={5} />
          </Alive>
        </g>
      ) : null)}
      {crowdAt.map((ci, j) => {
        const g = gulf[ci];
        if (!g) return null;
        return (
          <g key={ci}>
            <Crowd x={g[0] + (j === 0 ? 0 : -10)} y={g[1] - 22} n={4} from={kh + j * 4} t={m.t} s={1.3} gap={40} gone={2.5 * thin} away={[150, 90]} seed={j} />
            <Pennant x={g[0] + 44} y={g[1] - 120} k={m.pop(kg + j * 3, 9)} t={m.t} seed={j} />
          </g>
        );
      })}
      {gulf[0] ? <UaeFlag x={gulf[0][0] - 40} y={gulf[0][1] - 300} w={130} k={m.pop(au + 14, 9)} hit={kh + 4} t={m.t} /> : null}
      <Tag x={230} y={370} w={360} h={96} text={khadi} size={52} k={m.pop(kh, 8)} hit={gh + 2} />
      {thin > 0 ? (
        <g transform={`translate(650 ${410 + 26 * thin}) scale(${0.6 + 0.4 * thin})`} opacity={Math.min(1, thin * 2)} data-probe="skip">
          <path d="M-24 -46 L24 -46 L24 0 L48 0 L0 56 L-48 0 L-24 0 Z" fill="#e8453c" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        </g>
      ) : null}
      {m.t < au + 20 ? (
        <g opacity={1 - m.lerp([au, au + 16], [0, 1])}>
          <Crowd x={ker[0] - 330 * ppd / 80} y={ker[1] + 330 * ppd / 80} n={4} from={-60} t={m.t} s={1.4 * ppd / 80} gap={40} />
          <Crowd x={ker[0] + 10 * ppd / 80} y={ker[1] + 330 * ppd / 80} n={4} from={-60} t={m.t} s={1.4 * ppd / 80} gap={40} seed={1} />
        </g>
      ) : null}
      <MoneyStack x={ker[0] - 170 * ppd / 80} y={ker[1] + 70 * ppd / 80} h={180 * ppd / 80} w={Math.max(70, 200 * ppd / 80)} k={1} t={m.t} />
      <MoneyStack x={ker[0] + 140 * ppd / 80} y={ker[1] + 70 * ppd / 80} h={(580 + 90 * jolt) * ppd / 80} w={Math.max(90, 230 * ppd / 80)} k={1} hit={jh + 2} cover={1} t={m.t + (m.t > jh ? m.t : 0)} />
      <Ring x={ker[0] + 140 * ppd / 80} y={ker[1] - 220 * ppd / 80} r={Math.max(90, 200 * ppd / 80)} ry={Math.max(120, 380 * ppd / 80)} k={m.lerp([jh, jh + 12], [0, 1])} color="#ffe27a" hit={jh + 12} />
    </g>
  );
};

const Gulf: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const { labels } = paramsOf(p);
  return (
    <MapBeat p={p} keys={[[0, C.kerMed], ["aur", SEA, 24], ["ghate", { c: [66.5, 19.0], ppd: 30 }], ["jhatka", { c: [67.5, 17.5], ppd: 32 }, 26]]}
      states={() => ({ Kerala: lit("Kerala") })}>
      {() => <Over m={m} khadi={labels.khadi ?? ""} />}
    </MapBeat>
  );
};
export default Gulf;
