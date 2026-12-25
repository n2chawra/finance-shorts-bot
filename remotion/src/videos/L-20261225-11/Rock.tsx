// Hans Island: a bare rock in an icy strait between Greenland and Canada. Two flags, one line. The rope drops across
// the middle of the rock on its word, a Dane and a Canadian shake hands over it, icebergs drift by and a seal looks on.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive } from "../../flat/life";
import { INK, Stage, View, motion } from "../../flat/kit";
import { Char } from "../../flat/cast";
import { Seabird } from "../../flat/nature";
import { FlagPole, Rope, Water, clamp01, ease, fOf, kAct, zoomOf, type Any } from "./props";

const Berg: React.FC<{ x: number; y: number; s: number; t: number }> = ({ x, y, s, t }) => (
  <g transform={`translate(${x} ${y + Math.sin(t / 20 + x) * 5}) scale(${s}) rotate(${Math.sin(t / 34 + x) * 2})`}><path d="M-120,30 L-90,-60 L-40,-130 L10,-80 L50,-110 L120,30 Z" fill="#f4fbfb" stroke={INK} strokeWidth={6} strokeLinejoin="round" /><path d="M-40,-130 L-20,-40 L10,-80 M50,-110 L64,-20" fill="none" stroke="#a9d3e2" strokeWidth={8} strokeLinecap="round" /></g>
);
const Rock: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const P = p.beat.params as Any, acts: Any[] = P.acts ?? [];
  const rise = ease(clamp01(0.55 + m.t / 40)), dane = kAct(m, acts, "dane", 20), can = kAct(m, acts, "canadian", 20), shake = kAct(m, acts, "shake", 12);
  const calve = m.t - fOf(m, acts, "calve"), seal = ease(kAct(m, acts, "seal", 16)), hand = shake > 0 ? Math.sin(m.t / 3) * 10 : 0;
  const xd = 520 + 320 * ease(dane), xc = 1400 - 320 * ease(can);
  return (
    <Stage p={p} bg="#bfe0ea" vignette={0.26}>
      <View zoom={zoomOf(m, P.camera)} cx={960 + m.lerp([0, m.end], [-40, 40])}>
        <defs><linearGradient id="arc25" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8fc3dc" /><stop offset="1" stopColor="#f6e3d3" /></linearGradient></defs>
        <rect x={-300} y={-200} width={2600} height={900} fill="url(#arc25)" />
        <path d="M-300,560 L-120,400 L60,470 L240,330 L420,470 L560,560 Z" fill="#dbe9ee" stroke={INK} strokeWidth={6} strokeLinejoin="round" /><path d="M1380,560 L1560,410 L1680,460 L1860,320 L2060,450 L2300,560 Z" fill="#cfe0e8" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <rect x={-300} y={556} width={2600} height={640} fill="#4a8fb0" />
        <Berg x={250 + m.t * 0.5} y={600} s={0.9} t={m.t} /><Berg x={1660 - m.t * 0.4} y={620} s={1.1} t={m.t} />
        {calve > 0 ? <g transform={`translate(${1700 - m.t * 0.4} ${560 + Math.min(110, calve * calve * 0.12)}) rotate(${calve * 1.6})`} opacity={clamp01(1.5 - calve / 22)}><path d="M-40,20 L-10,-60 L44,14 Z" fill="#ffffff" stroke={INK} strokeWidth={6} strokeLinejoin="round" /></g> : null}
        <g transform={`translate(0 ${(1 - rise) * 420})`}>
          <path d="M380,900 L450,760 L560,690 L700,650 L860,664 L960,640 L1100,660 L1260,648 L1400,704 L1500,780 L1560,900 Z" fill="#a08d7c" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
          <path d="M450,760 L620,744 L700,650 M860,664 L820,800 L900,880 M1260,648 L1210,770 L1290,860 M1400,704 L1370,800" fill="none" stroke="#6f6055" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
          <Alive x={640} y={674} hit={fOf(m, acts, "shake")} seed="dk"><FlagPole x={640} y={674} h={350} w={190} name="Denmark" k={kAct(m, acts, "flagdk", 16)} /></Alive>
          <FlagPole x={1250} y={660} h={350} w={190} name="Canada" k={kAct(m, acts, "flagca", 16)} />
          {dane > 0 ? <Char x={xd} y={720 + (dane < 1 ? Math.abs(Math.sin(m.t / 4)) * -9 : 0)} s={100} outfit="shirt" top="#c8322b" pants="#3b3f52" hair="beanie" hairColor="#fbf4e2" skin="#f0c39c" face={shake > 0 ? "grin" : "happy"} look={[1, 0]} armR={shake > 0 ? [66 + hand, 92 + hand] : [10, 20]} armL={[12, 16]} /> : null}
          {can > 0 ? <Char x={xc} y={720 + (can < 1 ? Math.abs(Math.sin(m.t / 4 + 1)) * -9 : 0)} s={100} outfit="shirt" top="#f2b544" pants="#4a3a30" hair="beanie" hairColor="#e8453c" skin="#d9a37a" face={shake > 0 ? "grin" : "happy"} look={[-1, 0]} armL={shake > 0 ? [66 - hand, 92 - hand] : [10, 20]} armR={[12, 16]} /> : null}
          <Rope a={[966, 520 + 120 * clamp01(kAct(m, acts, "rope", 8))]} b={[930, 900]} k={kAct(m, acts, "rope", 18)} t={m.t} sag={14} w={17} />
        </g>
        <Water y={830} t={m.t} x0={-300} w={2600} amp={9} o={0.88} deep="#2f6f94" />
        {seal > 0 ? <g transform={`translate(1680 ${930 - 120 * seal + m.wave(40, 5)})`}><path d="M-52,90 Q-60,-50 0,-60 Q60,-50 52,90 Z" fill="#8d97a6" stroke={INK} strokeWidth={6} /><circle cx={-18} cy={-14} r={8} fill={INK} /><circle cx={18} cy={-14} r={8} fill={INK} /><ellipse cx={0} cy={8} rx={14} ry={9} fill={INK} />{[-1, 1].map((s) => <path key={s} d={`M${s * 14},14 l${s * 40},-6 M${s * 14},20 l${s * 38},6`} stroke={INK} strokeWidth={3} />)}</g> : null}
        {[0, 1, 2].map((i) => <Seabird key={i} x={((m.t * 2.6 + i * 520) % 2300) - 180} y={200 + i * 60} s={52} t={m.t} phase={i} />)}
      </View>
    </Stage>
  );
};
export default Rock;
