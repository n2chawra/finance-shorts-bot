// Island countries, three or so in a row in one sea, each with its own landmark and its flag: a snow-capped volcano and
// a red shrine gate, a palm and a stilt hut, a tea hill with a white dome, a geyser, a baobab. `pop` brings one up,
// `sink` takes it under on its name: a wobble, a list to one side, bubbles, and the flag last. Nothing is counted here.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive } from "../../flat/life";
import { INK, Limb, Stage, View, Txt, motion } from "../../flat/kit";
import { Seabird } from "../../flat/nature";
import { Bubbles, FlagPole, RED, Sky, Water, actsOf, clamp01, ease, frameOf, zoomOf, type Any, type M } from "./props";

const Palm: React.FC<{ x: number; y: number; h: number; t: number }> = ({ x, y, h, t }) => (
  <g transform={`rotate(${Math.sin(t / 22 + x) * 2.5} ${x} ${y})`}>
    <path d={`M${x},${y} q${h * 0.12},${-h * 0.5} ${h * 0.05},${-h}`} fill="none" stroke={INK} strokeWidth={h * 0.12} strokeLinecap="round" /><path d={`M${x},${y} q${h * 0.12},${-h * 0.5} ${h * 0.05},${-h}`} fill="none" stroke="#a9774a" strokeWidth={h * 0.07} strokeLinecap="round" />
    {[-160, -125, -55, -20, 15, 165].map((a, i) => { const q = (a * Math.PI) / 180, X = x + h * 0.05, Y = y - h; return <path key={a} d={`M${X},${Y} Q${X + Math.cos(q) * h * 0.3},${Y + Math.sin(q) * h * 0.3 - h * 0.1} ${X + Math.cos(q) * h * 0.52},${Y + Math.sin(q) * h * 0.36 + h * 0.14} Q${X + Math.cos(q) * h * 0.22},${Y + Math.sin(q) * h * 0.2 + h * 0.04} ${X},${Y} Z`} fill={i % 2 ? "#4f9a55" : "#3f8547"} stroke={INK} strokeWidth={5} strokeLinejoin="round" />; })}
  </g>
);

