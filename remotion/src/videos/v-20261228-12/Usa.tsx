// Usa: "and it's already bigger than the United States, yet the smallest of three new giants." The green block round the
// South Atlantic pulses on "already"; on "bigger" a signboard swings up by the coast and two land bars race up on it, the
// United States' (its flag on top) shooting up first and stopping, the green block's climbing on past it (heights from
// the area table in params.data, summed over the block's members from the lang table); on "United" the camera pushes in on
// the US bar coming up short; on "smallest" a SMALLEST stamp slams on the green bar and the camera pulls wide; on "three"
// the other two giants-to-be appear as faint orange and gold outlines drawing themselves round the Americas, Spain, North
// Africa and Arabia; on "giants" the crown sign's "?" swings. No figure is drawn.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, STROKE, Stage, View, motion } from "../../flat/kit";
import { FlagArt } from "../../flat/flags";
import { MapLabel, type Fill } from "../../flat/map";
import { Stamp } from "../../flat/life";
import { AR, BLOCK_COL, CrownSign, Map, PT, SEA, SP, block, membersOf, mixF, sumOf, type Data, type Frame } from "./props";

const WIDE: Frame = { center: [-25, 12], scale: 330 };

const Usa: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const d = (p.beat.params as { data?: Data }).data;
  const al = m.at("already", 21), bi = m.at("bigger", 31), un = m.at("united", 63), sm = m.at("smallest", 104), th = m.at("three", 125), gi = m.at("giants", 146);
  const pt = membersOf(d, "portuguese", PT), sp = membersOf(d, "spanish", SP), ar = membersOf(d, "arabic", AR);
  const a = sumOf(d?.area, pt), us = sumOf(d?.area, ["United States of America"]);
  const top = Math.max(a, us, 1);
  const board = m.pop(bi - 8, 12, 150);
  const kUs = m.lerp([bi, bi + 16], [0, 1]), kG = m.lerp([bi + 4, un + 8], [0, 1]);
  const ghost = (names: string[], c: string, at: number): Record<string, Fill> => {
    const out: Record<string, Fill> = {};
    names.forEach((n, i) => { const q = m.lerp([at + i * 0.6, at + i * 0.6 + 14], [0, 1]); if (q > 0) out[n] = { fill: c, k: 0.35 * q, draw: q, outline: c }; });
    return out;
  };
  const colors = {
    ...ghost(sp, BLOCK_COL.spanish!, th - 4), ...ghost(ar, BLOCK_COL.arabic!, th + 4),
    ...block(pt, BLOCK_COL.portuguese!, m.t, {}, true, { lift: 0.3 * m.pulse(al + 4, 10) + 0.25 * m.pulse(sm + 4, 10) }),
    "United States of America": { fill: "#9aa6c4", k: m.lerp([bi, bi + 10], [0, 1]), lift: 0.3 * m.pulse(bi + 6, 10) },
  };
  const f = mixF({ center: [-14, -6], scale: 430 }, WIDE, m.lerp([sm, th + 10], [0, 1]));
  const push = m.lerp([un - 4, un + 12], [0, 1]) * (1 - m.lerp([sm - 2, sm + 12], [0, 1]));
  const boardOut = m.lerp([sm + 8, th + 4], [0, 1]);
  const H = 400;
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <View zoom={1.03 + 0.22 * push + m.wave(80, 0.01)} cx={540} cy={800}>
        <Map f={f} colors={colors}>
          <MapLabel at={[-20, -2]} text="ONE COUNTRY" size={56} hit={al} k={1 - boardOut} />
        </Map>
        {board > 0 && boardOut < 1 ? (
          <g transform={`translate(540 1130) rotate(${(1 - Math.min(1, board)) * -30}) scale(${Math.min(1.05, board)}) translate(-540 -1130) translate(${boardOut * 1100} 0)`}>
            <rect x={200} y={430} width={680} height={700} rx={22} fill="#f4ead0" stroke={INK} strokeWidth={STROKE} />
            <text x={540} y={510} fontFamily="Poppins" fontWeight={900} fontSize={58} textAnchor="middle" fill={INK}>LAND</text>
            <line x1={240} y1={1020} x2={840} y2={1020} stroke={INK} strokeWidth={5} />
            {[{ v: us, k: kUs, c: "#9aa6c4", x: 690, l: "USA", flag: "United States of America" }, { v: a, k: kG, c: BLOCK_COL.portuguese!, x: 390, l: "GREEN", flag: "Brazil" }].map((b) => {
              const h = H * (b.v / top) * b.k;
              return (
                <g key={b.l}>
                  <rect x={b.x - 90} y={1020 - h} width={180} height={h} rx={10} fill={b.c} stroke={INK} strokeWidth={5} />
                  {h > 60 ? <FlagArt name={b.flag} x={b.x - 45} y={1020 - h + 14} w={90} h={60} /> : null}
                  <text x={b.x} y={1088} fontFamily="Poppins" fontWeight={900} fontSize={54} textAnchor="middle" fill={INK}>{b.l}</text>
                </g>
              );
            })}
            {/* the US bar's top, marked where it stopped, so the green one is seen passing it */}
            {kUs >= 1 ? <line x1={300} x2={790} y1={1020 - H * (us / top)} y2={1020 - H * (us / top)} stroke={INK} strokeWidth={4} strokeDasharray="14 12" opacity={0.6} /> : null}
            <Stamp x={390} y={700} text="SMALLEST" size={56} rot={-10} k={m.lerp([sm - 2, sm + 4], [0, 1])} hit={sm} color={INK} />
          </g>
        ) : null}
      </View>
      <CrownSign t={m.t} hit={gi} />
    </Stage>
  );
};
export default Usa;
