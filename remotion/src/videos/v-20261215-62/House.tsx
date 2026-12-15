// House: "ये गाँव के मुखिया का घर है। वो खुद कहते हैं, मैं खाना म्यांमार में खाता हूँ, और सोता भारत में।" Longwa at street
// height: the chief's long thatched house on a green hill with the border painted on the ground through its door. The house
// stands on "मुखिया", the chief steps out onto the line on "खुद", the camera moves to the kitchen fire (Myanmar side) on
// "खाना" and Myanmar's flag waves up on "म्यांमार", then slides across to the bed (India side) on "सोता" and India's flag
// waves up on "भारत". The pot and bed only illustrate the chief's own words; it is not a floor plan.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, STROKE, Stage, Txt, View, motion } from "../../flat/kit";
import { Char } from "../../flat/cast";
import { Alive } from "../../flat/life";
import { FlagArt } from "../../flat/flags";
import { Bed, Pot, paramsOf } from "./props";

const Pole: React.FC<{ x: number; flag: string; name: string; k: number; hit?: number; t: number; left?: boolean }> = ({ x, flag, name, k, hit, left }) => {
  const fx = left ? x - 194 : x + 4, up = Math.min(1, Math.max(0, k));
  if (k <= 0) return null;   // the pole shoots up with its flag (QA: no bare poles)
  const top = 1190 - 630 * up;
  return (
    <g>
      <line x1={x} y1={1190} x2={x} y2={top} stroke={INK} strokeWidth={14} strokeLinecap="round" />
      <line x1={x} y1={1190} x2={x} y2={top} stroke="#c9c9c9" strokeWidth={7} strokeLinecap="round" />
      <circle cx={x} cy={top - 4} r={12} fill="#e8c34a" stroke={INK} strokeWidth={4} />
      {k > 0 ? (
        <Alive x={fx + 95} y={630} k={k} hit={hit} idle={0.6}>
          <g transform={`translate(${fx} ${570 + (1 - up) * 420})`}>
            <FlagArt name={flag} x={0} y={0} w={190} h={127} wave />
            <rect x={0} y={0} width={190} height={127} fill="none" stroke={INK} strokeWidth={4} />
          </g>
          <Txt x={fx + 95} y={500 + (1 - up) * 420} size={56} fill="#ffffff" stroke={INK} weight={800}>{name}</Txt>
        </Alive>
      ) : null}
    </g>
  );
};

