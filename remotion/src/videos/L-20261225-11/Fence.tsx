// The fence that keeps Cuba on the map: a dry hillside above the bay at Guantanamo, posts and wire going up between a
// cactus slope and a gate, a red rope running along the top of it. In the cold open the island is unnamed, a "?" on its
// flagpole. The water climbs on `tide` and stops at the fence; a guide with a measuring wheel walks its length.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, Stage, View, motion } from "../../flat/kit";
import { Char } from "../../flat/cast";
import { Seabird } from "../../flat/nature";
import { FlagPole, HeightPost, RED, Rope, Sky, Water, Wheel, clamp01, ease, fOf, kAct, level, on, stride, zoomOf, type Any } from "./props";

const G = 700;
const Cactus: React.FC<{ x: number; y: number; s: number; t: number }> = ({ x, y, s, t }) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(${Math.sin(t / 30 + x) * 1.2})`}><path d="M0,0 V-170 M0,-70 h-46 v-52 M0,-96 h44 v-44" fill="none" stroke={INK} strokeWidth={46} strokeLinecap="round" strokeLinejoin="round" /><path d="M0,0 V-170 M0,-70 h-46 v-52 M0,-96 h44 v-44" fill="none" stroke="#4f8f58" strokeWidth={33} strokeLinecap="round" strokeLinejoin="round" /></g>
);
const Fence: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const P = p.beat.params as Any, acts: Any[] = P.acts ?? [];
  const f0 = fOf(m, acts, "posts"), wire = kAct(m, acts, "wire", 22), rope = kAct(m, acts, "rope", 26), tide = level(m, acts, P.tide0 ?? 0, "tide", 34);
  const walk = clamp01((m.t - fOf(m, acts, "walk")) / 100), gate = ease(kAct(m, acts, "gate", 14)), lizard = m.t - fOf(m, acts, "lizard");
  const pole = kAct(m, acts, "flag", 16), wx = 640 + walk * 760;
  const hold = kAct(m, acts, "hold", 14), tug = hold > 0 ? Math.sin(m.t / 3) * 5 * (1 - clamp01((hold - 0.6) * 2)) : 0;
  return (
    <Stage p={p} bg="#8fd0ec" vignette={0.24}>
      <View zoom={zoomOf(m, P.camera)} cx={960 + m.lerp([0, m.end], [-50, 50])} cy={540 + tug}>
        <Sky t={m.t} sun={0.8} />
        <rect x={-300} y={500} width={2600} height={300} fill="#3f9cc0" />
        <path d="M-300,560 Q-40,430 260,480 Q520,400 760,500 Q980,440 1240,520 Q1560,420 1840,500 L2300,470 V760 H-300 Z" fill="#9fb27a" stroke={INK} strokeWidth={6} />
        <path d={`M-300,${G - 40} Q300,${G - 80} 700,${G - 10} T1500,${G - 20} T2300,${G - 60} V1200 H-300 Z`} fill="#d9b476" stroke={INK} strokeWidth={7} />
        <path d={`M-300,${G + 90} Q400,${G + 40} 1000,${G + 100} T2300,${G + 60} V1200 H-300 Z`} fill="#c99d5e" />
        <Cactus x={180} y={G + 20} s={1.35} t={m.t} /><Cactus x={420} y={G - 20} s={0.8} t={m.t} /><Cactus x={1770} y={G} s={1.15} t={m.t} />
        {P.mystery ? <g><line x1={300} y1={G} x2={300} y2={G - 380} stroke={INK} strokeWidth={13} strokeLinecap="round" /><g transform={`translate(306 ${G - 370}) skewY(${m.wave(26, 4)})`}><rect width={210} height={140} fill="#6b3fa0" stroke={INK} strokeWidth={7} /><text x={105} y={112} textAnchor="middle" fontFamily="Poppins" fontWeight={900} fontSize={120} fill="#ffd84a">?</text></g></g>
          : <FlagPole x={300} y={G} h={390} w={210} name="Cuba" k={pole} />}
        {/* the fence: posts hammered in one by one, then the wire, then the rope along its top */}
        {Array.from({ length: 12 }, (_, i) => { const x = 560 + i * 118, k = f0 < 0 ? 1 : m.pop(f0 + i * 3); return k > 0 && !(gate > 0 && (i === 6)) ? <g key={i} transform={`translate(0 ${(1 - k) * -260})`}><rect x={x - 9} y={G - 236} width={18} height={250} fill="#8b8f98" stroke={INK} strokeWidth={5} /><path d={`M${x},${G - 236} l24,-34`} stroke={INK} strokeWidth={9} strokeLinecap="round" /></g> : null; })}
        {wire > 0 ? <g opacity={0.9} data-probe="skip"><defs><clipPath id={`wr${p.beat.id}`}><rect x={560} y={G - 230} width={1298 * ease(wire)} height={240} /></clipPath></defs><g clipPath={`url(#wr${p.beat.id})`}>{Array.from({ length: 62 }, (_, i) => <path key={i} d={`M${340 + i * 26},${G + 8} l240,-238 M${340 + i * 26},${G - 230} l240,238`} stroke="#5d626e" strokeWidth={3} />)}{[0, 1].map((j) => <line key={j} x1={560} y1={G - 256 - j * 14} x2={1890} y2={G - 256 - j * 14} stroke={INK} strokeWidth={4} strokeDasharray="22 6" />)}</g></g> : null}
        {gate > 0 ? <g><rect x={1200} y={G - 270} width={18} height={284} fill="#5d626e" stroke={INK} strokeWidth={5} /><rect x={1360} y={G - 270} width={18} height={284} fill="#5d626e" stroke={INK} strokeWidth={5} /><g transform={`translate(1218 0) scale(${1 - 0.8 * gate} 1)`}><rect x={0} y={G - 240} width={142} height={250} fill="#b9b6ae" stroke={INK} strokeWidth={6} /><path d={`M0,${G - 240} L142,${G + 10} M142,${G - 240} L0,${G + 10}`} stroke={INK} strokeWidth={6} /></g></g> : null}
        <Rope a={[560, G - 250]} b={[1880, G - 250]} k={rope} t={m.t} sag={20} w={14} />
        {on(m, acts, "walk") ? <g><Wheel x={wx + 92} y={G + 96} roll={walk * 760} hand={[wx + 26, G - 20]} /><Char x={wx} y={G + 98 + stride(m.t, walk < 1).bob} s={92} outfit="shirt" top="#f2b544" pants="#5b6b8c" hair="long" hairColor="#3a2418" skin="#c98d62" face="happy" look={[1, 0]} armR={[54, 70]} armL={stride(m.t, walk < 1).armL} /></g> : null}
        {on(m, acts, "post") ? <HeightPost x={1560} y={G + 90} h={210} w={280} text={P.fig?.len ?? ""} k={kAct(m, acts, "post", 12)} hit={fOf(m, acts, "post")} /> : null}
        {lizard > 0 ? <g transform={`translate(${480 + lizard * 2.6} ${G + 130}) scale(1.3)`}><path d={`M-60,0 q-40,${Math.sin(lizard / 3) * 16} -84,4`} fill="none" stroke={INK} strokeWidth={15} strokeLinecap="round" /><path d={`M-60,0 q-40,${Math.sin(lizard / 3) * 16} -84,4`} fill="none" stroke="#7fa65a" strokeWidth={8} strokeLinecap="round" /><ellipse rx={62} ry={18} fill="#7fa65a" stroke={INK} strokeWidth={5} /><ellipse cx={70} cy={-10} rx={25} ry={15} fill="#7fa65a" stroke={INK} strokeWidth={5} /><circle cx={76} cy={-15} r={4} fill={INK} />{[-34, 30].map((x) => <line key={x} x1={x} y1={12} x2={x + Math.sin(lizard / 2 + x) * 12} y2={32} stroke={INK} strokeWidth={7} strokeLinecap="round" />)}</g> : null}
        <Water y={1130 - 330 * tide} t={m.t} x0={-300} w={2600} amp={10} o={0.84} deep="#2f86ad" />
        {[0, 1].map((i) => <Seabird key={i} x={((m.t * (2.4 + i) + 500 + i * 640) % 2300) - 160} y={210 + i * 84} s={56} t={m.t} phase={i} />)}
        {hold > 0 && P.mystery ? <g><path d={`M560,${G - 250} H1880`} stroke={RED} strokeWidth={10 + 8 * Math.sin(m.t / 5)} opacity={0.35} /></g> : null}
      </View>
    </Stage>
  );
};
export default Fence;