const Mark: React.FC<{ kind: string; m: M }> = ({ kind, m }) => {
  const t = m.t;
  switch (kind) {
    case "fuji": return (
      <g><path d="M-210,0 Q-90,-120 -46,-300 L46,-300 Q90,-120 210,0 Z" fill="#6d83ad" stroke={INK} strokeWidth={7} strokeLinejoin="round" /><path d="M-72,-216 Q-54,-260 -46,-300 L46,-300 Q54,-260 72,-216 L40,-236 L14,-204 L-14,-238 L-42,-206 Z" fill="#ffffff" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <g transform="translate(120 10)"><Limb a={[-44, 0]} b={[-38, -128]} w={16} color={RED} /><Limb a={[44, 0]} b={[38, -128]} w={16} color={RED} /><path d="M-78,-138 q78,18 156,0 l-6,-22 q-72,16 -144,0 Z" fill={RED} stroke={INK} strokeWidth={6} strokeLinejoin="round" /><rect x={-54} y={-104} width={108} height={14} fill={RED} stroke={INK} strokeWidth={5} /></g></g>);
    case "hut": return (
      <g><Palm x={-110} y={0} h={250} t={t} /><Palm x={-40} y={6} h={190} t={t + 20} /><g transform="translate(80 0)">{[-50, 0, 50].map((x) => <Limb key={x} a={[x, 0]} b={[x, -60]} w={10} color="#a9774a" />)}<rect x={-70} y={-140} width={140} height={84} fill="#d9a866" stroke={INK} strokeWidth={6} /><path d="M-96,-136 L0,-222 L96,-136 Z" fill="#b5834a" stroke={INK} strokeWidth={6} strokeLinejoin="round" /><rect x={-18} y={-112} width={36} height={56} fill="#5b3a24" stroke={INK} strokeWidth={5} /></g></g>);
    case "stupa": return (
      <g><path d="M-200,0 Q-120,-170 -20,-150 Q90,-130 190,0 Z" fill="#5fa05a" stroke={INK} strokeWidth={7} />{[0, 1, 2, 3].map((i) => <path key={i} d={`M${-168 + i * 22},${-22 - i * 34} Q-20,${-60 - i * 34} ${152 - i * 24},${-22 - i * 30}`} fill="none" stroke="#3f7d47" strokeWidth={8} />)}
        <g transform="translate(20 -120)"><path d="M-74,0 Q-74,-104 0,-104 Q74,-104 74,0 Z" fill="#fffdf6" stroke={INK} strokeWidth={6} /><rect x={-20} y={-128} width={40} height={26} fill="#fffdf6" stroke={INK} strokeWidth={5} /><path d="M-12,-128 L0,-200 L12,-128 Z" fill="#ffd84a" stroke={INK} strokeWidth={5} /></g></g>);
    case "geyser": { const g = 0.5 + 0.5 * Math.sin(t / 9); return (
      <g><path d="M-200,0 L-120,-130 L-60,-90 L20,-180 L110,-70 L200,0 Z" fill="#7b8290" stroke={INK} strokeWidth={7} strokeLinejoin="round" /><path d="M-20,-134 L20,-180 L58,-134 L30,-120 L10,-138 Z" fill="#ffffff" stroke={INK} strokeWidth={5} /><path d={`M-128,-60 Q-150,${-160 - 90 * g} -186,${-190 - 110 * g} Q-120,${-250 - 120 * g} -70,${-190 - 110 * g} Q-104,${-150 - 90 * g} -112,-60 Z`} fill="#f4fbfb" stroke="#8fd0ec" strokeWidth={6} opacity={0.95} /></g>); }
    case "fort": return (
      <g><path d="M-190,0 L-170,-70 L170,-70 L190,0 Z" fill="#d8b878" stroke={INK} strokeWidth={7} /><rect x={-150} y={-160} width={300} height={92} fill="#e8cf98" stroke={INK} strokeWidth={7} />{[-150, -90, -30, 30, 90].map((x) => <rect key={x} x={x + 6} y={-186} width={40} height={30} fill="#e8cf98" stroke={INK} strokeWidth={5} />)}<path d="M-56,-160 Q-56,-262 0,-262 Q56,-262 56,-160 Z" fill="#c8553d" stroke={INK} strokeWidth={6} /><path d="M-20,-70 v-44 q20,-24 40,0 v44 Z" fill="#5b3a24" stroke={INK} strokeWidth={5} /></g>);
    case "baobab": return (
      <g><path d="M-52,0 Q-30,-120 -44,-230 L44,-230 Q30,-120 52,0 Z" fill="#b98a68" stroke={INK} strokeWidth={7} />{[-70, -30, 20, 66].map((a, i) => <g key={a}><Limb a={[a * 0.4, -224]} b={[a * 2, -300 - (i % 2) * 24]} w={14} color="#b98a68" /><ellipse cx={a * 2} cy={-312 - (i % 2) * 24} rx={54} ry={26} fill="#6f9a5b" stroke={INK} strokeWidth={6} /></g>)}<Palm x={150} y={4} h={130} t={t} /></g>);
    default: return <g><Palm x={-60} y={0} h={250} t={t} /><Palm x={30} y={4} h={300} t={t + 12} /><Palm x={110} y={0} h={210} t={t + 30} /><ellipse cx={-130} cy={-16} rx={44} ry={28} fill="#a7a1a0" stroke={INK} strokeWidth={6} /></g>;
  }
};

