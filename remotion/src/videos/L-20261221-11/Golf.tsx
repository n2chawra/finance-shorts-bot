// The lowest high point of any country (L-20261221-11: "The Maldives. Its highest point is a tee on a golf course").
// A low coral island in a turquoise lagoon, palms leaning, a golf tee on its highest ground barely above the waves.
// On the words: the camera drops from the sky onto the island ("drop"), a golfer steps up and swings, the ball flies
// off over the sea ("swing"), a sign with the height from params.fig pops up by the tee ("sign"), the tide line laps
// close to the tee ("waves"), and the sea swells all beat.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, SourceLine, Stage, View, motion } from "../../flat/kit";
import { Sign } from "../../flat/life";
import { Char } from "../../flat/cast";
import { Cloud, Palm, Swell, acts, ease, type Any } from "./props";

const SEA = 760;

const Golf: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const P = p.beat.params as Any;
  const fig = P.fig ?? {};
  const when = acts(p, m.at);
  const drop = when("drop", 0), sw = when("swing"), sg = when("sign"), wv = when("waves");
  const d = m.lerp([drop, drop + 36], [0, 1]);
  const swing = m.lerp([sw, sw + 10], [0, 1]);
  const ball = m.lerp([sw + 8, sw + 60], [0, 1]);
  const lap = wv < 100000 ? m.lerp([wv, wv + 30], [0, 1]) : 0;
  return (
    <Stage p={p} bg="#8fd6ee">
      <View zoom={1.35 - 0.3 * ease(d) + m.wave(140, 0.008)} cx={980 + m.wave(170, 12)} cy={520 + 120 * ease(d) + m.wave(120, 6)}>
        <rect x={-600} y={-400} width={3200} height={SEA + 400} fill="#a6e0f4" />
        {[0, 1, 2].map((i) => <Cloud key={i} x={-100 + i * 700} y={160 + (i % 2) * 70} s={1.1} t={m.t} speed={0.35} />)}
        <rect x={-600} y={SEA} width={3200} height={700} fill="#37c0d0" />
        <Swell t={m.t} y0={SEA + 20} y1={1300} n={40} seed="mv" />
        {/* the low island: sand, then grass, barely above the sea */}
        <ellipse cx={980} cy={SEA + 6} rx={760} ry={60} fill="#f2e2b0" stroke={INK} strokeWidth={5} />
        <ellipse cx={980} cy={SEA - 6} rx={600} ry={40} fill="#8fd060" stroke={INK} strokeWidth={4} />
        {/* the tide lapping in */}
        <path d={`M ${220 + 120 * lap} ${SEA + 10} Q ${400 + 120 * lap} ${SEA - 10 + m.wave(20, 6)} ${560 + 100 * lap} ${SEA + 10}`} fill="none" stroke="#ffffff" strokeWidth={8} strokeLinecap="round" opacity={0.9} />
        <path d={`M ${1740 - 120 * lap} ${SEA + 10} Q ${1560 - 120 * lap} ${SEA - 10 + m.wave(22, 6)} ${1400 - 100 * lap} ${SEA + 10}`} fill="none" stroke="#ffffff" strokeWidth={8} strokeLinecap="round" opacity={0.9} />
        {[440, 560, 1460, 1580].map((x, i) => <Palm key={x} x={x} y={SEA - 10} h={200 + (i % 2) * 40} t={m.t} seed={i} />)}
        {/* the tee box and its marker flag */}
        <rect x={880} y={SEA - 34} width={200} height={20} rx={8} fill="#6ed04a" stroke={INK} strokeWidth={4} />
        <line x1={1240} y1={SEA - 20} x2={1240} y2={SEA - 170} stroke={INK} strokeWidth={5} />
        <path d={`M 1242 ${SEA - 170} l ${60 + m.wave(10, 8)} 18 l -60 18 Z`} fill="#d8323c" stroke={INK} strokeWidth={3} />
        <Char x={940} y={SEA - 30} s={90} top="#f2f2f2" pants="#2c3550" hat="#2a6fdb" outfit="tee" face={ball > 0 ? "happy" : "neutral"}
          armL={[sw < 100000 ? 30 + 160 * swing : 30, 40]} armR={[sw < 100000 ? 20 + 160 * swing : 20, 40]} />
        {sw < 100000 && ball > 0 && ball < 1 ? <circle cx={990 + 900 * ball} cy={SEA - 40 - 380 * Math.sin(ball * Math.PI)} r={10} fill="#ffffff" stroke={INK} strokeWidth={3} /> : null}
        {sg < 100000 && fig.h ? <Sign x={700} y={SEA - 150} text={fig.h} h={100} pole={120} k={m.pop(sg)} hit={sg + 8} seed="mvsign" /> : null}
      </View>
      <SourceLine p={p} />
    </Stage>
  );
};
export default Golf;
