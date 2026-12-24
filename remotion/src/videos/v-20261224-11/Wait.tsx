// More than a century with no Poland on the map; a clock spins over the three empires' colours.
// Marie Curie (her public-domain photo head, Henri Manuel c1920) appears at Warsaw on "Curie", holding up her flask.
// on "polonium" the element's tile, Po, swings down over Warsaw and glows: the name Poland kept while the map had none.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Glow, INK, motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { Char } from "../../flat/cast";
import { EraScene, On } from "./Atlas";
import { LOOKS } from "./props";

const Wait: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const w = m.at("curie", 20);
  const po = m.at("polonium", 60);
  const raise = m.lerp([w + 4, w + 16], [0, 1]);
  const tk = m.pop(po, 9, 150);
  const swing = (1 - m.lerp([po, po + 22], [0, 1])) * -14 + m.wave(90, 1.5);
  const flask = (h: [number, number]) => (
    <g transform={`translate(${h[0]} ${h[1]}) rotate(${m.wave(40, 4)})`}>
      <Glow x={0} y={-30} r={70} color="#7dff9a" o={0.35 + 0.25 * m.lerp([po, po + 10], [0, 1]) + 0.08 * m.wave(18, 1)} />
      <path d="M-9,-62 L9,-62 L9,-40 L28,-6 Q32,4 22,6 L-22,6 Q-32,4 -28,-6 L-9,-40 Z" fill="#dff7ff" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <path d="M-24,-8 L24,-8 L22,4 L-22,4 Z" fill="#5cff8a" />
    </g>
  );
  const who = (
    <>
      <On ll={[19.7, 51.0]} draw={(x, y) => (
        <Alive x={x} y={y} k={m.pop(w - 4, 10)} hit={po} seed="wait" shadow={70}>
          <Char x={x} y={y + m.wave(64, 2)} s={150} outfit="dress" top="#2d3a5c" photo="curie" face={m.t >= po ? "happy" : "neutral"}
            armR={[60 + 100 * raise, 40 + 90 * raise]} look={[0.6, -0.4]} holdR={flask} />
        </Alive>
      )} />
      <On ll={[22.9, 51.5]} draw={(x, y) => tk > 0 ? (
        <g transform={`translate(${x} ${y - 140 * (1 - tk)}) rotate(${swing}) scale(${0.6 + 0.4 * tk})`} opacity={Math.min(1, tk * 2)}>
          <Glow x={0} y={0} r={190} color="#ffd84a" o={0.45 * tk + 0.1 * m.wave(20, 1)} />
          <rect x={-115} y={-125} width={230} height={250} rx={18} fill={INK} opacity={0.3} transform="translate(8 10)" />
          <rect x={-115} y={-125} width={230} height={250} rx={18} fill="#fff6d8" stroke={INK} strokeWidth={8} />
          <text x={0} y={18} fontFamily="Poppins" fontWeight={900} fontSize={140} textAnchor="middle" fill="#c8463a" stroke={INK} strokeWidth={4} paintOrder="stroke">Po</text>
          <text x={0} y={92} fontFamily="Poppins" fontWeight={800} fontSize={34} textAnchor="middle" fill={INK}>POLONIUM</text>
        </g>
      ) : null} />
    </>
  );
  return <EraScene p={p} look={LOOKS.west} extra={who} />;
};
export default Wait;