const LANDS: Record<string, string> = { geyser: "#9aa3a0", baobab: "#d98a58" };
const Islets: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const P = p.beat.params as Any, acts: Any[] = P.acts ?? [], isles: Any[] = P.isles ?? [];
  const boat = actsOf(acts, "boat")[0], bk = boat ? clamp01((m.t - frameOf(m, boat)) / 110) : 0;
  const n = isles.length, y = 730;
  return (
    <Stage p={p} bg={P.dusk ? "#f6c08a" : "#8fd0ec"} vignette={0.24}>
      <View zoom={zoomOf(m, P.camera)} cx={960 + m.lerp([0, m.end], [-44, 44])}>
        {P.dusk ? <g data-probe="skip"><rect x={-400} y={-400} width={2800} height={1500} fill="#f8c98f" /><circle cx={960} cy={560} r={150} fill="#fff0b8" /><rect x={-400} y={-400} width={2800} height={560} fill="#e99a78" opacity={0.45} /></g> : <Sky t={m.t} sun={0.4} />}
        <rect x={-300} y={600} width={2600} height={560} fill={P.dusk ? "#4a86a8" : "#4aa3c4"} />
        {Array.from({ length: 22 }, (_, i) => { const x = ((i * 311 + m.t * (0.5 + (i % 3) * 0.4)) % 2300) - 200; return <path key={i} d={`M${x - 30},${622 + (i % 6) * 20} q30,-11 60,0`} fill="none" stroke="#eafaff" strokeWidth={5} opacity={0.55} strokeLinecap="round" />; })}
        {bk > 0 ? <g transform={`translate(${-200 + 2300 * bk} ${642 + m.wave(26, 6)}) rotate(${m.wave(34, 3)})`}><path d="M-120,0 h240 l-34,44 h-176 Z" fill="#fbf4e2" stroke={INK} strokeWidth={6} /><rect x={-70} y={-44} width={130} height={44} fill={RED} stroke={INK} strokeWidth={6} />{[-46, -8, 30].map((x) => <circle key={x} cx={x} cy={-22} r={11} fill="#8fd0ec" stroke={INK} strokeWidth={4} />)}</g> : null}
        {isles.map((it, i) => {
          const pop = actsOf(acts, "pop").find((a) => a.i === i), sink = actsOf(acts, "sink").find((a) => a.i === i), wob = actsOf(acts, "wobble").find((a) => a.i === i);
          const k = pop ? m.pop(frameOf(m, pop)) : 1, u = sink ? clamp01((m.t - frameOf(m, sink)) / 30) : 0, w = wob ? clamp01((m.t - frameOf(m, wob)) / 26) : 0;
          if (k <= 0) return null;
          const x = (1920 / n) * (i + 0.5) + (it.dx ?? 0), s = it.s ?? (n > 3 ? 0.86 : 1.12);
          const dy = (1 - k) * 420 + ease(u) * 560, rot = ease(u) * (i % 2 ? -16 : 16) + (w > 0 && w < 1 ? Math.sin(w * 22) * 5 * (1 - w) : 0) + m.wave(80, 0.6, i);
          return (
            <g key={i}>
              <g transform={`translate(${x} ${y + dy}) rotate(${rot}) scale(${s})`}>
                <Alive x={0} y={0} hit={sink ? frameOf(m, sink) : undefined} seed={it.flag}><Mark kind={it.kind} m={m} /></Alive>
                <path d="M-270,60 Q-240,-22 -130,-14 L150,-14 Q240,-20 270,60 L200,220 L-200,220 Z" fill={LANDS[it.kind] ?? "#f0d59a"} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
                <path d="M-230,14 Q-120,-14 0,-8 T226,12" fill="none" stroke="#7fb35a" strokeWidth={16} strokeLinecap="round" />
                <FlagPole x={-206} y={10} h={240} w={132} name={it.flag} k={1} />
              </g>
              
              {u > 0.3 ? <Bubbles x={x} y={900} t={m.t} from={frameOf(m, sink!) + 8} top={y - 20} n={11} /> : null}
              {u > 0.35 ? <ellipse cx={x} cy={y + 8} rx={150 + 160 * ((u - 0.35) / 0.65)} ry={26 + 22 * u} fill="none" stroke="#f4fbfb" strokeWidth={8} opacity={1 - u * 0.75} /> : null}
            </g>
          );
        })}
        <Water y={y + 22} t={m.t} x0={-300} w={2600} amp={9} o={0.8} deep={P.dusk ? "#2f6a90" : "#2f86ad"} />
        {isles.map((it, i) => { const q = actsOf(acts, "sink").find((a) => a.i === i), o = q ? 1 - clamp01((m.t - frameOf(m, q) - 8) / 10) : 1; return o > 0 ? <g key={`n${i}`} opacity={o}><Txt x={(1920 / n) * (i + 0.5)} y={y + 108} size={48} fill="#ffffff" stroke={INK}>{it.name}</Txt></g> : null; })}
        {[0, 1, 2].map((i) => <Seabird key={i} x={((m.t * 3 + i * 700) % 2300) - 180} y={250 + i * 70 + m.wave(60, 14, i)} s={54} t={m.t} phase={i * 2} />)}
      </View>
    </Stage>
  );
};
export default Islets;
