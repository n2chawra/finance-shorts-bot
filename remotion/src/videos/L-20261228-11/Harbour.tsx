// Monaco: a steep harbour town above a marina. The bar's crates double twice on the quay, the town leans, the yachts heel
// over and sail out, Palau's flag on the last one. The bar comes from `params.fig.bar`.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, Stage, View, motion } from "../../flat/kit";
import { FlagArt } from "../../flat/flags";
import { CrateStack, Crowd, FlagPole, Houses, Sky, Water, actsOf, clamp01, ease, fOf, frameOf, kAct, zoomOf, type Any } from "./props";

const Harbour: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const P = p.beat.params as Any, acts: Any[] = P.acts ?? [];
  const dbl = actsOf(acts, "double").map((a) => frameOf(m, a)).filter((f) => m.t >= f), n = 2 ** dbl.length, last = dbl[dbl.length - 1] ?? -99;
  const lean = kAct(m, acts, "lean", 40), sail = m.t - fOf(m, acts, "sail"), pal = m.t - fOf(m, acts, "palau"), jolt = Math.sin((m.t - last) * 1.8) * 10 * Math.exp(-(m.t - last) / 9);
  const yacht = (x: number, y: number, s: number, i: number, flag?: string) => {
    const q = Math.max(0, flag ? pal : sail - i * 4), dx = q * q * 0.22 + q * 4, tip = Math.min(24, q * 1.1) + m.wave(50, 2.5, i);
    return <g key={i} transform={`translate(${x - dx} ${y + m.wave(44, 5, i)}) rotate(${-tip}) scale(${s})`} data-probe="skip">
      <path d="M-190,0 H210 L150,66 H-150 Z" fill="#fffdf6" stroke={INK} strokeWidth={8} strokeLinejoin="round" /><path d="M-176,18 H190 L182,28 H-168 Z" fill={i % 2 ? "#3f8fb5" : "#e8453c"} /><path d="M-90,0 v-42 h150 l40,42 Z" fill="#dff0f5" stroke={INK} strokeWidth={7} strokeLinejoin="round" />{[-70, -30, 10].map((w) => <rect key={w} x={w} y={-32} width={28} height={18} rx={4} fill="#3b5a78" />)}
      <line x1={0} y1={-42} x2={0} y2={-350} stroke={INK} strokeWidth={9} />{flag ? <FlagArt name={flag} x={6} y={-348} w={190} h={126} wave /> : <><path d="M10,-340 L10,-64 L160,-64 Z" fill="#fffaf0" stroke={INK} strokeWidth={6} strokeLinejoin="round" /><path d="M-10,-316 L-10,-70 L-104,-70 Z" fill={i % 2 ? "#ffd84a" : "#8fd0ec"} stroke={INK} strokeWidth={6} strokeLinejoin="round" /></>}
    </g>;
  };
  return (
    <Stage p={p} bg="#ffe3bd" vignette={0.24}>
      <View zoom={zoomOf(m, P.camera)} cx={960 + jolt} cy={550 + jolt * 0.5}>
        <Sky t={m.t} top="#79c0e6" low="#ffe9c9" sun={[260, 250, 56]} />
        <g transform={`rotate(${-3.2 * ease(lean)} 1100 760)`} data-probe="skip">
          <path d="M-300,640 L120,470 L420,300 L760,360 L1100,210 L1500,120 L1840,260 L2300,200 V900 H-300 Z" fill="#a9a58a" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
          <Houses x={520} y={510} n={13} w={104} h={118} seed="mo1" /><Houses x={360} y={620} n={15} w={108} h={128} seed="mo2" /><Houses x={200} y={735} n={18} w={112} h={136} seed="mo3" />
          <g transform="translate(1210 420)"><rect x={-150} y={-120} width={300} height={130} fill="#f7e3b5" stroke={INK} strokeWidth={7} />{[-100, 100].map((x) => <g key={x}><rect x={x - 34} y={-190} width={68} height={200} fill="#fbf0d2" stroke={INK} strokeWidth={6} /><path d={`M${x - 42},-190 q42,-70 84,0 Z`} fill="#4f9a8a" stroke={INK} strokeWidth={6} /></g>)}{[-40, 0, 40].map((x) => <path key={x} d={`M${x - 14},8 v-60 q14,-20 28,0 v60 Z`} fill="#7a5a78" stroke={INK} strokeWidth={5} />)}</g>
        </g>
        <FlagPole x={840} y={735} h={420} w={230} name="Monaco" k={clamp01((m.t + 10) / 12)} down={ease(clamp01((sail - 24) / 24))} />
        <g data-probe="skip"><rect x={-300} y={728} width={2600} height={70} fill="#d8c8a6" stroke={INK} strokeWidth={7} />{Array.from({ length: 20 }, (_, i) => <line key={i} x1={-240 + i * 125} x2={-240 + i * 125} y1={732} y2={796} stroke="#a89873" strokeWidth={5} />)}</g>
        <Crowd x={1000} y={742} w={330} rows={1} per={6} s={92} t={m.t} cheer={lean > 0 ? 0.8 : 0.1} seed="quay" />
        <CrateStack x={1560} y={736} n={n} t={m.t} jump={clamp01(1 - (m.t - last) / 24)} grow={clamp01((m.t - last) / 14)} text={n > 2 ? P.fig?.bar : undefined} hit={last} w={n > 2 ? 150 : 190} />
        <Water y={800} t={m.t} deep="#2f87b0" amp={8} o={0.96} bottom={1300} />
        {yacht(420, 806, 1, 0)}{yacht(860, 838, 1.12, 1)}{yacht(1270, 812, 0.94, 2)}{yacht(1640, 850, 1.06, 3, pal > -200 ? "Palau" : undefined)}
      </View>
    </Stage>
  );
};
export default Harbour;
