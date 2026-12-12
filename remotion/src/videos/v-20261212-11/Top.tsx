// Turn: "So who touches the most? Russia and China, {fact1} countries each." Asia wide: a crown drops on "who", every
// country outside the top band dims on "most"; Russia traces in its flag and pins drop on its neighbours while its sign
// rolls up; then China does the same; on "each" both signs sit on the same count and punch together.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, STROKE, Stage, View, motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { CountSign, NbMap, On, Pins, SEA, camMix, dataOf, dropK, figOf, spots } from "./props";

const ASIA = { center: [78, 44] as [number, number], scale: 330 };
const CLOSE = { center: [92, 40] as [number, number], scale: 400 };
const RU = ["Norway", "Finland", "Estonia", "Latvia", "Lithuania", "Poland", "Belarus", "Ukraine", "Georgia", "Azerbaijan", "Kazakhstan", "Mongolia", "China", "North Korea"];
const CN = ["Russia", "Mongolia", "North Korea", "Vietnam", "Laos", "Myanmar", "India", "Bhutan", "Nepal", "Pakistan", "Afghanistan", "Tajikistan", "Kyrgyzstan", "Kazakhstan"];

const Crown: React.FC<{ x: number; y: number; s?: number; k?: number; hit?: number }> = ({ x, y, s = 1, k = 1, hit }) => (
  <Alive x={x} y={y} k={k} hit={hit} seed="crown" ring="#ffd84a" ringR={90 * s} shadow={100 * s}>
    <path d={`M ${x - 90 * s} ${y + 40 * s} L ${x - 100 * s} ${y - 50 * s} L ${x - 45 * s} ${y - 5 * s} L ${x} ${y - 70 * s} L ${x + 45 * s} ${y - 5 * s} L ${x + 100 * s} ${y - 50 * s} L ${x + 90 * s} ${y + 40 * s} Z`} fill="#ffd84a" stroke={INK} strokeWidth={STROKE * 1.2} strokeLinejoin="round" />
    <circle cx={x} cy={y + 12 * s} r={14 * s} fill="#d9483b" stroke={INK} strokeWidth={3} />
  </Alive>
);

const Top: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const d = dataOf(p), fig = figOf(p);
  const wh = m.at("who", 2), mo = m.at("most", 20), ru = m.at("russia", 40), cn = m.at("china", 60), ea = m.at("each", 90);
  const cam = camMix(ASIA, CLOSE, m.lerp([cn, cn + 24], [0, 1]));
  const ruSpan = Math.max(12, cn - ru - 2), cnSpan = Math.max(12, ea - cn - 4);
  const kr = dropK(m.t, ru, ruSpan, 14), kc = dropK(m.t, cn, cnSpan, 14);
  const W = p.tl.width, H = p.tl.height;
  const top = Object.keys(d.values).filter((n) => d.values[n] === d.values.China);
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <NbMap w={W} h={H} center={cam.center} scale={cam.scale} data={d} focus={top} dim={m.lerp([mo, mo + 14], [0, 0.65])}
          flagged={{
            Russia: { flag: "Russia", trace: m.lerp([ru, ru + 20], [0, 1]), lift: 0.25 + 0.3 * m.pulse(ea, 14) },
            China: { flag: "China", trace: m.lerp([cn, cn + 18], [0, 1]), lift: 0.25 + 0.3 * m.pulse(ea, 14) },
          }}>
          <Pins spots={spots(RU)} t={m.t} from={ru} span={ruSpan} color="#ffd84a" r={20} />
          <Pins spots={spots(CN)} t={m.t} from={cn} span={cnSpan} color="#7fe3ff" r={20} />
          <On at={[60, 52]} draw={(x, y) => <Crown x={Math.min(Math.max(x, 200), 880)} y={Math.max(y - 260, 300)} k={m.pop(wh)} hit={ea} />} />
          <On at={[100, 64]} draw={(x, y) => (
            <CountSign x={Math.min(Math.max(x, 340), 740)} y={Math.max(y - 60, 360)} fig={fig.n ?? ""} k={kr} word="RUSSIA" show={m.pop(ru)} hit={ea} w={520} />
          )} />
          <On at={[104, 30]} draw={(x, y) => (
            <CountSign x={Math.min(Math.max(x, 340), 740)} y={Math.min(Math.max(y + 40, 700), 1250)} fig={fig.n ?? ""} k={kc} word="CHINA" show={m.pop(cn)} hit={ea} w={520} />
          )} />
        </NbMap>
      </View>
    </Stage>
  );
};
export default Top;
