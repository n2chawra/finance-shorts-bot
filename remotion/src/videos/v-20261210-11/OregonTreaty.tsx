// Build: "In {fact3}, the Oregon Treaty ran the same line straight on to the Pacific." A treaty scroll unrolls on the Oregon
// Country, the year sign swings in beside it (params.fig), the line's head lights again at the Rockies and the quill rides
// it west over the peaks; it reaches the coast and a ripple rings out on the sea as the camera closes in.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, Stage, View, motion } from "../../flat/kit";
import { Quill } from "../../flat/mapmaker";
import { Ring, Sign } from "../../flat/life";
import { LINE_1818, LINE_1846, Line, Map, On, ROCKIES, Ridge, SEA, mix, pair, type Frame } from "./props";

const WIDEF: Frame = { center: [-118.5, 48.6], scale: 1500 };
const MIDF: Frame = { center: [-118.5, 49.2], scale: 2300 };
const COASTF: Frame = { center: [-122.0, 49.0], scale: 3600 };

const Scroll: React.FC<{ x: number; y: number; k: number }> = ({ x, y, k }) => {
  if (k <= 0) return null;
  const h = 260 * Math.min(1, k), w = 230;
  return (
    <g opacity={Math.min(1, k * 2)}>
      <rect x={x - w / 2 + 8} y={y - 140 + 10} width={w} height={h} rx={10} fill={INK} opacity={0.25} />
      <rect x={x - w / 2} y={y - 140} width={w} height={h} rx={10} fill="#f3e3bd" stroke={INK} strokeWidth={5} />
      {[0, 1, 2, 3, 4].map((i) => (y - 100 + i * 42 < y - 140 + h - 20 ? <line key={i} x1={x - 80} y1={y - 100 + i * 42} x2={x + (i === 4 ? 10 : 80)} y2={y - 100 + i * 42} stroke="#8a6b3a" strokeWidth={7} strokeLinecap="round" /> : null))}
      <rect x={x - w / 2 - 14} y={y - 156} width={w + 28} height={30} rx={15} fill="#d9b874" stroke={INK} strokeWidth={5} />
      <rect x={x - w / 2 - 14} y={y - 140 + h - 14} width={w + 28} height={30} rx={15} fill="#d9b874" stroke={INK} strokeWidth={5} />
      <circle cx={x + 60} cy={y - 140 + h - 40} r={22} fill="#c0392b" stroke={INK} strokeWidth={4} opacity={k >= 1 ? 1 : 0} />
    </g>
  );
};

const OregonTreaty: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fig = (p.beat.params as { fig?: { year?: string } }).fig ?? {};
  const or = m.at("oregon", 8), tr = m.at("treaty", 18), sa = m.at("same", 32), st = m.at("straight", 42), pa = m.at("pacific", 64);
  const f1 = mix(WIDEF, MIDF, m.lerp([sa - 2, sa + 20], [0, 1]));
  const f = mix(f1, COASTF, m.lerp([pa - 6, pa + 18], [0, 1]));
  const ink = m.lerp([st - 4, pa], [0, 1]);
  const head = LINE_1846[Math.min(LINE_1846.length - 1, Math.round(ink * (LINE_1846.length - 1)))]!;
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <Map f={f} colors={pair({ us: { k: 0.6 }, ca: { k: 0.6 } })}>
          <Ridge via={ROCKIES} k={1} s={f.scale > 2000 ? 40 : 30} />
          <Line via={LINE_1818} k={1} width={12} glow={0.3} />
          <On at={[-114.1, 49]} draw={(x, y) => <Ring x={x} y={y} r={70} k={m.lerp([sa, sa + 12], [0, 1])} hit={sa} color="#ffd84a" width={9} out={st + 10} />} />
          <Line via={LINE_1846} k={ink} width={13} glow={0.5 + 0.5 * m.pulse(pa, 14)} head />
          <On at={head} draw={(x, y) => ink > 0 && ink < 1 ? <Quill x={x} y={y} rot={35} size={3.2} flutter={m.wave(10, 1)} /> : null} />
          <On at={[-123.03, 49]} draw={(x, y) => <Ring x={x - 10} y={y} r={90} k={m.lerp([pa, pa + 10], [0, 1])} hit={pa} color="#ffffff" width={8} />} />
          <On at={[-119.5, 46.6]} draw={(x, y) => <Scroll x={Math.max(x, 220)} y={Math.min(y, 1260)} k={m.lerp([or - 2, or + 14], [0, 1]) * (1 - m.lerp([pa - 6, pa + 4], [0, 1]))} />} />
          <On at={[-115.5, 52.2]} draw={(x, y) => <Sign x={Math.min(Math.max(x, 300), 720)} y={Math.max(y, 520)} text={fig.year ?? ""} size={70} h={130} pole={150} k={m.pop(tr - 2)} hit={tr + 12} out={pa} />} />
        </Map>
      </View>
    </Stage>
  );
};
export default OregonTreaty;
