// The one land border the United Kingdom has: a green lane between stone walls, from Ireland into Northern Ireland. The
// red rope crosses the road at a bend, sheep wander over it, a tractor drives through without stopping, and a
// surveyor's wheel rolls along the line with the length on a post.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, Stage, View, motion } from "../../flat/kit";
import { Char } from "../../flat/cast";
import { FlagPole, HeightPost, RED, Rope, Sky, Wheel, clamp01, fOf, kAct, on, stride, zoomOf, type Any } from "./props";

const Sheep: React.FC<{ x: number; y: number; t: number; s?: number; run?: boolean }> = ({ x, y, t, s = 1, run }) => (
  <g transform={`translate(${x} ${y - (run ? Math.abs(Math.sin(t / 4 + x)) * 10 : 0)}) scale(${s})`}>
    {[-26, -10, 14, 30].map((dx, i) => <line key={dx} x1={dx} y1={-24} x2={dx + (run ? Math.sin(t / 3 + i * 2) * 10 : 0)} y2={2} stroke={INK} strokeWidth={9} strokeLinecap="round" />)}
    {[[-30, -46, 26], [0, -58, 32], [28, -46, 27], [0, -36, 34]].map(([a, b, r]) => <circle key={`${a}${b}`} cx={a} cy={b} r={r} fill="#fffdf6" stroke={INK} strokeWidth={5} />)}<ellipse cx={0} cy={-46} rx={40} ry={24} fill="#fffdf6" />
    <ellipse cx={56} cy={-58 + Math.sin(t / 12 + x) * 3} rx={19} ry={23} fill="#33303f" stroke={INK} strokeWidth={4} /><circle cx={61} cy={-64} r={4} fill="#fff" />
  </g>
);
const Lane: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const P = p.beat.params as Any, acts: Any[] = P.acts ?? [];
  const tr = m.t - fOf(m, acts, "tractor"), sh = Math.max(0, m.t - fOf(m, acts, "sheep")), walk = clamp01((m.t - fOf(m, acts, "walk")) / 90);
  const wall = (y: number, x0: number, x1: number, key: string) => <g key={key}>{Array.from({ length: Math.floor((x1 - x0) / 54) }, (_, i) => [0, 1].map((j) => <rect key={`${i}${j}`} x={x0 + i * 54 + (j ? 20 : 0)} y={y - 34 - j * 30 - ((i * 7) % 3) * 3} width={54} height={34} rx={11} fill={(i + j) % 3 ? "#a9a79d" : "#c2c0b4"} stroke={INK} strokeWidth={4.5} />))}</g>;
  const tx = -260 + tr * 11;
  return (
    <Stage p={p} bg="#a9d6e6" vignette={0.24}>
      <View zoom={zoomOf(m, P.camera)} cx={960 + m.lerp([0, m.end], [-44, 44])}>
        <Sky t={m.t} />
        <path d="M-300,560 Q100,360 520,500 Q900,340 1300,480 Q1700,350 2300,500 V900 H-300 Z" fill="#8fc07a" stroke={INK} strokeWidth={6} />
        <path d="M-300,640 Q300,520 860,600 T2300,580 V1200 H-300 Z" fill="#6fae5c" stroke={INK} strokeWidth={6} />
        {[[200, 520, 260, 560], [560, 500, 620, 590], [1240, 480, 1330, 590], [1640, 500, 1560, 590]].map(([a, b, c, d]) => <path key={a} d={`M${a},${b} Q${(a! + c!) / 2 + 20},${(b! + d!) / 2} ${c},${d}`} stroke="#4f8a45" strokeWidth={12} fill="none" />)}
        {/* a white cottage with smoke */}
        <g transform="translate(1500 600)"><rect x={-110} y={-104} width={220} height={104} fill="#fffdf6" stroke={INK} strokeWidth={6} /><path d="M-134,-100 L-100,-170 H100 L134,-100 Z" fill="#c9a45c" stroke={INK} strokeWidth={6} strokeLinejoin="round" /><rect x={-20} y={-66} width={40} height={66} fill={RED} stroke={INK} strokeWidth={5} /><rect x={56} y={-206} width={28} height={46} fill="#a9a79d" stroke={INK} strokeWidth={5} />{[0, 1, 2].map((i) => { const a = ((m.t + i * 22) % 66) / 66; return <circle key={i} cx={70 + a * 40} cy={-214 - a * 110} r={12 + a * 26} fill="#ffffff" opacity={0.7 * (1 - a)} />; })}</g>
        {wall(690, -240, 2200, "back")}
        <path d="M-300,700 H2300 V880 H-300 Z" fill="#77747f" stroke={INK} strokeWidth={6} /><line x1={-300} y1={790} x2={2300} y2={790} stroke="#fbf4e2" strokeWidth={9} strokeDasharray="70 52" />
        <FlagPole x={640} y={690} h={330} w={176} name="Ireland" k={kAct(m, acts, "flags", 16)} />
        <FlagPole x={1150} y={690} h={330} w={176} name="United Kingdom" k={clamp01(kAct(m, acts, "flags", 16) * 1.0)} />
        {/* the border over the road, a rope lying across it */}
        <Rope a={[930, 640]} b={[1010, 960]} k={kAct(m, acts, "rope", 20)} t={m.t} sag={12} w={16} />
        {tr > 0 ? <g transform={`translate(${tx} ${778 + Math.sin(m.t / 2) * 3})`}><rect x={-60} y={-150} width={110} height={86} rx={8} fill="#8fd0ec" stroke={INK} strokeWidth={7} /><path d="M-80,-76 H150 V-20 H-80 Z" fill={RED} stroke={INK} strokeWidth={7} strokeLinejoin="round" /><rect x={100} y={-130} width={14} height={56} fill="#33303f" stroke={INK} strokeWidth={4} /><circle cx={-8} cy={-112} r={22} fill="#e0a878" stroke={INK} strokeWidth={5} /><path d="M-34,-122 q26,-30 52,0 Z" fill="#5b6b3c" stroke={INK} strokeWidth={5} />{[[-40, -4, 58], [120, 16, 38]].map(([x, y, r]) => <g key={x}><circle cx={x} cy={y} r={r} fill="#33303f" stroke={INK} strokeWidth={6} /><circle cx={x} cy={y} r={r! * 0.45} fill="#ffd84a" stroke={INK} strokeWidth={5} /><line x1={x! - Math.cos(m.t / 5) * r! * 0.8} y1={y! - Math.sin(m.t / 5) * r! * 0.8} x2={x! + Math.cos(m.t / 5) * r! * 0.8} y2={y! + Math.sin(m.t / 5) * r! * 0.8} stroke="#6d6a78" strokeWidth={7} /></g>)}</g> : null}
        {[0, 1, 2, 3].map((i) => <Sheep key={i} x={360 + i * 130 + Math.min(620, sh * (3.2 - i * 0.3))} y={860 + (i % 2) * 44} t={m.t} s={1.05} run={sh > 0 && sh < 190} />)}
        <path d="M-300,900 Q400,880 1000,912 T2300,894 V1200 H-300 Z" fill="#5a9a4c" stroke={INK} strokeWidth={6} />
        {on(m, acts, "walk") ? <g><Wheel x={1180 + walk * 330 + 92} y={926} roll={walk * 330} hand={[1206 + walk * 330, 818]} /><Char x={1180 + walk * 330} y={930 + stride(m.t, walk < 1).bob} s={96} who="priya" face="happy" look={[1, 0]} armR={[54, 70]} armL={stride(m.t, walk < 1).armL} /></g> : null}
        {on(m, acts, "post") ? <HeightPost x={1700} y={900} h={230} w={290} text={P.fig?.len ?? ""} k={kAct(m, acts, "post", 12)} hit={fOf(m, acts, "post")} /> : null}
      </View>
    </Stage>
  );
};
export default Lane;
