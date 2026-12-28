// The English Channel: Britain's white cliff on the left, France's on the right, a ferry between and a crowd on each edge.
// The two countries are a few hundred thousand people apart (`params.fig.gap`); then the bar's crates land in the sea and
// both cliffs go under in the same round. The headcounts and the bar come from `params.fig`.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, Stage, Tag, View, motion } from "../../flat/kit";
import { Seabird } from "../../flat/nature";
import { CrateStack, Crowd, FlagPole, GOLD, Sky, Water, clamp01, ease, fOf, kAct, on, zoomOf, type Any } from "./props";

const UK = "United Kingdom";
const Channel: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const P = p.beat.params as Any, acts: Any[] = P.acts ?? [], fig = P.fig ?? {}, st = !!P.stood;
  const cl = st ? 1 : ease(clamp01((m.t + 6 - Math.min(0, fOf(m, acts, "cliffs"))) / 30)), fa = st ? 1 : kAct(m, acts, "flaga", 16), fb = st ? 1 : kAct(m, acts, "flagb", 16), crowd = st ? 1 : kAct(m, acts, "crowds", 26), stare = on(m, acts, "stare"), shade = kAct(m, acts, "shadow", 26);
  const cr = m.t - fOf(m, acts, "crates"), land = clamp01((cr + 9) / 9), drop = kAct(m, acts, "drop", 40), flee = m.t - fOf(m, acts, "flee"), ferry = m.t - fOf(m, acts, "ferry");
  const dy = drop * drop * 560, jolt = cr > 0 ? Math.sin(cr * 1.8) * 13 * Math.exp(-cr / 9) : 0;
  const fx = st ? 760 - Math.max(0, flee) * 9 : ferry > 0 ? 560 + ferry * 5.4 : 560, dir = st && flee > 0 ? -1 : 1;
  const cliff = (side: 1 | -1, name: string, k: number) => {
    const x = side < 0 ? -(1 - cl) * 760 : 1920 + (1 - cl) * 760, q = (v: number) => x - side * v;   // v: how far in from the frame's edge
    return (
      <g key={name} transform={`translate(0 ${dy}) rotate(${side * drop * -5} ${q(200)} 700)`}>
        <g data-probe="skip"><path d={`M${q(-400)},400 L${q(260)},410 Q${q(470)},404 ${q(560)},438 L${q(532)},560 L${q(572)},680 L${q(540)},800 L${q(600)},1300 L${q(-400)},1300 Z`} fill="#f7f3e6" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
          {[520, 610, 700, 780].map((y, i) => <path key={y} d={`M${q(-60)},${y} L${q(200 + i * 40)},${y + 14} L${q(420 + (i % 2) * 60)},${y - 6}`} fill="none" stroke="#d3ccb6" strokeWidth={9} strokeLinejoin="round" />)}{[90, 230, 360, 470].map((v, i) => <path key={v} d={`M${q(v)},${450 + i * 6} l${side * 14},120 l${-side * 20},110`} fill="none" stroke="#e2dbc6" strokeWidth={8} />)}
          <path d={`M${q(-400)},356 L${q(300)},372 Q${q(500)},376 ${q(574)},436 Q${q(420)},432 ${q(250)},428 L${q(-400)},424 Z`} fill="#7cbb62" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
          {side < 0 ? <g transform={`translate(${q(66)} 372)`}><path d="M-34,0 L-24,-190 h48 L34,0 Z" fill="#fffdf6" stroke={INK} strokeWidth={7} /><path d="M-31,-60 L-27,-120 h54 L31,-60 Z" fill="#e8453c" stroke={INK} strokeWidth={5} /><rect x={-26} y={-230} width={52} height={42} fill={GOLD} stroke={INK} strokeWidth={6} /><path d="M-32,-230 L0,-264 L32,-230 Z" fill="#e8453c" stroke={INK} strokeWidth={6} /></g>
            : <g transform={`translate(${q(70)} 372)`}><rect x={-62} y={-110} width={124} height={112} fill="#f4d9a8" stroke={INK} strokeWidth={7} /><path d="M-74,-110 L-48,-176 H48 L74,-110 Z" fill="#5f6f94" stroke={INK} strokeWidth={7} strokeLinejoin="round" />{[-30, 20].map((w) => <rect key={w} x={w - 10} y={-84} width={28} height={42} fill="#8fd0ec" stroke={INK} strokeWidth={5} />)}</g>}
        </g>
        <FlagPole x={q(side < 0 ? 170 : 330)} y={384} h={176} w={150} name={name} k={k} />
        {crowd > 0 ? <Crowd x={side < 0 ? q(236) : q(550)} y={398} w={310} rows={2} per={7} s={98} t={m.t} cheer={drop > 0 ? 1 : stare ? 0 : 0.6} k={crowd} seed={name} dy={26} /> : null}
      </g>
    );
  };
  return (
    <Stage p={p} bg="#cfe3ea" vignette={0.24}>
      <View zoom={zoomOf(m, P.camera)} cx={960 + jolt} cy={556 + jolt * 0.6}>
        <Sky t={m.t} top={st ? "#5f7fa8" : "#6fb6dc"} low="#f4ead6" clouds={3} sun={[960, 330, 50]} />
        <Water y={650} t={m.t} deep="#3f8aa8" bottom={1300} amp={9} o={1} />
        {[0, 1, 2].map((i) => <Seabird key={i} x={((m.t * (3 + i) + i * 640) % 2300) - 160} y={150 + i * 62 + m.wave(50, 14, i)} s={52} t={m.t} dir={1} phase={i} />)}
        {land > 0 && st ? <g transform={`translate(0 ${(1 - land) ** 2 * -1000 + m.wave(50, 5)})`}><CrateStack x={960} y={740} n={4} t={m.t} jump={clamp01(1 - cr / 24)} text={fig.bar} w={186} hit={fOf(m, acts, "drop")} /></g> : null}
        {cr > 0 && cr < 26 ? <g data-probe="skip">{Array.from({ length: 13 }, (_, i) => <circle key={i} cx={960 + (i - 6) * (30 + cr * 5)} cy={730 - Math.sin((cr / 26) * Math.PI) * (210 - Math.abs(i - 6) * 26)} r={20} fill="#eafaff" stroke={INK} strokeWidth={4} opacity={1 - cr / 28} />)}</g> : null}
        {cliff(-1, UK, fa)}{cliff(1, "France", fb)}
        {/* the ferry */}
        <g transform={`translate(${fx} ${st ? 838 : 780 + m.wave(44, 6)}) scale(${dir} 1) rotate(${m.wave(60, 1.6)})`} data-probe="skip"><path d="M-230,0 H250 L206,82 H-196 Z" fill="#fffdf6" stroke={INK} strokeWidth={9} strokeLinejoin="round" /><path d="M-222,20 H242 L232,40 H-212 Z" fill="#3f6fb5" /><rect x={-170} y={-68} width={330} height={70} fill="#fffdf6" stroke={INK} strokeWidth={8} /><rect x={-110} y={-118} width={210} height={52} fill="#e6edf2" stroke={INK} strokeWidth={7} />{Array.from({ length: 8 }, (_, i) => <rect key={i} x={-150 + i * 38} y={-48} width={24} height={28} rx={5} fill="#3b5a78" />)}<path d="M-50,-118 v-66 h46 v66 Z" fill="#e8453c" stroke={INK} strokeWidth={7} />{[0, 1, 2, 3].map((i) => { const u = ((m.t * 1.4 + i * 22) % 88) / 88; return <circle key={i} cx={-28 - u * 130} cy={-200 - u * 90} r={16 + u * 34} fill="#f4f1e8" stroke={INK} strokeWidth={3} opacity={(1 - u) * 0.8} />; })}</g>
        <Water y={870} t={m.t + 40} deep="#2f7896" bottom={1300} amp={10} o={0.82} />
        {on(m, acts, "crowds") && fig.gap ? <><Tag x={735} y={230} w={450} h={124} text={fig.gap} size={86} bg={GOLD} k={m.pop(fOf(m, acts, "crowds"))} hit={fOf(m, acts, "stare")} /><Tag x={800} y={368} w={320} h={66} text="PEOPLE APART" size={38} bg="#fffaf0" k={m.pop(fOf(m, acts, "crowds") + 5)} /></> : null}
        {on(m, acts, "platea") ? <Tag x={210 - 0} y={470 + dy} w={320} h={100} text={fig.uk ?? ""} size={70} bg="#fffaf0" k={m.pop(fOf(m, acts, "platea"))} hit={fOf(m, acts, "drop")} /> : null}
        {on(m, acts, "plateb") ? <Tag x={1430} y={470 + dy} w={320} h={100} text={fig.france ?? ""} size={70} bg="#fffaf0" k={m.pop(fOf(m, acts, "plateb"))} hit={fOf(m, acts, "drop")} /> : null}
        {shade > 0 ? <path d={`M${1500 - 0},-400 L${300 - 700 * ease(shade)},-400 L${200 - 700 * ease(shade)},1400 L${2300},1400 L2300,-400 Z`} fill="#141c3c" opacity={0.4 * ease(shade)} data-probe="skip" /> : null}
      </View>
    </Stage>
  );
};
export default Channel;
