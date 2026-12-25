// Australia's border, seen from the sand: a customs officer with a booth and a boom gate on an empty beach, and nothing
// but sea on the other side. Nobody ever comes over by land. On the acts' words he scans the horizon, the boom goes up,
// a wave breaks through the gate, a crab walks past the barrier, and the beach goes under with the flag.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive } from "../../flat/life";
import { INK, Limb, Stage, Txt, View, motion } from "../../flat/kit";
import { Char } from "../../flat/cast";
import { Breaker, Seabird } from "../../flat/nature";
import { Bubbles, FlagPole, RED, Sky, Water, clamp01, ease, fOf, kAct, level, on, zoomOf, type Any } from "./props";

const SAND = 760;
const Shore: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const P = p.beat.params as Any, acts: Any[] = P.acts ?? [];
  const sink = level(m, acts, 0, "sink", 34), boom = ease(kAct(m, acts, "boom", 16)) - ease(kAct(m, acts, "boomdown", 10));
  const look = kAct(m, acts, "look", 12), crab = m.t - fOf(m, acts, "crab"), wave = m.t - fOf(m, acts, "wave");
  const sea = 700 - 330 * sink, shrug = on(m, acts, "shrug");
  const shipK = clamp01((m.t - fOf(m, acts, "ship")) / 90);
  return (
    <Stage p={p} bg="#8fd0ec" vignette={0.24}>
      <View zoom={zoomOf(m, P.camera)} cx={960 + m.lerp([0, m.end], [-36, 36])} cy={540 + 20 * sink}>
        <Sky t={m.t} sun={0.6} />
        {/* the empty sea to the horizon, a ship passing far out */}
        <rect x={-300} y={520} width={2600} height={620} fill="#3f9cc0" />
        {Array.from({ length: 26 }, (_, i) => { const x = ((i * 263 + m.t * (0.6 + (i % 4) * 0.3)) % 2300) - 200, y = 545 + (i % 9) * 22; return <path key={i} d={`M${x - 34},${y} q34,-12 68,0`} fill="none" stroke="#dff3f7" strokeWidth={5} opacity={0.6} strokeLinecap="round" />; })}
        {shipK > 0 ? <g transform={`translate(${1900 - shipK * 900} 520)`}><path d="M-80,0 h160 l-20,30 h-124 Z" fill="#c8553d" stroke={INK} strokeWidth={5} /><rect x={-60} y={-34} width={96} height={34} fill="#fbf4e2" stroke={INK} strokeWidth={5} /></g> : null}
        {/* the beach: a red-earth headland, dunes, a gum tree */}
        <g transform={`translate(0 ${sink * 240})`}>
          <path d={`M-300,1200 L-300,560 Q-60,520 120,590 Q360,650 620,${SAND - 30} Q980,${SAND + 20} 1260,${SAND + 70} L1400,1200 Z`} fill="#f0cf8c" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
          <path d={`M-300,640 Q-40,560 150,640 Q300,700 420,740 L-300,900 Z`} fill="#d07a4c" stroke={INK} strokeWidth={5} />
          <g transform={`rotate(${m.wave(90, 1.4)} 120 640)`}><Limb a={[110, 660]} b={[140, 400]} w={26} color="#e7dcc8" /><Limb a={[132, 500]} b={[230, 390]} w={14} color="#e7dcc8" />{[[60, 360, 92], [170, 320, 104], [262, 372, 76]].map(([x, y, r]) => <ellipse key={x} cx={x} cy={y} rx={r} ry={r! * 0.6} fill="#6f9a5b" stroke={INK} strokeWidth={6} />)}</g>
          {/* the customs booth */}
          <Alive x={535} y={SAND - 20} hit={fOf(m, acts, "boom")} seed="booth"><rect x={420} y={SAND - 270} width={230} height={250} rx={8} fill="#fbf4e2" stroke={INK} strokeWidth={7} /><path d={`M396,${SAND - 270} h278 l-26,-54 h-226 Z`} fill="#2f6fae" stroke={INK} strokeWidth={7} strokeLinejoin="round" /><rect x={452} y={SAND - 226} width={166} height={92} fill="#8fd0ec" stroke={INK} strokeWidth={6} />
            <rect x={424} y={SAND - 118} width={222} height={56} fill="#2f6fae" /><Txt x={535} y={SAND - 78} size={36} fill="#ffffff">PASSPORTS</Txt></Alive>
          <FlagPole x={380} y={SAND - 40} h={400} w={170} name="Australia" k={kAct(m, acts, "flag", 16)} down={kAct(m, acts, "flagdown", 22)} />
          {/* the officer scanning an empty sea */}
          <Char x={800} y={SAND + 60 + m.wave(60, 3)} s={118} outfit="shirt" top="#2f6fae" pants="#33405e" hair="cap" hairColor="#24344f" skin="#e0a878" face={sink > 0.2 ? "shock" : shrug ? "worried" : "neutral"} look={[look > 0 ? 1 : 0, 0]}
            armR={shrug ? [70, 140] : [20 + 120 * look, 20 + 190 * look]} armL={shrug ? [70, 140] : [12, 16]} />
          {/* the boom gate: a post, and an arm that goes up for nobody */}
          <rect x={968} y={SAND - 90} width={52} height={170} rx={8} fill="#fbf4e2" stroke={INK} strokeWidth={7} />
          <g transform={`rotate(${-68 * Math.max(0, boom) + m.wave(40, 0.8)} 994 ${SAND - 60})`}>{Array.from({ length: 8 }, (_, i) => <rect key={i} x={994 + i * 56} y={SAND - 76} width={56} height={32} fill={i % 2 ? "#fbf4e2" : RED} />)}<rect x={994} y={SAND - 76} width={448} height={32} fill="none" stroke={INK} strokeWidth={6} /></g>
          {crab > 0 ? <g transform={`translate(${1290 - crab * 3.4} ${SAND + 62 + Math.sin(crab / 2) * 4})`}><ellipse cx={0} cy={0} rx={40} ry={26} fill={RED} stroke={INK} strokeWidth={6} />{[-1, 1].map((s) => <g key={s}><circle cx={s * 14} cy={-32} r={8} fill="#fff" stroke={INK} strokeWidth={4} /><path d={`M${s * 36},-8 q${s * 26},-22 ${s * 14},-44`} fill="none" stroke={INK} strokeWidth={9} strokeLinecap="round" />{[0, 1, 2].map((j) => <line key={j} x1={s * 26} y1={12} x2={s * (46 + j * 8)} y2={30 + Math.sin(crab / 2 + j) * 5} stroke={INK} strokeWidth={6} strokeLinecap="round" />)}</g>)}</g> : null}
        </g>
        {wave > 0 && wave < 46 ? <Breaker x={1360 - wave * 5} y={SAND + 60} s={210} t={m.t} crash={wave / 46} dir={-1} color="#2f7fa8" /> : null}
        <Water y={sea + 110} t={m.t} x0={sink > 0.05 ? -300 : 1190} w={sink > 0.05 ? 2600 : 1200} amp={9} o={0.86} />
        {sink > 0.4 ? <Bubbles x={700} y={840} t={m.t} from={fOf(m, acts, "sink") + 10} top={sea + 110} n={12} /> : null}
        {[0, 1].map((i) => <Seabird key={i} x={1300 + i * 260 + m.wave(200, 70, i)} y={260 + i * 90 - kAct(m, acts, "gull", 40) * 160} s={62} t={m.t} phase={i * 3} dir={-1} />)}
      </View>
    </Stage>
  );
};
export default Shore;
