// "China, one of the widest countries on Earth, keeps just one." East Asia: China traces in its flag, a measuring
// tape runs across it west to east, the camera pushes in and one big clock lands on Beijing with China's card.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, Stage, View, motion } from "../../flat/kit";
import { useAt } from "../../flat/map";
import { Callout } from "../../flat/choropleth";
import { Clock, On, SEA, TZMap, camMix, dataOf } from "./props";

const EA = { center: [104, 36] as [number, number], scale: 700 };
const CLOSE = { center: [106, 36] as [number, number], scale: 820 };

const Tape: React.FC<{ a: [number, number]; b: [number, number]; k: number }> = ({ a, b, k }) => {
  const at = useAt();
  const pa = at(a), pb = at(b);
  if (!pa || !pb || k <= 0) return null;
  const x2 = pa[0] + (pb[0] - pa[0]) * k, y2 = pa[1] + (pb[1] - pa[1]) * k;
  const n = Math.floor(18 * k);
  return (
    <g>
      <line x1={pa[0]} y1={pa[1]} x2={x2} y2={y2} stroke={INK} strokeWidth={30} strokeLinecap="round" />
      <line x1={pa[0]} y1={pa[1]} x2={x2} y2={y2} stroke="#ffd84a" strokeWidth={20} strokeLinecap="round" />
      {Array.from({ length: n }, (_, i) => {
        const u = (i + 1) / 18;
        const x = pa[0] + (pb[0] - pa[0]) * u, y = pa[1] + (pb[1] - pa[1]) * u;
        return <line key={i} x1={x} y1={y - 9} x2={x} y2={y + (i % 3 === 2 ? 9 : 2)} stroke={INK} strokeWidth={3} />;
      })}
      <rect x={x2 - 22} y={y2 - 22} width={44} height={44} rx={8} fill="#c94a2f" stroke={INK} strokeWidth={5} />
    </g>
  );
};

const China: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const d = dataOf(p);
  const ch = m.at("china", 2), wi = m.at("widest", 14), ea = m.at("earth", 30), ke = m.at("keeps", 40), on = m.at("one2", 52);
  const cam = camMix(EA, CLOSE, m.lerp([ke - 4, ke + 20], [0, 1]));
  const W = p.tl.width, H = p.tl.height;
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <TZMap w={W} h={H} center={cam.center} scale={cam.scale} data={d}
          flagged={{ China: { flag: "China", trace: m.lerp([ch, ch + 22], [0, 1]), lift: 0.25 + 0.2 * m.pulse(on, 14) } }}>
          <Tape a={[74, 39]} b={[134, 47.5]} k={m.lerp([wi, ea], [0, 1])} />
          <On at={[116.4, 39.9]} draw={(x, y) => <Clock x={x} y={y - 70} r={70} t={m.t} seed="cn" k={m.pop(on - 2)} hit={on + 8} />} />
          <Callout name="China" text={d.text?.China} k={m.pop(on + 4)} w={W} h={H} dy={-330} dx={-120} minY={300} />
        </TZMap>
      </View>
    </Stage>
  );
};
export default China;
