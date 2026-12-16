// "The Maldives? Its islands are so small that a few runways make it balloon. One island is almost all runway." A
// turquoise sea with a ring of tiny islands. Palm trees pop up and sway on a sandbar island ("palms"), a seaplane skims
// down beside it ("seaplane"); the camera slides right to a long thin island that is nearly all runway ("pan"), a jet
// comes in ("approach"), lands ("land") and brakes to a stop just short of the water, spray flying ("stop").
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, Stage, View, motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { Jet, Plane, Palm, Cloud, acts } from "./props";

const Island: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const when = acts(p, m.at);
  const pa = when("palms", 0), sp = when("seaplane", 30), pn = when("pan", 100000), ap = when("approach", pn + 10), ld = when("land", ap + 40), st = when("stop", ld + 40);
  const pan = m.lerp([pn, pn + 34], [0, 1]);
  // the seaplane skimming down to the lagoon
  const sk = m.lerp([sp, sp + 50], [0, 1]);
  const sx = -200 + 900 * sk, sy = 420 + 330 * Math.min(1, sk * 1.2);
  // the jet: in from the left high, down onto the runway island, braking to its far end
  const k1 = m.lerp([ap, ld], [0, 1]);
  const k2 = m.lerp([ld, st], [0, 1], (x) => 1 - (1 - x) * (1 - x));
  const jx = m.t < ld ? 1700 + 700 * k1 : 2400 + 900 * k2, jy = m.t < ld ? 300 + 420 * k1 : 720;
  const spray = m.t > st - 6 ? Math.max(0, 1 - (m.t - st + 6) / 40) : 0;
  const zoom = 1.0 + m.lerp([pn, pn + 34], [0, 0.08]) + m.lerp([st, st + 16], [0, 0.14]);
  return (
    <Stage p={p} bg="#8fdcef">
      <View zoom={zoom + m.wave(120, 0.008)} cx={900 + 1700 * pan + m.lerp([st, st + 16], [0, 240]) + m.wave(90, 10)} cy={580}>
        <rect x={-500} y={-300} width={4500} height={900} fill="#bdeefb" />
        {[0, 1, 2, 3, 4].map((i) => <Cloud key={i} x={-300 + i * 900} y={200 + (i % 2) * 50} s={1.0} t={m.t} speed={0.3} />)}
        <rect x={-500} y={560} width={4500} height={700} fill="#3fc6d8" />
        <rect x={-500} y={560} width={4500} height={60} fill="#7fe0ea" />
        {Array.from({ length: 22 }, (_, i) => <path key={i} d={`M ${((i * 230 + m.t * 1.5) % 4500) - 500} ${640 + (i % 5) * 70} q 24 -10 48 0`} stroke="#bff3f8" strokeWidth={4} fill="none" />)}
        {/* the sandbar islands with palms */}
        {[[300, 700, 260], [900, 650, 180], [1400, 690, 150]].map(([x, y, w], i) => (
          <g key={i}>
            <ellipse cx={x} cy={y} rx={w! + 30} ry={34} fill="#7fe0ea" />
            <ellipse cx={x} cy={y} rx={w} ry={24} fill="#f6e6b8" stroke={INK} strokeWidth={4} />
            {[-1, 0, 1].map((j) => <Palm key={j} x={x! + j * w! * 0.45} y={y! - 10} h={150 + j * 20} t={m.t} k={m.lerp([pa + i * 4 + j * 2, pa + i * 4 + j * 2 + 14], [0, 1])} seed={i * 3 + j} />)}
          </g>
        ))}
        {/* the seaplane */}
        <Alive x={sx} y={sy} hit={sp + 50}><Plane x={sx} y={sy} s={0.9} pitch={-6 + 8 * sk} prop={m.t * 1.3} body="#f4f1ea" stripe="#f2702c" /></Alive>
        {sk >= 1 ? <ellipse cx={sx} cy={sy + 56} rx={120} ry={10} fill="#ffffff" opacity={0.7} /> : null}
        {/* the runway island */}
        <path d="M 2200 700 L 3400 700 Q 3440 730 3400 760 L 2200 760 Q 2160 730 2200 700 Z" fill="#f6e6b8" stroke={INK} strokeWidth={5} />
        <rect x={2240} y={712} width={1120} height={36} fill="#5d6168" stroke={INK} strokeWidth={4} />
        {Array.from({ length: 9 }, (_, i) => <rect key={i} x={2280 + i * 120} y={727} width={60} height={6} fill="#f4f1ea" />)}
        <Jet x={jx} y={jy - 70} s={0.5} pitch={m.t < ld ? -6 : 0} tail="#2f9a48" />
        {spray > 0 ? Array.from({ length: 8 }, (_, i) => <circle key={i} cx={3400 + i * 14} cy={720 - spray * (30 + i * 12)} r={10 + i * 2} fill="#ffffff" opacity={spray} />) : null}
      </View>
    </Stage>
  );
};
export default Island;
