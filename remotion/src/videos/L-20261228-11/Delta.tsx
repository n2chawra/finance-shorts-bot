// Bangladesh at river height: a wide brown river in green delta country. A small boat noses out of the reeds, a market
// fills the bank, washing and cooking smoke go up over tin roofs, a string of loaded boats comes down, the flag runs up
// the ferry's mast and the bank cheers. The headcount comes from `params.fig.pop`.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, Stage, Tag, View, motion, rng } from "../../flat/kit";
import { FlagArt } from "../../flat/flags";
import { Crowd, GOLD, Palm, Peep, RED, Sky, Water, clamp01, ease, fOf, kAct, on, zoomOf, type Any } from "./props";

const Boat: React.FC<{ x: number; y: number; s: number; i: number; t: number; load?: number }> = ({ x, y, s, i, t, load = 5 }) => (
  <g transform={`translate(${x} ${y + Math.sin(t / 9 + i) * 4}) scale(${s}) rotate(${Math.sin(t / 13 + i) * 1.6})`} data-probe="skip">
    {Array.from({ length: load }, (_, j) => <Peep key={j} x={-120 + j * (240 / Math.max(1, load - 1))} y={4} s={126} i={i * 7 + j * 3} up={0.15 + 0.2 * Math.sin(t / 9 + j)} />)}
    <path d="M-250,-34 Q-180,16 -120,14 H130 Q190,16 262,-46 Q236,58 150,66 H-140 Q-220,60 -250,-34 Z" fill={["#8a4f2c", "#2f6b7a", "#a8452f"][i % 3]} stroke={INK} strokeWidth={8} strokeLinejoin="round" /><path d="M-206,26 H214" stroke={GOLD} strokeWidth={9} />
    <path d="M-60,-104 Q0,-164 76,-104 L70,-62 Q8,-112 -54,-62 Z" fill="#d9b26a" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
  </g>
);
const Delta: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const P = p.beat.params as Any, acts: Any[] = P.acts ?? [], r = rng("delta28");
  const bt = m.t - fOf(m, acts, "boat"), mk = kAct(m, acts, "market", 34), rf = m.t - fOf(m, acts, "roofs"), fl = m.t - fOf(m, acts, "fleet"), flag = kAct(m, acts, "flag", 20), cheer = on(m, acts, "cheer") ? 1 : 0;
  return (
    <Stage p={p} bg="#d9efe0" vignette={0.24}>
      <View zoom={zoomOf(m, P.camera)} cx={960 + m.wave(240, 16)} cy={552}>
        <Sky t={m.t} top="#7fc4d8" low="#fdf0cf" sun={[1450, 290, 58]} />
        <g data-probe="skip">
          <path d="M-300,540 Q200,500 700,528 T1700,516 T2300,530 V720 H-300 Z" fill="#8cc67a" stroke={INK} strokeWidth={6} />{Array.from({ length: 9 }, (_, i) => <path key={i} d={`M${-200 + i * 260},560 q130,-20 250,4`} fill="none" stroke="#5fa45a" strokeWidth={10} />)}
          <path d="M-300,610 Q960,570 2300,616 V760 H-300 Z" fill="#5fae5f" stroke={INK} strokeWidth={7} />
          {/* tin roofs along the bank, with smoke and washing */}
          {Array.from({ length: 13 }, (_, i) => { const x = 60 + i * 144, h = 92 + r() * 40, y = 668; return <g key={i}><rect x={x} y={y - h} width={118} height={h} fill={["#d9b26a", "#c98b62", "#8fb8a8"][i % 3]} stroke={INK} strokeWidth={6} /><path d={`M${x - 14},${y - h + 4} L${x + 58},${y - h - 48} L${x + 132},${y - h + 4} Z`} fill={i % 2 ? "#a9adc4" : "#c9604a"} stroke={INK} strokeWidth={6} strokeLinejoin="round" /><rect x={x + 40} y={y - 56} width={38} height={56} fill="#5a3a28" stroke={INK} strokeWidth={5} />
            {rf > i * 1.5 && i % 2 === 0 ? [0, 1, 2].map((j) => { const u = (((rf - i) * 1.3 + j * 26) % 78) / 78; return <circle key={j} cx={x + 60 + Math.sin(u * 5) * 16} cy={y - h - 54 - u * 170} r={13 + 28 * u} fill="#f4f1e8" stroke={INK} strokeWidth={3} opacity={(1 - u) * 0.85} />; }) : null}
            {rf > i * 1.5 && i % 2 === 1 ? <g><path d={`M${x - 26},${y - h - 26} q84,34 170,0`} fill="none" stroke={INK} strokeWidth={4} />{[0, 1, 2, 3].map((j) => <rect key={j} x={x - 6 + j * 36} y={y - h - 18 + (j === 1 || j === 2 ? 8 : 0)} width={26} height={36 + m.wave(18, 3, j)} fill={[RED, GOLD, "#3f8fb5", "#fffdf6"][j]} stroke={INK} strokeWidth={4} />)}</g> : null}</g>; })}
        </g>
        <Palm x={40} y={690} h={330} t={m.t} lean={34} /><Palm x={1880} y={690} h={360} t={m.t} lean={-46} /><Palm x={1010} y={640} h={250} t={m.t} lean={20} />
        {/* the market on the bank */}
        <g data-probe="skip">{[300, 640, 1260, 1580].map((x, i) => { const k = clamp01(mk * 1.8 - i * 0.2); return k > 0 ? <g key={x} transform={`translate(${x} 722) scale(1 ${ease(k)})`}><path d="M-88,0 V-120 M88,0 V-120" stroke={INK} strokeWidth={9} /><path d="M-110,-116 L-88,-172 H88 L110,-116 Z" fill={i % 2 ? GOLD : RED} stroke={INK} strokeWidth={7} strokeLinejoin="round" />{[-60, -20, 20, 60].map((q) => <path key={q} d={`M${q},-170 l${q * 0.24},52`} stroke="#fffdf6" strokeWidth={12} />)}<rect x={-92} y={-46} width={184} height={46} fill="#c98b4a" stroke={INK} strokeWidth={6} />{[-66, -36, -6, 26, 58].map((q, j) => <circle key={q} cx={q} cy={-54} r={15} fill={["#ff8f3a", "#8cc63f", "#ffd84a"][j % 3]} stroke={INK} strokeWidth={4} />)}</g> : null; })}</g>
        <Crowd x={90} y={736} w={1740} rows={2} per={22} s={118} t={m.t} cheer={cheer} k={mk} seed="bazar" dy={24} />
        <Water y={778} t={m.t} deep="#9a7a4e" amp={7} o={1} bottom={1300} />
        {/* reeds, the small boat, the loaded fleet, the ferry with the flag */}
        <Boat x={bt > 0 ? -120 + Math.min(620, bt * 5.4) + bt * 0.4 : -200} y={838} s={0.8} i={0} t={m.t} load={2} />
        {fl > 0 ? [0, 1, 2].map((i) => <Boat key={i} x={2160 + i * 560 - ease(fl / 90) * 1560 - fl * 1.1} y={866 + (i % 2) * 36} s={0.96} i={i + 1} t={m.t} load={6} />) : null}
        {flag > 0 ? <g transform={`translate(${960} ${640})`} data-probe="skip"><line x1={0} y1={90} x2={0} y2={-300} stroke={INK} strokeWidth={14} /><line x1={0} y1={90} x2={0} y2={-300} stroke="#d9d2c0" strokeWidth={6} /><g transform={`translate(6 ${-296 + (1 - ease(flag)) * 240})`}><rect x={-4} y={-4} width={278} height={184} fill={INK} /><FlagArt name={P.flag} x={0} y={0} w={270} h={176} wave /></g></g> : null}
        <g data-probe="skip">{Array.from({ length: 13 }, (_, i) => <path key={i} d={`M${-40 + i * 22},1010 q${-8 + m.wave(50, 7, i)},-90 ${6 + m.wave(50, 12, i)},${-150 - (i % 3) * 26}`} fill="none" stroke={i % 2 ? "#4f8f4a" : "#6fae5a"} strokeWidth={11} strokeLinecap="round" />)}</g>
        {on(m, acts, "market") ? <Tag x={270} y={290} w={400} h={112} text={P.fig?.pop ?? ""} size={76} bg="#fffaf0" k={m.pop(fOf(m, acts, "market"))} hit={fOf(m, acts, "flag")} /> : null}
      </View>
    </Stage>
  );
};
export default Delta;
