// "The march Hannibal made with his elephants, over the mountains into Italy, becomes a walk across fields." A dashed
// route draws from the Rhone toward Italy; Hannibal (drawn: no likeness of him survives) leads it with elephants behind;
// the old line of the mountains flashes faintly; they reach Italy; fields stripe the ground under a stroll.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel, MapRoute } from "../../flat/map";
import { Alps, Elephant, Map, On, Rider, mix, type Frame } from "./props";

const A: Frame = { center: [6.0, 44.9], scale: 8000 };
const B: Frame = { center: [6.6, 44.95], scale: 10000 };
const ROUTE: [number, number][] = [[4.8, 44.5], [5.6, 44.7], [6.4, 44.8], [7.05, 44.75], [7.69, 45.07]];
const FIELDS: [number, number][] = [[5.4, 44.35], [6.2, 45.2], [6.8, 44.4], [7.4, 45.4]];

const lerpLL = (k: number): [number, number] => {
  const n = ROUTE.length - 1, u = Math.max(0, Math.min(0.999, k)) * n, i = Math.floor(u), t = u - i;
  const a = ROUTE[i]!, b = ROUTE[i + 1]!;
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
};

const Hannibal: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ma = m.at("march", 2), ha = m.at("hannibal", 10), el = m.at("elephants", 26), mo = m.at("mountains", 46), it = m.at("italy", 62), wa = m.at("walk", 80), fi = m.at("fields", 96);
  const f = mix(A, B, m.lerp([el - 4, el + 20], [0, 1]) - 0.4 * m.lerp([wa, wa + 20], [0, 1]));
  const go = m.lerp([ha, it + 6], [0.05, 1]);
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.03 + m.wave(80, 0.008)}>
        <Map f={f} colors={{ Italy: { fill: "#009246", k: m.lerp([it, it + 10], [0.15, 0.6]) }, France: { fill: "#002395", k: 0.15 } }}>
          {FIELDS.map((c, i) => (
            <On key={i} at={c} draw={(x, y) => {
              const k = Math.min(1, m.pop(fi + i * 3, 12));
              return k > 0 ? <g opacity={k}>{[0, 1, 2, 3].map((j) => <rect key={j} x={x - 80} y={y - 40 + j * 22} width={160 * k} height={14} rx={6} fill={j % 2 ? "#c9b25a" : "#a6c66a"} stroke="#1d1a2b" strokeWidth={2} />)}</g> : null;
            }} />
          ))}
          <Alps flat={1} glow={0.8 * m.pulse(mo + 6, 14)} />
          <MapRoute via={ROUTE} k={m.lerp([ma, it], [0, 1])} color="#ffe08a" width={10} />
          {[0, 1, 2].map((i) => (
            <On key={i} at={lerpLL(go - 0.08 * (i + 1))} draw={(x, y) => (m.t >= el + i * 4 ? <Elephant x={x} y={y} s={90} step={m.t / 4 + i} /> : null)} />
          ))}
          <On at={lerpLL(go)} draw={(x, y) => (m.t >= ha ? <Rider x={x} y={y} s={95} step={m.t / (m.t > wa ? 6 : 3)} /> : null)} />
          <MapLabel at={[6.6, 45.55]} text="HANNIBAL" size={54} k={m.pop(ha + 2, 12)} type={m.lerp([ha + 2, ha + 14], [0, 1])} />
          <MapLabel at={[7.9, 44.6]} text="ITALY" size={56} k={m.pop(it, 12)} type={m.lerp([it, it + 10], [0, 1])} />
        </Map>
      </View>
    </Stage>
  );
};
export default Hannibal;
