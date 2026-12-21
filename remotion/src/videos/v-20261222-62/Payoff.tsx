// Payoff: "ये केरलम सरकार की पूरी सालाना आमदनी का भी {fact7} गुना! राज्य की कुल कमाई का, {fact5}।" The towering Gulf stack slides
// next to Keralam's treasury on "ये", the treasury's own income stack rises beside it, clearly shorter, on "सरकार", a 'गुना'
// badge stamps on the gap on "आमदनी", the treasury stack sinks under the Gulf stack's shadow on "गुना!", the camera pulls up to
// all of Keralam on "राज्य", and the income pie rolls in with the Gulf wedge filling on "कमाई".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, STROKE, Tag, motion } from "../../flat/kit";
import { Alive, Stamp } from "../../flat/life";
import { At, CITY, MapBeat, MoneyStack, NoteStream, Pie, UaeFlag, lit, paramsOf, pctOf } from "./props";

const Treasury: React.FC<{ x: number; y: number; k: number; hit?: number }> = ({ x, y, k, hit }) => (
  <Alive x={x} y={y} k={k} hit={hit} idle={0.3} shadow={240}>
    <path d={`M${x - 130} ${y - 170} L${x} ${y - 240} L${x + 130} ${y - 170} Z`} fill="#e7d3a8" stroke={INK} strokeWidth={STROKE} strokeLinejoin="round" />
    <rect x={x - 120} y={y - 170} width={240} height={24} fill="#f4e9cf" stroke={INK} strokeWidth={4} />
    {[0, 1, 2, 3].map((i) => <rect key={i} x={x - 104 + i * 62} y={y - 146} width={22} height={126} fill="#f4e9cf" stroke={INK} strokeWidth={4} />)}
    <rect x={x - 135} y={y - 22} width={270} height={22} fill="#e7d3a8" stroke={INK} strokeWidth={4} />
    <rect x={x - 150} y={y - 6} width={300} height={10} fill="#d9c38f" stroke={INK} strokeWidth={3} />
    <rect x={x - 26} y={y - 100} width={52} height={78} rx={24} fill="#6b4a2a" stroke={INK} strokeWidth={4} />
    <line x1={x} y1={y - 240} x2={x} y2={y - 330} stroke={INK} strokeWidth={6} />
    <path d={`M${x} ${y - 330} L${x + 70} ${y - 312} L${x} ${y - 292} Z`} fill="#2fb57a" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
  </Alive>
);

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const { fig, labels } = paramsOf(p);
  const ye = m.at("ye", 2), sr = m.at("sarkar", 16), am = m.at("aamdani", 40), gu = m.at("guna", 70), rj = m.at("rajya", 84), km = m.at("kamai", 100);
  const shade = m.lerp([gu, gu + 14], [0, 1]);
  // the treasury's stack is the Gulf stack's height over the ratio the code computed (only reads the figure string)
  const r = parseFloat((fig.ratio ?? "").replace(/[^0-9.]/g, ""));
  const hT = Number.isFinite(r) && r > 0 ? 480 / r : 280;
  const cmp = m.lerp([am - 6, am + 12], [0, 1]);
  const pieK = m.lerp([km - 4, km + 6], [0, 1]);
  return (
    <MapBeat p={p} keys={[[0, { c: [76.6, 12.0], ppd: 100 }], ["sarkar", { c: [76.2, 11.6], ppd: 84 }], ["aamdani", { c: [76.0, 11.8], ppd: 104 }], ["rajya", { c: [76.3, 10.6], ppd: 70 }, 26]]}
      states={() => ({ Kerala: { ...lit("Kerala"), lift: 0.3 * m.pulse(rj + 4, 14) } })}>
      {() => (
        <At at={CITY.Keralam!}>{(x, y) => (
          <g opacity={1 - 0.75 * pieK}>
            <MoneyStack x={x + 180 - 100 * m.lerp([ye, ye + 16], [0, 1])} y={y + 60} h={480} w={200} k={1} hit={ye + 2} t={m.t} />
            <UaeFlag x={x + 180 - 100 * m.lerp([ye, ye + 16], [0, 1]) + 63} y={y + 60 - 480 - 27 - 120} w={110} k={1} t={m.t} />
            <Treasury x={x - 360} y={y + 60} k={m.pop(ye + 4, 9)} hit={sr} />
            <MoneyStack x={x - 160} y={y + 60} h={hT * m.pop(sr, 12, 120)} w={150} k={m.lerp([sr - 2, sr + 2], [0, 1])} hit={gu + 2} t={m.t} />
            {shade > 0 ? <rect data-probe="skip" x={x - 245} y={y + 60 - hT - 6} width={170} height={hT + 8} rx={6} fill="#10202c" opacity={0.3 * shade} /> : null}
            {cmp > 0 ? (
              <g data-probe="skip" opacity={Math.min(1, cmp * 2)}>
                <line x1={x - 245} y1={y + 60 - hT} x2={x - 245 + 440 * cmp} y2={y + 60 - hT} stroke="#ffffff" strokeWidth={9} strokeDasharray="22 12" />
                <line x1={x + 200} y1={y + 60 - hT} x2={x + 200} y2={y + 60 - hT - (480 - hT) * cmp} stroke="#ffe27a" strokeWidth={16} strokeLinecap="round" />
                <path d={`M${x + 182} ${y + 74 - hT - (480 - hT) * cmp} l18 -30 l18 30 Z`} fill="#ffe27a" stroke={INK} strokeWidth={3} />
              </g>
            ) : null}
            <Tag x={x - 300} y={y + 140} w={480} h={88} text={labels.sarkar ?? ""} size={46} k={m.pop(sr + 6, 8)} />
            <Stamp x={x + 80} y={y - 560} text={`${fig.ratio ?? ""} ×`} size={76} color="#b8860b" bg="#fff3b0" k={m.pop(am, 6)} hit={gu} />
          </g>
        )}</At>
      )}
      {/* the pie sits over the middle of Keralam once the camera pulls up */}
    </MapBeat>
  );
};

const PayoffWithPie: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const { fig, labels } = paramsOf(p);
  const km = m.at("kamai", 100);
  const pieK = m.lerp([km - 4, km + 6], [0, 1]);
  return (
    <>
      <Payoff {...p} />
      <svg viewBox="0 0 1080 1920" width="100%" height="100%" style={{ position: "absolute", inset: 0 }}>
        <NoteStream a={[-80, 420]} b={[540 + 140 * Math.sin(Math.PI * pctOf(fig.share)), 780 - 140 * Math.cos(Math.PI * pctOf(fig.share))]} from={km} t={m.t} dur={30} n={10} bend={-200} s={1.3} />
        <Pie x={540} y={780} r={270} frac={pctOf(fig.share)} k={m.lerp([km + 4, km + 26], [0, 1])} base={pieK} hit={km + 26} />
        <Tag x={330} y={1100} w={420} h={96} text={`${labels.kamai ?? ""} ${fig.share ?? ""}`} size={50} k={m.pop(km + 20, 8)} />
      </svg>
    </>
  );
};
export default PayoffWithPie;