const House: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const { labels } = paramsOf(p);
  const mu = m.at("mukhiya", 6), kh = m.at("khud", 40), ka = m.at("khana2", 60), my = m.at("myanmar2", 76), so = m.at("sota", 110), bh = m.at("bharat", 124);
  const toK = m.lerp([ka - 4, ka + 22], [0, 1]), toS = m.lerp([so - 4, so + 24], [0, 1]), back = m.lerp([bh + 2, bh + 30], [0, 1]);
  const settle = 0.5 + 0.5 * m.lerp([0, mu + 20], [0, 1]);
  // wide on the hill -> the house fills the frame on "मुखिया" -> the kitchen fire (Myanmar, east) -> the bed (India, west) -> medium
  const cx = 540 + toK * 190 - toS * 380 + back * 190;
  const zoom = 1.0 + 0.2 * settle + 0.18 * toK - 0.08 * back;
  const rise = 1;   // the house is there from the first frame (QA: never open on an empty hill)
  const out = m.lerp([kh, kh + 24], [0, 1]);   // the chief steps out of the door onto the line
  const fire = 0.6 + 0.4 * Math.sin(m.t / 3) + 0.6 * m.pulse(ka + 4, 12);
  const quote = m.lerp([kh + 26, kh + 32], [0, 1]) * (1 - m.lerp([m.end - 14, m.end - 6], [0, 1]));
  const talk = quote * Math.abs(Math.sin(m.t / 2.4)) * (0.55 + 0.45 * Math.abs(Math.sin(m.t / 7.1)));
  const blink = m.t % 83 < 4;
  // India is west (left), Myanmar east (right), as on the map
  return (
    <Stage p={p} bg="#8fd0ef" vignette={0.25}>
      <View zoom={zoom} cx={cx} cy={1000 - toK * 30}>
        <rect x={-600} y={-200} width={2280} height={2400} fill="#9fd8f0" />
        <path d={`M-600 760 Q${-60 + m.wave(400, 10)} 600 300 700 Q700 580 1100 690 Q1400 620 1680 720 L1680 1920 L-600 1920 Z`} fill="#7fae9a" opacity={0.7} />
        <path d="M-600 820 Q100 640 540 760 Q1000 620 1680 800 L1680 2200 L-600 2200 Z" fill="#5e9e4a" />
        <path d="M-600 960 Q300 860 540 900 Q900 860 1680 960 L1680 2200 L-600 2200 Z" fill="#7cbf5a" />
        <ellipse cx={180 + m.wave(200, 20)} cy={330} rx={120} ry={40} fill="#ffffff" opacity={0.8} />
        <ellipse cx={880 + m.wave(240, 24)} cy={260} rx={150} ry={46} fill="#ffffff" opacity={0.8} />
        <line x1={540} y1={1700} x2={540} y2={1180} stroke="#ffd84a" strokeWidth={16} strokeDasharray="30 18" strokeDashoffset={-m.t * 2} data-probe="skip" />
        <Pole x={130} flag="India" name={labels.india ?? ""} k={m.pop(bh - 4, 9)} hit={bh + 6} t={m.t} />
        <Pole x={950} flag="Myanmar" name={labels.myanmar ?? ""} k={m.pop(my - 4, 9)} hit={my + 6} t={m.t} left />
        <Alive x={540} y={1180} k={rise} hit={mu + 2} idle={0.2} punch={0.05}>
          <g transform={`translate(0 ${(1 - Math.min(1, rise)) * 120})`}>
            <rect x={170} y={920} width={740} height={260} fill="#c9a36b" stroke={INK} strokeWidth={STROKE} />
            {Array.from({ length: 17 }, (_, i) => <line key={i} x1={190 + i * 43} y1={924} x2={190 + i * 43} y2={1176} stroke="#8a6a3a" strokeWidth={4} />)}
            <path d="M90 940 L300 700 L780 700 L990 940 Z" fill="#d8b25a" stroke={INK} strokeWidth={STROKE} strokeLinejoin="round" />
            {Array.from({ length: 12 }, (_, i) => <line key={i} x1={150 + i * 70} y1={930} x2={300 + i * 42} y2={712} stroke="#b38a3a" strokeWidth={4} />)}
            <rect x={500} y={1040} width={80} height={140} fill="#2a1a0e" stroke={INK} strokeWidth={5} />
            <rect x={500} y={1040} width={80 * (1 - 0.8 * Math.min(1, out * 2))} height={140} fill="#5a3a1e" stroke={INK} strokeWidth={5} />
            <line x1={540} y1={690} x2={540} y2={1180} stroke="#ffd84a" strokeWidth={10} strokeDasharray="24 14" opacity={0.9} data-probe="skip" />
            <rect x={640} y={980} width={120} height={80} fill="#3a2a18" stroke={INK} strokeWidth={4} />
            <Glow2 x={700} y={1020} o={Math.min(1, fire)} r={1 + 0.5 * m.pulse(ka + 4, 12)} />
            <rect x={320} y={980} width={120} height={80} fill="#3a2a18" stroke={INK} strokeWidth={4} />
            <rect x={330} y={990} width={100} height={60} fill="#ffe9a0" opacity={m.lerp([so, so + 10], [0.2, 0.9])} />
          </g>
        </Alive>
        <Pot x={790} y={1360} s={1.45} k={m.pop(ka - 6, 9)} hit={ka + 4} t={m.t} />
        <Bed x={290} y={1360} s={1.5} k={m.pop(so - 6, 9)} hit={so + 4} />
        {out > 0 ? (
          <g opacity={Math.min(1, out * 3)}>
            <Char x={540 + out * 6} y={1180 + out * 150} s={95 + out * 95} outfit="suit" top="#b3261e" pants="#2c3550" face={m.t > so ? "happy" : "neutral"}
              talk={talk} blink={blink} tilt={2 * Math.sin(m.t / 18) * quote}
              armR={[35 + 10 * m.pulse(ka + 8, 10), m.lerp([ka, ka + 10], [8, -60]) * (1 - m.lerp([so, so + 8], [0, 1])) + 8 * m.lerp([so, so + 8], [0, 1])]}
              armL={[35, m.lerp([so, so + 10], [8, -60])]} />
          </g>
        ) : null}
      </View>
    </Stage>
  );
};

const Glow2: React.FC<{ x: number; y: number; o: number; r?: number }> = ({ x, y, o, r = 1 }) => (
  <g opacity={o}><circle cx={x} cy={y} r={34 * r} fill="#ffb03a" /><circle cx={x} cy={y} r={18 * r} fill="#fff3b0" /></g>
);
export default House;
