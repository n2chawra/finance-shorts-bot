// A steep grass airstrip high on a jungle mountainside (Papua New Guinea's highlands): "one mountain country in the
// Pacific grows bigger than China" and "small planes land on steep grass strips". A small plane drops out of the
// clouds ("approach"), touches down uphill and bounces ("land"), brakes to a stop at the top as villagers run over
// with sacks ("stop"); clouds drift off the far ridges to show more strips on more peaks ("reveal"); a village of stilt
// houses pops up on the ridge ("village") and a muddy track ends in the trees ("track").
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, Stage, View, motion, rng } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { Char } from "../../flat/cast";
import { Plane, Bush, Cloud, Dust, Windsock, acts } from "./props";

// the strip runs uphill from (520, 900) to (1440, 640)
const S0: [number, number] = [520, 900], S1: [number, number] = [1440, 640];
const SLOPE = Math.atan2(S0[1] - S1[1], S1[0] - S0[0]) * 180 / Math.PI;
const onStrip = (x: number) => S0[1] + (S1[1] - S0[1]) * ((x - S0[0]) / (S1[0] - S0[0]));

const Mountain: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const when = acts(p, m.at);
  const ap = when("approach", 6), ld = when("land", ap + 40), st = when("stop", ld + 50);
  const rv = when("reveal", 100000), vi = when("village", 0), tr = when("track", 100000);
  // the plane: from above the left ridge down onto the strip's foot, then uphill
  const fly = m.t < ld ? m.lerp([ap, ld], [0, 1]) : 1;
  const roll = m.lerp([ld, st], [0, 1], (x) => 1 - (1 - x) * (1 - x));
  const px = m.t < ld ? -260 + (S0[0] + 60 + 260) * fly : S0[0] + 60 + (S1[0] - 120 - S0[0] - 60) * roll;
  const py = m.t < ld ? 260 + (onStrip(S0[0] + 60) - 60 - 260) * (fly * 0.7 + fly * fly * 0.3) : onStrip(px) - 60;
  const bump = m.t >= ld && m.t < ld + 12 ? -Math.abs(Math.sin((m.t - ld) / 12 * Math.PI)) * 16 : 0;
  const pitch = m.t < ld ? -4 + 12 * fly : SLOPE * (1 - 0.2 * (1 - roll));
  const r = rng("png-ridge");
  const far = Array.from({ length: 5 }, (_, i) => ({ x: -100 + i * 480 + r() * 80, h: 260 + r() * 160 }));
  const run = m.lerp([st, st + 40], [0, 1]);
  // camera: close on the strip, easing out on the beat's second size (the reveal or the stop)
  const out = Math.min(m.lerp([st, st + 30], [0, 1]), 1) * 0.12 + m.lerp([rv, rv + 30], [0, 0.1]);
  return (
    <Stage p={p} bg="#9fd7ef">
      <View zoom={1.18 - out + m.wave(120, 0.01)} cx={980 + m.lerp([0, m.end], [-40, 60])} cy={600 + m.wave(90, 8)}>
        <rect x={-400} y={-300} width={2800} height={900} fill="#b8e3f4" />
        {/* far ridges, each with a strip that shows once the clouds part */}
        {far.map((f, i) => (
          <g key={i}>
            <path d={`M ${f.x - 360} 700 L ${f.x} ${560 - f.h} L ${f.x + 360} 700 Z`} fill="#4f8f6a" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
            <path d={`M ${f.x - 70} ${600 - f.h * 0.55} L ${f.x + 60} ${580 - f.h * 0.62}`} stroke="#9ccf6a" strokeWidth={10} opacity={m.lerp([rv + i * 4, rv + i * 4 + 14], [0, 1])} />
          </g>
        ))}
        {[0, 1, 2, 3].map((i) => <Cloud key={i} x={-150 + i * 560} y={260 + (i % 2) * 70} s={1.3} t={m.t} speed={0.3 + i * 0.05 + (m.t > rv ? 3 * m.lerp([rv, rv + 30], [0, 1]) : 0)} />)}
        {/* the mountainside and its strip */}
        <path d="M -400 1300 L -400 980 Q 300 900 900 760 Q 1300 650 1700 520 Q 1950 450 2400 430 L 2400 1300 Z" fill="#3f8a45" stroke={INK} strokeWidth={6} />
        <path d={`M ${S0[0]} ${S0[1]} L ${S1[0]} ${S1[1]} L ${S1[0] + 30} ${S1[1] + 46} L ${S0[0] + 20} ${S0[1] + 52} Z`} fill="#8fd060" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        {Array.from({ length: 9 }, (_, i) => <circle key={i} cx={S0[0] + 40 + i * 105} cy={onStrip(S0[0] + 40 + i * 105) + 24} r={5} fill="#5a9a3a" />)}
        {Array.from({ length: 14 }, (_, i) => <Bush key={i} x={-300 + i * 70} y={1010 + (i % 3) * 24} h={150 + (i % 4) * 30} t={m.t} seed={i} color="#2f7a3a" />)}
        {Array.from({ length: 6 }, (_, i) => <Bush key={`b${i}`} x={1600 + i * 110} y={560 + i * 6} h={150 + (i % 3) * 30} t={m.t} seed={i + 30} color="#2f7a3a" />)}
        <Alive x={1500} y={632} hit={ld} ring="#ffffff" ringR={50}><Windsock x={1500} y={632} t={m.t} gust={m.lerp([ld, ld + 20], [0, 0.7])} s={0.9} /></Alive>
        {/* the village of stilt houses on the ridge */}
        {[0, 1, 2].map((i) => {
          const k = m.pop(vi + i * 5);
          if (k <= 0) return null;
          const hx = 1660 + i * 170, hy = 520 - i * 14;
          return (
            <g key={i} transform={`translate(${hx} ${hy}) scale(${k})`}>
              {[-50, 50].map((lx) => <line key={lx} x1={lx} y1={0} x2={lx} y2={-50} stroke={INK} strokeWidth={6} />)}
              <rect x={-70} y={-120} width={140} height={70} fill="#b8864a" stroke={INK} strokeWidth={5} />
              <path d="M -90 -116 L 0 -190 L 90 -116 Z" fill="#c9a24a" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
            </g>
          );
        })}
        {/* a muddy track that ends in the trees */}
        <path d="M 2400 700 Q 2100 700 1950 760" stroke="#8a5a2a" strokeWidth={26} fill="none" strokeDasharray="700" strokeDashoffset={700 * (1 - m.lerp([tr, tr + 20], [0, 1]))} opacity={tr < 100000 ? 1 : 0} />
        {tr < 100000 ? <Bush x={1930} y={780} h={220} t={m.t} k={m.lerp([tr + 14, tr + 24], [0, 1])} color="#2f7a3a" /> : null}
        <Dust x={px - 80} y={onStrip(Math.max(S0[0], px - 80)) + 10} t={m.t} at={ld} col="#a7c97a" />
        <Plane x={px} y={py} s={1.15} pitch={pitch} prop={m.t * 1.2} bump={bump} body="#f4f1ea" stripe="#2a6fdb" />
        {/* villagers run down to meet the plane at the top, sacks on their shoulders */}
        {[0, 1, 2].map((i) => {
          const vx = 1720 + i * 70 - 300 * run, vy = onStrip(Math.min(S1[0], 1720 + i * 70 - 300 * run)) + 46;
          return <Char key={i} x={vx} y={Math.min(vy, 690)} s={58} top={["#d8323c", "#f2b544", "#2a6fdb"][i]} face={run > 0 ? "happy" : "neutral"} armL={[run > 0 ? 150 + m.wave(10, 20) : 10, 10]} armR={[run > 0 ? 40 : 10, 60]} />;
        })}
      </View>
    </Stage>
  );
};
export default Mountain;
