// Turn: "So who beats Russia? The winner sits in Europe, with islands in three oceans." Back on western Europe, a
// small Russia sign slides away, a gold crown with a question mark drops over one country, its border traces gold,
// the rest of Europe dims; the camera pulls out and far islands light gold in the Atlantic, Indian and Pacific oceans.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, STROKE, Stage, View, motion } from "../../flat/kit";
import { MapPin } from "../../flat/map";
import { Alive, Sign } from "../../flat/life";
import { On, SEA, TZMap, camMix, dataOf } from "./props";

const EU = { center: [4, 47] as [number, number], scale: 1000 };
const WORLD = { center: [-10, 18] as [number, number], scale: 172 };
export const ATLANTIC: [number, number][] = [[-61.5, 16.2], [-61, 14.6], [-53, 4], [-56.3, 46.9]];
export const INDIAN: [number, number][] = [[55.5, -21.1], [45.1, -12.8], [69.5, -49.3]];
export const PACIFIC: [number, number][] = [[-149.5, -17.6], [165.6, -21.3], [-176.2, -13.3], [-109.2, 10.3]];

export const Crown: React.FC<{ x: number; y: number; s?: number; k?: number; hit?: number; mark?: boolean }> = ({ x, y, s = 1, k = 1, hit, mark = true }) => (
  <Alive x={x} y={y} k={k} hit={hit} seed="crown" ring="#ffd84a" ringR={90 * s} shadow={120 * s}>
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M -90 30 L -100 -60 L -50 -15 L 0 -80 L 50 -15 L 100 -60 L 90 30 Z" fill="#ffcf3a" stroke={INK} strokeWidth={STROKE} strokeLinejoin="round" />
      <rect x={-92} y={24} width={184} height={30} rx={8} fill="#e8a91e" stroke={INK} strokeWidth={STROKE} />
      {[-100, 0, 100].map((cx, i) => <circle key={i} cx={cx} cy={i === 1 ? -82 : -62} r={12} fill="#e8453c" stroke={INK} strokeWidth={4} />)}
      {mark ? <text x={0} y={14} fontFamily="Poppins" fontWeight={900} fontSize={90} textAnchor="middle" fill={INK}>?</text> : null}
    </g>
  </Alive>
);

const Winner: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const d = dataOf(p);
  const wh = m.at("who", 2), be = m.at("beats", 10), wi = m.at("winner", 26), si = m.at("sits", 34), eu = m.at("europe", 42), is = m.at("islands", 56), th = m.at("three", 66), oc = m.at("oceans", 74);
  const cam = camMix(EU, WORLD, m.lerp([is - 4, is + 22], [0, 1]));
  const W = p.tl.width, H = p.tl.height;
  const all = [...ATLANTIC, ...INDIAN, ...PACIFIC];
  const when = (i: number) => (i < ATLANTIC.length ? is + 8 + i * 3 : i < ATLANTIC.length + INDIAN.length ? th + (i - ATLANTIC.length) * 3 : oc + (i - ATLANTIC.length - INDIAN.length) * 3);
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <TZMap w={W} h={H} center={cam.center} scale={cam.scale} data={d} focus={["France"]} dim={m.lerp([eu, eu + 14], [0, 1])}
          extra={{ France: { fill: "#d9483b", k: 1, trace: m.lerp([si, si + 22], [0, 1]), traceColor: "#ffd84a", lift: m.lerp([wi, wi + 14], [0, 0.5]) } }}>
          <On at={[2.5, 49]} draw={(x, y) => <Crown x={x} y={y - 150} s={Math.max(0.9, 1.1 * (cam.scale / 1000) ** 0.4)} k={m.pop(wi - 2)} hit={si} />} />
          {all.map((ll, i) => <MapPin key={i} at={ll} k={m.pop(when(i))} color="#ffd84a" r={22} />)}
        </TZMap>
        <Sign x={m.lerp([wh, be + 10], [540, -400])} y={520} text="RUSSIA" size={60} w={380} h={110} pole={120} k={m.pop(wh - 4)} />
      </View>
    </Stage>
  );
};
export default Winner;
