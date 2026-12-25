// France's border with Brazil: a brown river through the rainforest of French Guiana, a French post on one bank, a
// Brazilian one on the other, and a cable bridge that swings out between them. `spain` first shows the border people
// expect, two short ropes on a board, before the leaves part on the jungle.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive } from "../../flat/life";
import { INK, Limb, Stage, Txt, View, motion, rng, shade } from "../../flat/kit";
import { FlagArt } from "../../flat/flags";
import { Char } from "../../flat/cast";
import { FlagPole, Post, RED, Rope, Water, clamp01, ease, fOf, kAct, on, zoomOf, type Any, type M } from "./props";

const Leaf: React.FC<{ x: number; y: number; r: number; a: number; c: string }> = ({ x, y, r, a, c }) => (
  <g transform={`translate(${x} ${y}) rotate(${a})`}><path d={`M0,0 Q${r * 0.5},${-r * 0.42} ${r},0 Q${r * 0.5},${r * 0.42} 0,0 Z`} fill={c} stroke={INK} strokeWidth={6} strokeLinejoin="round" /><line x1={r * 0.08} y1={0} x2={r * 0.86} y2={0} stroke={shade(c, -0.25)} strokeWidth={6} /></g>
);
const Jungle: React.FC<{ m: M; x0: number; x1: number; seed: string }> = ({ m, x0, x1, seed }) => {
  const r = rng(seed);
  return <g>{Array.from({ length: 11 }, (_, i) => { const x = x0 + ((x1 - x0) * i) / 10, h = 250 + r() * 190, c = ["#3f7d47", "#4f9a55", "#2f6b46", "#6aa84f"][i % 4]!; return <g key={i} transform={`rotate(${m.wave(120, 1, i)} ${x} 700)`}><Limb a={[x, 700]} b={[x + 8, 700 - h]} w={18} color="#8a6240" />{[[-60, 0, 86], [50, -20, 92], [0, -66, 100]].map(([dx, dy, q], j) => <ellipse key={j} cx={x + dx!} cy={700 - h + dy!} rx={q} ry={q! * 0.62} fill={shade(c, j * 0.07)} stroke={INK} strokeWidth={6} />)}</g>; })}</g>;
};
const River: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const P = p.beat.params as Any, acts: Any[] = P.acts ?? [], fig = P.fig ?? {};
  if (P.variant === "board") {
    // two ropes measured on one bench: Spain's, then Brazil's a little longer
    const parse = (s: string) => parseFloat(String(s).replace(/[^\d.]/g, "")) || 1;
    const a = parse(fig.spain), b = parse(fig.brazil), U = 1180 / Math.max(a, b), ks = kAct(m, acts, "spain", 24), kb = kAct(m, acts, "brazil", 34), cut = ease(kAct(m, acts, "slide", 16)), top = ease(kAct(m, acts, "win", 14));
    const row = (y: number, name: string, k: number, len: number, text: string) => (
      <g key={name}>
        <g transform={`translate(${(1 - ease(clamp01(k * 3))) * -700} 0)`}><rect x={150} y={y - 74} width={190} height={130} rx={10} fill="#fbf4e2" stroke={INK} strokeWidth={7} /><FlagArt name={name} x={164} y={y - 60} w={162} h={102} wave={false} /></g>
        <Rope a={[360, y]} b={[360 + len * U, y]} k={k} t={m.t} sag={7} w={30} />
        {k > 0 && k < 1 ? <g transform={`translate(${360 + len * U * k} ${y}) rotate(${m.t * 26})`}><circle r={62} fill="#a9774a" stroke={INK} strokeWidth={8} /><circle r={40} fill={RED} stroke={INK} strokeWidth={6} /><line x1={-54} x2={54} y1={0} y2={0} stroke={INK} strokeWidth={7} /></g> : null}
        {k >= 1 ? <g transform={`translate(${360 + len * U - 280} ${y - 124 - (name === "Brazil" ? top * 14 : 0)})`}><rect x={-134} y={-44} width={268} height={84} rx={14} fill="#fffaf0" stroke={INK} strokeWidth={7} /><text x={0} y={18} textAnchor="middle" fontFamily="Poppins" fontWeight={900} fontSize={50} fill={INK}>{text}</text></g> : null}
      </g>
    );
    return (
      <Stage p={p} bg="#b5835a" vignette={0.3}>
        <View zoom={zoomOf(m, P.camera)} cx={960 + m.wave(220, 14)}>
          <rect x={-200} y={-200} width={2400} height={1500} fill="#c4925f" />{Array.from({ length: 8 }, (_, i) => <g key={i}><line x1={-200} x2={2200} y1={90 + i * 140} y2={90 + i * 140} stroke="#9a6d42" strokeWidth={7} /><path d={`M${200 + i * 190},${130 + i * 140} q60,-14 130,0`} stroke="#a97a4c" strokeWidth={6} fill="none" /></g>)}
          <g transform={`rotate(${-4 + 4 * cut} 790 200)`}><rect x={360} y={150} width={860} height={56} fill="#f2c230" stroke={INK} strokeWidth={7} />{Array.from({ length: 29 }, (_, i) => <line key={i} x1={360 + i * 30} x2={360 + i * 30} y1={150} y2={i % 5 ? 170 : 184} stroke={INK} strokeWidth={4} />)}</g>
          <g transform={`translate(1500 520) rotate(${8 + m.wave(120, 1.2)})`}><rect x={-230} y={-150} width={460} height={300} fill="#f4ead0" stroke={INK} strokeWidth={7} /><path d="M-180,60 L-120,-60 L-20,-90 L40,-30 L150,-70 L180,40 L60,100 L-60,70 Z" fill="#a8c48a" stroke={INK} strokeWidth={6} strokeLinejoin="round" /><path d="M-20,-90 L10,20 L60,100 M10,20 L-120,30" fill="none" stroke={RED} strokeWidth={8} strokeDasharray="18 12" /></g>
          <g transform={`translate(700 890) rotate(${-14 + m.wave(100, 1.5)})`}><path d="M-200,-16 H160 L210,0 L160,16 H-200 Z" fill="#f2c230" stroke={INK} strokeWidth={6} strokeLinejoin="round" /><rect x={-236} y={-16} width={40} height={32} fill="#e29cab" stroke={INK} strokeWidth={6} /></g>
          {row(430, "Spain", ks, a, fig.spain ?? "")}{row(690, "Brazil", kb, b, fig.brazil ?? "")}
          <Char x={1790} y={1010} s={170} who="priya" face={kb >= 1 ? "shock" : ks > 0 ? "happy" : "neutral"} look={[-1, 0]} armL={[70 + m.wave(50, 6), 110]} armR={[14, 20]} />
        </View>
      </Stage>
    );
  }
  const part = ease(kAct(m, acts, "part", 24)), br = ease(kAct(m, acts, "bridge", 30)), boat = clamp01((m.t - fOf(m, acts, "boat")) / 110), mac = m.t - fOf(m, acts, "macaw");
  const Lf = rng("lf25");
  return (
    <Stage p={p} bg="#bfe3d0" vignette={0.28}>
      <View zoom={zoomOf(m, P.camera)} cx={960 + m.lerp([0, m.end], [-40, 40])}>
        <rect x={-300} y={-200} width={2600} height={1000} fill="#cdeadb" /><circle cx={960} cy={300} r={120} fill="#fff6c8" opacity={0.8} />
        <path d="M-300,520 Q200,400 700,500 T1500,470 T2300,500 V760 H-300 Z" fill="#8cc09a" />
        <Jungle m={m} x0={-160} x1={560} seed="j1" /><Jungle m={m} x0={1360} x1={2080} seed="j2" />
        <path d="M-300,690 H600 Q700,740 640,900 L-300,960 Z" fill="#6aa84f" stroke={INK} strokeWidth={7} /><path d="M2300,690 H1320 Q1220,740 1290,900 L2300,960 Z" fill="#6aa84f" stroke={INK} strokeWidth={7} />
        <Water y={770} t={m.t} x0={-300} w={2600} amp={6} o={0.95} deep="#9a7a4c" />
        <path d="M-300,860 L520,800 Q640,820 560,960 L-300,1100 Z" fill="#5a9a4c" stroke={INK} strokeWidth={7} /><path d="M2300,860 L1400,800 Q1280,820 1360,960 L2300,1100 Z" fill="#5a9a4c" stroke={INK} strokeWidth={7} />
        {br > 0 ? <g>{[660, 1260].map((x) => <g key={x} transform={`translate(0 ${(1 - br) * 300})`}><path d={`M${x - 34},800 L${x - 8},330 h16 L${x + 34},800 Z`} fill="#dfe6ea" stroke={INK} strokeWidth={7} strokeLinejoin="round" />{[-1, 1].map((s) => [1, 2, 3, 4].map((j) => <line key={`${s}${j}`} x1={x} y1={340} x2={x + s * j * 72 * br} y2={612} stroke={INK} strokeWidth={5} />))}</g>)}<rect x={360} y={606} width={600 * br} height={30} fill="#fbf4e2" stroke={INK} strokeWidth={6} /><rect x={1560 - 600 * br} y={606} width={600 * br} height={30} fill="#fbf4e2" stroke={INK} strokeWidth={6} /></g> : null}
        <Rope a={[960, 800]} b={[990, 1060]} k={kAct(m, acts, "rope", 20)} t={m.t} sag={20} w={16} />
        <Alive x={430} y={850} hit={fOf(m, acts, "france") + 6} seed="frp"><Post x={430} y={850} h={230} k={m.pop(fOf(m, acts, "france"))} name="France" s={1.25} /></Alive><Post x={1500} y={850} h={230} k={m.pop(fOf(m, acts, "brazil"))} name="Brazil" s={1.25} />
        {boat > 0 ? <g transform={`translate(${560 + 760 * boat} ${850 + m.wave(26, 5)}) rotate(${m.wave(36, 2.4)})`}><Char x={-20} y={30} s={64} outfit="tee" top="#f2b544" hair="cap" hairColor="#c8322b" skin="#a86f47" face="happy" look={[1, 0]} armR={[40 + m.wave(24, 22), 60]} armL={[40, 60]} /><path d="M-170,0 Q0,46 170,0 L140,48 H-140 Z" fill="#a9623b" stroke={INK} strokeWidth={7} strokeLinejoin="round" /></g> : null}
        {mac > 0 ? [0, 1].map((i) => <g key={i} transform={`translate(${200 + mac * (9 + i)} ${330 + i * 90 - Math.sin(mac / 14) * 60})`}><path d={`M-10,0 Q10,${-90 * Math.cos(mac / 3 + i)} 60,${-70 * Math.cos(mac / 3 + i)} L40,8 Z`} fill="#3a7fd5" stroke={INK} strokeWidth={5} /><ellipse rx={56} ry={20} fill={i ? "#f2b544" : RED} stroke={INK} strokeWidth={6} /><path d="M-50,0 l-90,16 l84,8 Z" fill={i ? "#3a7fd5" : RED} stroke={INK} strokeWidth={5} /><circle cx={56} cy={-8} r={20} fill={i ? "#f2b544" : RED} stroke={INK} strokeWidth={5} /><path d="M72,-14 q26,6 8,24 Z" fill="#33303f" /><circle cx={60} cy={-12} r={4} fill="#fff" /></g>) : null}
        {/* big leaves in front that part on their word */}
        {part < 1 ? <g>{Array.from({ length: 16 }, (_, i) => { const s = i % 2 ? 1 : -1, x = 960 + s * (60 + Lf() * 760) + s * part * 1500, y = 140 + Lf() * 820; return <Leaf key={i} x={x} y={y} r={360 + Lf() * 180} a={(s > 0 ? 160 : 10) + Lf() * 50} c={["#2f7a48", "#4f9a55", "#3a8a5a"][i % 3]!} />; })}</g> : null}
        {on(m, acts, "label") ? <g><rect x={690} y={190} width={540} height={92} rx={12} fill="#fffaf0" stroke={INK} strokeWidth={7} /><Txt x={960} y={253} size={48} fill={INK}>FRENCH GUIANA</Txt></g> : null}
      </View>
    </Stage>
  );
};
export default River;
