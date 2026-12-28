// Indonesia at dawn: volcanic islands one behind the other in the haze, ferries packed with people crossing between them;
// on "Gone" the whole chain settles back into the haze and the flag goes with it. The headcount is `params.fig.pop`.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, Stage, Tag, View, motion, shade } from "../../flat/kit";
import { FlagPole, GOLD, Palm, Peep, RED, Sky, Water, clamp01, ease, fOf, kAct, on, zoomOf, type Any } from "./props";

const ISLES: [number, number, number, number][] = [[1560, 560, 0.62, 0], [640, 570, 0.7, 1], [1130, 580, 0.56, 2], [1820, 610, 0.9, 3], [160, 610, 0.86, 4], [900, 625, 0.8, 5]];
const Strait: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const P = p.beat.params as Any, acts: Any[] = P.acts ?? [];
  const flag = kAct(m, acts, "flag", 18), fer = m.t - fOf(m, acts, "ferries"), isl = m.t - fOf(m, acts, "isles"), smoke = m.t - fOf(m, acts, "smoke"), sink = ease(kAct(m, acts, "sink", 30));
  return (
    <Stage p={p} bg="#ffd9b0" vignette={0.26}>
      <View zoom={zoomOf(m, P.camera)} cx={960 + m.wave(240, 16)} cy={552}>
        <Sky t={m.t} top="#7a6fb0" low="#ffcf9a" sun={[1000, 500, 92]} sunC="#fff0b8" clouds={3} />
        <Water y={600} t={m.t} deep="#5f86a8" amp={5} o={1} bottom={1300} />
        {/* island after island comes up out of the haze */}
        {ISLES.map(([x, y, s, i]) => { const k = i < 2 ? 1 : ease(clamp01((isl - (i - 2) * 5) / 16)), dy = (1 - k) * 210 * s + sink * 330 * s; return k <= 0 ? null : <g key={i} transform={`translate(${x} ${y + dy}) scale(${s})`} data-probe="skip"><path d={`M-300,40 Q-210,-20 -150,-60 L-46,-${236 + (i % 3) * 40} Q0,-${262 + (i % 3) * 40} 44,-${236 + (i % 3) * 40} L160,-60 Q230,-14 310,40 Z`} fill={shade("#6f8f78", 0.5 - s * 0.5)} stroke={INK} strokeWidth={8} strokeLinejoin="round" /><path d="M-230,26 Q-120,-34 0,-14 T240,26 Z" fill={shade("#4f9a5c", 0.4 - s * 0.4)} stroke={INK} strokeWidth={6} />{[-170, -90, 70, 150].map((q) => <circle key={q} cx={q} cy={-8} r={30} fill={shade("#3f8a55", 0.4 - s * 0.4)} stroke={INK} strokeWidth={5} />)}</g>; })}
        <Water y={650} t={m.t + 30} deep="#4a7c9c" amp={7} o={0.86} bottom={1300} />
        {/* the nearest island: volcano, stilt houses, palms, the flag */}
        <g transform={`translate(0 ${sink * 520})`}><g data-probe="skip"><path d="M-260,860 Q-60,720 60,640 L250,330 Q300,300 352,332 L520,620 Q640,740 800,860 Z" fill="#4f7f62" stroke={INK} strokeWidth={9} strokeLinejoin="round" /><path d="M250,330 Q300,300 352,332 L400,416 L350,396 L306,446 L262,398 L204,406 Z" fill="#7a6a72" stroke={INK} strokeWidth={6} strokeLinejoin="round" /><path d="M-260,860 Q60,760 330,770 T820,860 Z" fill="#7fc06a" stroke={INK} strokeWidth={8} />
          {smoke > 0 ? Array.from({ length: 8 }, (_, i) => { const u = ((smoke * 1.4 + i * 15) % 120) / 120; return <circle key={i} cx={302 + Math.sin(u * 4 + i) * 40 + u * 130} cy={310 - u * 280} r={20 + 64 * u} fill={i % 2 ? "#a59aa8" : "#c2b9c4"} stroke={INK} strokeWidth={4} opacity={(1 - u) * clamp01(smoke / 10)} />; }) : null}
          {[90, 250, 410].map((x, i) => <g key={x}><path d={`M${x},826 v-50 M${x + 96},826 v-50`} stroke={INK} strokeWidth={9} /><rect x={x - 8} y={704} width={112} height={74} fill="#d9a35c" stroke={INK} strokeWidth={6} /><path d={`M${x - 30},708 Q${x - 14},640 ${x + 48},660 Q${x + 110},640 ${x + 126},708 Z`} fill={i === 1 ? RED : "#8a4f2c"} stroke={INK} strokeWidth={6} strokeLinejoin="round" /><rect x={x + 32} y={728} width={32} height={50} fill="#5a3a28" stroke={INK} strokeWidth={4} /></g>)}</g>
          <Palm x={-10} y={846} h={260} t={m.t} lean={-36} /><Palm x={590} y={838} h={300} t={m.t} lean={44} /><FlagPole x={690} y={850} h={400} w={250} name="Indonesia" k={flag} />
          {[0, 1, 2, 3].map((i) => <Peep key={i} x={200 + i * 100} y={858} s={122} i={i * 3 + 1} up={0.5 + 0.5 * Math.sin(m.t / 6 + i)} />)}</g>
        <Water y={852} t={m.t} deep="#3a6f92" amp={9} o={0.94} bottom={1300} />
        {fer > 0 ? [0, 1, 2].map((i) => { const d = i % 2 ? -1 : 1, x = (i === 0 ? 760 : i === 1 ? 2060 : 420) + d * ease(fer / 80) * 420 + d * fer * 1.6; return <g key={i} transform={`translate(${x} ${[776, 872, 936][i]! + m.wave(40, 5, i) + sink * 60}) scale(${d * [0.8, 1, 1.16][i]!} ${[0.8, 1, 1.16][i]})`} data-probe="skip">{Array.from({ length: 9 }, (_, j) => <Peep key={j} x={-140 + j * 34} y={-60} s={92} i={i * 11 + j * 3} up={0.3 + 0.3 * Math.sin(m.t / 6 + j)} />)}<path d="M-200,-62 H190 L240,-62 L190,34 H-170 Z" fill="#fffdf6" stroke={INK} strokeWidth={8} strokeLinejoin="round" /><path d="M-192,-34 H222 L212,-12 H-184 Z" fill={[RED, "#3f8fb5", GOLD][i]} />{[-140, -80, -20, 40, 100].map((q) => <circle key={q} cx={q} cy={10} r={12} fill="#3b5a78" stroke={INK} strokeWidth={4} />)}</g>; }) : null}
        {on(m, acts, "ferries") ? <Tag x={900} y={250} w={420} h={112} text={P.fig?.pop ?? ""} size={76} bg="#fffaf0" k={m.pop(fOf(m, acts, "ferries"))} hit={fOf(m, acts, "sink")} /> : null}
        {sink > 0 ? <rect x={-400} y={-400} width={2800} height={1300} fill="#ffe3c4" opacity={0.55 * sink} data-probe="skip" /> : null}
      </View>
    </Stage>
  );
};
export default Strait;
