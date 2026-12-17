// Law: "अब संसद ने बिल पास किया: हर स्टेट को {fact9} ज़्यादा सीटें।" Wide on India; on "अब" a calendar leaf flips, the
// camera closes on Parliament's round building over Delhi on "संसद", a bill slides out and a "पास" stamp slams on
// "बिल", every state lights at once on "हर" as the camera pulls back, and the share badge drops on "सीटें".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, Stage, Txt, View, motion } from "../../flat/kit";
import { Alive, Stamp } from "../../flat/life";
import { INDIA_STATES } from "../../flat/india";
import { Board, DELHI, F, MapView, OnMap, SAND, TEAL, lerpFrame, type Frame } from "./props";

type Params = { fig?: { pct?: string } };

const Parliament: React.FC<{ x: number; y: number; s: number; k: number }> = ({ x, y, s, k }) => {
  if (k <= 0) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${s * (0.6 + 0.4 * Math.min(1, k))})`} opacity={Math.min(1, k * 2)} data-probe="skip">
      <ellipse cx={0} cy={60} rx={190} ry={30} fill={INK} opacity={0.3} />
      <path d="M -180 50 L -180 -10 Q 0 -60 180 -10 L 180 50 Z" fill="#e8d3a8" stroke={INK} strokeWidth={6} />
      {Array.from({ length: 13 }, (_, i) => <line key={i} x1={-160 + i * 26.6} x2={-160 + i * 26.6} y1={-20 + Math.abs(i - 6) * 2} y2={46} stroke="#b08f5a" strokeWidth={7} />)}
      <path d="M -120 -30 Q 0 -90 120 -30" fill="#f1e2bf" stroke={INK} strokeWidth={6} />
      <line x1={0} y1={-72} x2={0} y2={-130} stroke={INK} strokeWidth={5} />
      <path d="M 0 -130 L 50 -118 L 0 -106 Z" fill="#ff9933" stroke={INK} strokeWidth={3} />
    </g>
  );
};

const Law: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const pct = (p.beat.params as Params).fig?.pct ?? "";
  const ab = m.at("law0", 0), sa = m.at("law1", 8), bi = m.at("law2", 20), ha = m.at("law3", 34), se = m.at("law4", 46), ps = m.at("law5", 26), st = m.at("law6", 38);
  // a calm push to Parliament and a calm pull back (each over most of a second, eased), never a jump
  const near: Frame = lerpFrame(F.india, F.delhi, 0.42);
  const frame = lerpFrame(lerpFrame(F.india, near, m.lerp([0, sa + 34], [0, 1])), F.india, m.lerp([ps + 2, ha + 30], [0, 1]));
  const lit = m.lerp([ha, ha + 18], [0, 1]);
  // every state lights in ONE neutral tone (the bill is the same for all); UP and Keralam keep their own two colours
  const all = Object.fromEntries(INDIA_STATES.map((n, i) => [n, {
    fill: n === "Uttar Pradesh" ? TEAL : n === "Kerala" ? SAND : "#a99ad6", k: lit * 0.85, paint: lit, from: DELHI,
    lift: 0.35 * m.pulse(st + 6 + (i % 7) * 2, 8), trace: m.lerp([st + (i % 7) * 2, st + 14 + (i % 7) * 2], [0, 1]),
  }]));
  const stamp = m.pop(ps, 6);
  return (
    <Stage p={p} bg="#0f2235" vignette={0.35}>
      <View zoom={1.03 + m.wave(70, 0.01) + 0.04 * m.pulse(bi + 6, 8) + 0.05 * m.lerp([96, 110], [0, 1])}>
        <MapView frame={frame} states={all}>
          <OnMap at={DELHI}>{(x, y) => <Alive x={x} y={y + 20} hit={ps + 2}><Parliament x={x} y={y - 40} s={1.1} k={m.pop(sa - 2, 10)} /></Alive>}</OnMap>
        </MapView>
        <g transform={`translate(${170 + 200 * (1 - m.lerp([ab, ab + 8], [0, 1]))} 330)`} opacity={m.lerp([ab, ab + 6], [0, 1])}>
          <rect x={-110} y={-100} width={220} height={200} rx={18} fill="#ffffff" stroke={INK} strokeWidth={6} />
          <rect x={-110} y={-100} width={220} height={60} rx={18} fill="#d8323c" stroke={INK} strokeWidth={6} />
          <Txt x={0} y={30} size={54} fill={INK} weight={900}>दिसंबर</Txt>
        </g>
        <g transform={`translate(560 ${1500 - 620 * m.lerp([bi - 4, bi + 10], [0, 1]) + 12 * m.pulse(ps + 3, 4)}) scale(${1 - 0.25 * m.lerp([ha, ha + 12], [0, 1])}) rotate(${-3 + 3 * m.lerp([bi, bi + 12], [0, 1])})`} opacity={m.lerp([bi - 4, bi + 2], [0, 1]) * (1 - m.lerp([ha + 4, ha + 14], [0, 1]))}>
          <rect x={-200} y={-150} width={400} height={300} rx={12} fill="#f7f1e2" stroke={INK} strokeWidth={6} />
          <rect x={-200} y={-150} width={400} height={70} rx={12} fill="#e9dcbc" stroke={INK} strokeWidth={6} />
          <Txt x={0} y={-112} size={50} fill={INK} weight={900}>बिल</Txt>
          {Array.from({ length: 5 }, (_, i) => <line key={i} x1={-160} x2={i === 4 ? 40 : 160} y1={-40 + i * 34} y2={-40 + i * 34} stroke="#9a8f78" strokeWidth={6} strokeLinecap="round" />)}
          <Stamp x={60} y={50} text="पास" size={90} k={stamp} hit={ps + 2} color="#1f7a3f" rot={-10} />
        </g>
        <Alive x={700} y={330} hit={se + 6}><Board x={700} y={330} k={m.pop(se - 2, 12)} title="हर स्टेट को" value={`+${pct}`} bg="#7a4fc9" w={500} hit={m.pulse(se + 6, 10)} /></Alive>
      </View>
    </Stage>
  );
};
export default Law;
