// Promise: "ठाणे की खाड़ी के नीचे करीब {fact5} किलोमीटर, भारत की पहली समुंदर के नीचे रेल सुरंग।" Thane Creek cut away: the
// sea on top with a 'ठाणे खाड़ी' label, the seabed below; on "खाड़ी" the water lifts to show the round tunnel through the
// rock; on "किलोमीटर" a measuring bar stretches along it with its length tag; on "पहली" the train races through; on
// "सुरंग" a gold star stamps on.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, STROKE, SourceLine, Stage, Txt, View, countText, motion } from "../../flat/kit";
import { BulletTrain, Star, Tag } from "./props";

const Tunnel: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const km = (p.beat.params as { fig?: { undersea?: string } }).fig?.undersea ?? "";
  const th = m.at("thane", 2), kh = m.at("khadi", 14), ki = m.at("kilometre", 40), pe = m.at("pehli", 60), su = m.at("surang", 80);
  const open = m.lerp([kh, kh + 18], [0, 1]);
  const bar = m.lerp([ki, ki + 20], [0, 1]);
  const tx = m.lerp([pe - 10, m.end], [-150, 1250]);
  const zoom = m.lerp([0, ki], [1.12, 1.0]) + 0.08 * m.lerp([su, m.end], [0, 1]);
  return (
    <Stage p={p} bg="#8fd3ff" vignette={0.25}>
      <View zoom={zoom + m.wave(80, 0.01)} cy={980}>
        {/* sky and far shore with Mumbai's towers */}
        <rect x={-300} y={-200} width={1680} height={720} fill="#9fdcff" />
        {[0, 1, 2, 3, 4, 5, 6].map((i) => <rect key={i} x={40 + i * 70} y={360 - (i % 3) * 60 - 60} width={50} height={160 + (i % 3) * 60} fill="#6f87a8" stroke={INK} strokeWidth={4} />)}
        <rect x={-300} y={500} width={1680} height={30} fill="#c9b27c" />
        {/* sea */}
        <rect x={-300} y={520 - 200 * open} width={1680} height={360} fill="#2f7fb8" opacity={1 - 0.35 * open} />
        {[0, 1, 2].map((i) => <path key={i} d={`M -300 ${540 + i * 70 - 200 * open} q 60 ${-16 + Math.sin(m.t / 7 + i) * 6} 120 0 t 120 0 t 120 0 t 120 0 t 120 0 t 120 0 t 120 0 t 120 0 t 120 0 t 120 0 t 120 0 t 120 0 t 120 0 t 120 0`} fill="none" stroke="#cfeeff" strokeWidth={6} opacity={0.7} />)}
        {/* seabed and rock */}
        <path d={`M -300 ${880} Q 540 ${840} 1380 ${880} L 1380 2300 L -300 2300 Z`} fill="#7a5a3a" stroke={INK} strokeWidth={STROKE} />
        {[...Array(14)].map((_, i) => <circle key={i} cx={-200 + i * 110} cy={960 + (i % 3) * 220} r={10 + (i % 4) * 4} fill="#5e4329" />)}
        {/* the tunnel tube */}
        <g opacity={Math.max(0.15, open)}>
          <rect x={-300} y={1040} width={1680} height={150} rx={75} fill="#2a2f3a" stroke={INK} strokeWidth={STROKE} />
          {[...Array(16)].map((_, i) => <line key={i} x1={-260 + i * 110} y1={1046} x2={-260 + i * 110} y2={1184} stroke="#4a5262" strokeWidth={6} />)}
          <rect x={-300} y={1160} width={1680} height={12} fill="#8c96a8" />
          <g transform={`translate(${tx} 1150)`}><BulletTrain s={0.9} lights={1} t={m.t} /></g>
        </g>
        {/* measuring bar */}
        {bar > 0 ? (
          <g>
            <line x1={120} y1={1250} x2={120 + 760 * bar} y2={1250} stroke="#ffd84a" strokeWidth={10} strokeLinecap="round" />
            <line x1={120} y1={1225} x2={120} y2={1275} stroke="#ffd84a" strokeWidth={8} />
            {bar > 0.98 ? <line x1={880} y1={1225} x2={880} y2={1275} stroke="#ffd84a" strokeWidth={8} /> : null}
          </g>
        ) : null}
        {/* label on the water */}
        <g transform={`translate(700 ${600 - 200 * open - (1 - Math.min(1, m.pop(th, 12))) * 120})`} opacity={Math.min(1, m.pop(th, 12) * 2)}>
          <rect x={-170 + 6} y={-46 + 8} width={340} height={92} rx={16} fill={INK} opacity={0.35} />
          <rect x={-170} y={-46} width={340} height={92} rx={16} fill="#fff4dc" stroke={INK} strokeWidth={STROKE} />
          <Txt x={0} y={2} size={54} fill={INK} weight={800}>ठाणे खाड़ी</Txt>
        </g>
        <Star x={820} y={960} r={60 * Math.min(1, m.pop(su, 10))} />
        {m.t > su ? <Txt x={820} y={1050 - 0} size={50} fill="#ffd84a" weight={900} stroke={INK}>पहली</Txt> : null}
      </View>
      <Tag x={500} y={420} k={m.pop(ki, 12)} value={countText(km, bar)} unit="किमी" />
      <SourceLine p={p} />
    </Stage>
  );
};
export default Tunnel;
