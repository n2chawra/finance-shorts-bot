// Singapore and Malaysia: two skylines, a causeway of lorries between them, and the border itself, a row of buoys and a
// red rope floating in the middle of the strait. The road crosses it; the land never does. Then Singapore goes under.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive } from "../../flat/life";
import { INK, Stage, View, motion, rng } from "../../flat/kit";
import { Bubbles, FlagPole, RED, Rope, Sky, Truck, Water, clamp01, ease, fOf, kAct, level, on, zoomOf, type Any } from "./props";

const City: React.FC<{ x: number; seed: string; t: number; k: number; tone: string[]; hero?: boolean }> = ({ x, seed, t, k, tone, hero }) => {
  const r = rng(seed);
  return (
    <g>
      {Array.from({ length: 7 }, (_, i) => {
        const h = (150 + r() * 240) * clamp01(k * 1.4 - i * 0.05), w = 74, X = x + i * 80;
        return <g key={i}><rect x={X} y={640 - h} width={w} height={h} fill={tone[i % tone.length]} stroke={INK} strokeWidth={6} />{Array.from({ length: Math.floor(h / 46) }, (_, j) => [0, 1].map((c) => <rect key={`${j}${c}`} x={X + 12 + c * 28} y={640 - h + 16 + j * 46} width={20} height={24} fill={Math.sin(t / 14 + i * 3 + j * 2 + c) > -0.4 ? "#ffe9a3" : "#4a6178"} />))}</g>;
      })}
      {hero ? <g transform={`translate(${x + 210} 0)`}>{[0, 110, 220].map((d) => <path key={d} d={`M${d},640 L${d + 14},330 h46 L${d + 74},640 Z`} fill="#cfe3ea" stroke={INK} strokeWidth={6} />)}<path d="M-30,330 Q140,286 330,322 L316,350 Q140,320 -18,356 Z" fill="#fbf4e2" stroke={INK} strokeWidth={7} strokeLinejoin="round" /></g> : null}
    </g>
  );
};

const Causeway: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const P = p.beat.params as Any, acts: Any[] = P.acts ?? [];
  const sink = level(m, acts, 0, "sink", 32), rope = kAct(m, acts, "rope", 26), road = ease(kAct(m, acts, "road", 18)), dive = ease(kAct(m, acts, "dive", 24));
  const go = Math.max(0, m.t - fOf(m, acts, "trucks"));
  return (
    <Stage p={p} bg="#8fd0ec" vignette={0.24}>
      <View zoom={zoomOf(m, P.camera)} cx={960 + m.lerp([0, m.end], [-30, 60])} cy={540 + 60 * dive}>
        <Sky t={m.t} sun={0.5} />
        <rect x={-300} y={600} width={2600} height={560} fill="#4aa3c4" />
        {/* Malaysia on the left, Singapore on the right */}
        <City x={-60} seed="johor25" t={m.t} k={1} tone={["#e8cf98", "#d9a866", "#c9b7a0"]} />
        <path d="M-300,640 H520 Q560,690 500,780 L-300,860 Z" fill="#7fb35a" stroke={INK} strokeWidth={7} />
        <FlagPole x={420} y={640} h={250} w={140} name="Malaysia" k={1} />
        <g transform={`translate(0 ${sink * 480}) rotate(${sink * 7} 1650 640)`}>
          <City x={1420} seed="sing25" t={m.t} k={1} tone={["#b8cbd6", "#e2d7c3", "#9fb8c9"]} hero />
          <path d="M1400,640 H2300 V860 L1440,790 Q1370,700 1400,640 Z" fill="#7fb35a" stroke={INK} strokeWidth={7} />
          <Alive x={1436} y={640} hit={fOf(m, acts, "fish")} seed="sg"><FlagPole x={1436} y={640} h={270} w={140} name="Singapore" k={1} /></Alive>
        </g>
        {/* the road over the water, on piles */}
        {road > 0 ? <g transform={`translate(0 ${sink * 60})`}>{Array.from({ length: 8 }, (_, i) => 540 + i * 118).filter((x) => x < 500 + 940 * road).map((x) => <rect key={x} x={x} y={690} width={30} height={170} fill="#b9b6ae" stroke={INK} strokeWidth={5} />)}<rect x={480} y={664} width={960 * road} height={34} fill="#6d6a78" stroke={INK} strokeWidth={6} /><line x1={500} y1={681} x2={480 + 950 * road} y2={681} stroke="#ffd84a" strokeWidth={5} strokeDasharray="32 26" />
          {go > 0 ? [0, 1, 2, 3].map((i) => { const x = 420 + ((go * 6.5 + i * 270) % 1080); return x < 480 + 960 * road ? <Truck key={i} x={x} y={664} t={m.t + i * 5} s={0.82} color={["#f2b544", "#3fa66b", "#d15c9b", "#3a7fd5"][i]} /> : null; }) : null}</g> : null}
        <Water y={752} t={m.t} x0={-300} w={2600} amp={8} o={0.66} deep="#2f86ad" />
        {/* the border: buoys and a rope along the middle of the strait */}
        {rope > 0 ? <g>{[0, 1, 2, 3].map((i) => { const x = 930 + i * 26, y = 770 + i * 74; return clamp01(rope * 4 - i) > 0 ? <g key={i} transform={`translate(${x} ${y + m.wave(26, 6, i)}) scale(${(0.8 + i * 0.16) * clamp01(rope * 4 - i)})`}><path d="M-26,0 L-14,-56 h28 L26,0 Z" fill={RED} stroke={INK} strokeWidth={6} /><rect x={-30} y={-6} width={60} height={20} rx={9} fill="#fbf4e2" stroke={INK} strokeWidth={5} /></g> : null; })}<Rope a={[930, 762]} b={[1012, 1010]} k={rope} t={m.t} sag={10} /></g> : null}
        {on(m, acts, "fish") ? [0, 1, 2].map((i) => { const x = 760 + ((m.t - fOf(m, acts, "fish")) * (3 + i)) + i * 60, y = 850 + i * 44 + m.wave(22, 10, i); return <g key={i} transform={`translate(${x} ${y})`}><ellipse rx={34} ry={17} fill="#ffb347" stroke={INK} strokeWidth={5} /><path d="M-30,0 l-26,-16 v32 Z" fill="#ffb347" stroke={INK} strokeWidth={5} strokeLinejoin="round" /><circle cx={16} cy={-4} r={4} fill={INK} /></g>; }) : null}
        {sink > 0.3 ? <Bubbles x={1660} y={900} t={m.t} from={fOf(m, acts, "sink") + 8} top={740} n={13} /> : null}
      </View>
    </Stage>
  );
};
export default Causeway;
