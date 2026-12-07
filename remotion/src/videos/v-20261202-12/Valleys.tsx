// "So why New Guinea? Steep mountains and thick forest kept its villages apart, and the language can change from one
// valley to the next." The camera flies back to New Guinea under a question mark; its mountains rise along the spine;
// forest spreads over the slopes; villages pop up in the valleys between, each with its own coloured speech bubble; a
// ridge glows between two valleys; a third village pops up with yet another colour.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Ball, INK, Limb, Stage, View, motion, rng } from "../../flat/kit";
import { Bubble, Map, On, QMark, mix, type Frame, type LL } from "./props";

const FROM: Frame = { center: [15, 30], scale: 260 };
const NEAR: Frame = { center: [145.2, -8.2], scale: 6200 };
const RIDGE: LL[] = [[142.0, -5.1], [143.0, -5.5], [143.9, -5.8], [144.7, -6.0], [145.5, -6.3], [146.3, -6.8], [147.0, -7.3]];
const VILLAGES: [LL, string][] = [[[143.4, -6.4], "#ffe08a"], [[144.3, -5.2], "#bfe6ff"], [[145.0, -6.9], "#c8f0c0"], [[146.0, -5.7], "#f7c6d9"], [[146.6, -7.7], "#e8d0ff"]];

const Hut: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <g>
    <rect x={x - s * 0.4} y={y - s * 0.5} width={s * 0.8} height={s * 0.5} fill="#c8955a" stroke={INK} strokeWidth={3} />
    <path d={`M${x - s * 0.6},${y - s * 0.45} L${x},${y - s * 1.0} L${x + s * 0.6},${y - s * 0.45} Z`} fill="#d9b25f" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
  </g>
);

const Valleys: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const wh = m.at("why", 0), mo = m.at("mountains", 14), fo = m.at("forest", 26), vi = m.at("villages", 40), la = m.at("language", 54), ch = m.at("change", 62), va = m.at("valley", 74), nx = m.at("next", 84);
  const f = mix(FROM, NEAR, m.lerp([wh - 4, mo + 6], [0, 1]));
  const r = rng("forest12");
  const trees: LL[] = Array.from({ length: 60 }, () => [142 + 5.4 * r(), -4.6 - 3.6 * r()]);
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.02 + m.lerp([va, m.end], [0, 0.06])}>
        <Map f={f} colors={{ "Papua New Guinea": { fill: "#9cc27a", k: 0.6 * m.lerp([fo, fo + 14], [0, 1]) } }}>
          {trees.map((t, i) => <On key={`t${i}`} at={t} draw={(x, y) => {
            const q = m.pop(fo + (i % 20), 12);
            const sw = Math.sin(m.t / 22 + i) * 3;
            return q > 0 ? <g transform={`translate(${x} ${y}) scale(${q}) rotate(${sw})`}>
              <Limb a={[0, 0]} b={[0, -26]} w={6} color="#6b4a2a" sw={2} />
              <Ball x={-10} y={-28} r={13} fill="#2f7a31" sw={2.5} shadow={false} />
              <Ball x={10} y={-28} r={12} fill="#3f8f3a" sw={2.5} shadow={false} />
              <Ball x={0} y={-40} r={15} fill={i % 2 ? "#4fa547" : "#3f8f3a"} sw={2.5} shadow={false} />
            </g> : null;
          }} />)}
          {RIDGE.map((pk, i) => <On key={`r${i}`} at={pk} draw={(x, y) => {
            const q = m.pop(mo + i * 2, 12);
            const glow = i === 3 ? m.pulse(va + 6, 14) : 0;
            return q > 0 ? <g transform={`translate(${x} ${y}) scale(1 ${Math.min(1.1, q)})`}>
              {glow > 0 ? <path d="M-90,0 L0,-120 L90,0 Z" fill="#ffe08a" opacity={0.6 * glow} /> : null}
              <path d="M-80,0 L0,-110 L80,0 Z" fill="#7d6b58" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
              <path d="M-28,-72 L0,-110 L28,-72 Z" fill="#e8e2d6" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
            </g> : null;
          }} />)}
          {VILLAGES.map(([ll, c], i) => <On key={`v${i}`} at={ll} draw={(x, y) => {
            const show = i < 4 ? m.pop(vi + i * 3, 12) : m.pop(nx, 12);
            const col = m.t >= ch ? c : "#ffffff";
            return show > 0 ? <g><Hut x={x} y={y} s={60 * Math.min(1, show)} /><Bubble x={x} y={y - 80} s={64} k={i < 4 ? m.pop(la + i * 2, 12) : show} t={m.t} color={col} /></g> : null;
          }} />)}
        </Map>
      </View>
      <QMark x={540} y={420} size={150} k={m.pop(wh, 11) * (1 - m.lerp([mo + 10, mo + 18], [0, 1]))} t={m.t} />
    </Stage>
  );
};
export default Valleys;
