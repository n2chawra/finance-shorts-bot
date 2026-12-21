// What the rule measures (L-20261221-11: "The CIA World Factbook lists the highest point of every country, measured in
// metres above the sea"). A mountain standing at the edge of the sea, side on, a surveyor on its top. On the words:
// the Factbook's ledger drops in and its pages flip, a flag on every row ("book"); the sea-level line draws along the
// water ("sea"); a measuring tape runs from the waterline up to the summit ("tape"); the surveyor sights through the
// tripod and a light blinks ("survey"); the camera pushes in on the tape's top ("close"). No figure is drawn here.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, SourceLine, Stage, View, motion } from "../../flat/kit";
import { FlagArt } from "../../flat/flags";
import { Char } from "../../flat/cast";
import { Alive } from "../../flat/life";
import { Cloud, Peak, Plaque, Swell, acts, ease } from "./props";

const SEA = 860;
const PX = 1240, PH = 560;   // the mountain's middle and height in px

const BOOK_FLAGS = ["Nepal", "Peru", "Kenya", "Switzerland", "Japan", "Canada"];

const Survey: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const when = acts(p, m.at);
  const book = when("book"), sea = when("sea"), tape = when("tape"), sv = when("survey"), close = when("close");
  const bk = m.pop(book);
  const sk = m.lerp([sea, sea + 24], [0, 1]);
  const tk = m.lerp([tape, tape + 36], [0, 1]);
  const ck = m.lerp([close, close + 30], [0, 1]);
  const top = SEA - PH;
  const flip = ((m.t - book) / 8) % 1;
  return (
    <Stage p={p} bg="#9fd3ec">
      <View zoom={1.0 + 0.35 * ease(ck) + m.wave(140, 0.008)} cx={960 + 250 * ease(ck) + m.wave(170, 12)} cy={560 - 160 * ease(ck) + m.wave(120, 6)}>
        <rect x={-600} y={-400} width={3200} height={SEA + 400} fill="#abdcf2" />
        {[0, 1, 2].map((i) => <Cloud key={i} x={-200 + i * 760} y={170 + (i % 2) * 80} s={1.2} t={m.t} speed={0.3} />)}
        <Peak x={PX} y={SEA + 10} w={1000} h={PH} rock="#7d7f8c" snow={0.3} seed="survey" />
        <rect x={-600} y={SEA} width={3200} height={600} fill="#2f8fc0" />
        <Swell t={m.t} y0={SEA + 30} y1={1200} n={30} seed="svy" />
        {/* sea level */}
        <line x1={-200} y1={SEA} x2={-200 + 2400 * ease(sk)} y2={SEA} stroke="#ffffff" strokeWidth={8} strokeDasharray="30 16" />
        <Plaque x={420} y={SEA + 90} text="SEA LEVEL" k={sk} size={44} />
        {/* the tape from the sea to the summit */}
        {tk > 0 ? (
          <Alive x={PX + 582} y={SEA - PH / 2} hit={tape + 36} ring="#ffd84a" ringR={60}>
            <rect x={PX + 560} y={SEA - PH * ease(tk)} width={44} height={PH * ease(tk)} fill="#f2c230" stroke={INK} strokeWidth={5} />
            {Array.from({ length: Math.floor((PH * ease(tk)) / 40) }, (_, i) => <line key={i} x1={PX + 560} y1={SEA - i * 40} x2={PX + 560 + (i % 5 ? 14 : 26)} y2={SEA - i * 40} stroke={INK} strokeWidth={3} />)}
            <line x1={PX + 40} y1={top} x2={PX + 560} y2={top} stroke={INK} strokeWidth={4} strokeDasharray="14 10" opacity={tk >= 1 ? 1 : 0} />
            <Plaque x={PX + 582} y={top - 70} text="HIGHEST POINT" k={m.lerp([tape + 36, tape + 48], [0, 1])} size={40} color="#ffe9a8" />
          </Alive>
        ) : null}
        {/* the surveyor and the tripod on top */}
        <g transform={`translate(${PX + 40} ${top + 6})`}>
          <line x1={60} y1={0} x2={80} y2={-110} stroke={INK} strokeWidth={5} />
          <line x1={100} y1={0} x2={80} y2={-110} stroke={INK} strokeWidth={5} />
          <rect x={60} y={-140} width={46} height={30} rx={6} fill="#f2c230" stroke={INK} strokeWidth={4} />
          <circle cx={112} cy={-126} r={8} fill={sv < 100000 && Math.floor((m.t - sv) / 8) % 2 === 0 && m.t >= sv ? "#ff4040" : "#552222"} />
        </g>
        <Alive x={PX} y={top - 60} hit={sv < 100000 ? sv : undefined} ring="#ffffff" ringR={70}><Char x={PX} y={top + 6} s={72} top="#2e9e5b" hat="#f2b544" outfit="tee" face={sv < 100000 && m.t >= sv ? "happy" : "neutral"} armL={[sv < 100000 && m.t >= sv ? 100 : 20, 30]} armR={[20, 10]} /></Alive>
        {/* the Factbook ledger */}
        {bk > 0 ? (
          <g transform={`translate(420 ${420 - 300 * (1 - bk)}) rotate(-4)`}>
            <rect x={-246} y={-176} width={500} height={340} rx={14} fill={INK} opacity={0.3} />
            <rect x={-250} y={-180} width={500} height={340} rx={14} fill="#2f5f8a" stroke={INK} strokeWidth={6} />
            <rect x={-236} y={-166} width={230} height={312} fill="#fff6e6" stroke={INK} strokeWidth={3} />
            <rect x={6} y={-166} width={230} height={312} fill="#fff6e6" stroke={INK} strokeWidth={3} />
            {BOOK_FLAGS.map((n, i) => (
              <g key={n} transform={`translate(${i < 3 ? -220 : 22} ${-150 + (i % 3) * 100})`}>
                <FlagArt name={n} w={66} h={44} />
                <line x1={80} y1={22} x2={196} y2={22} stroke={INK} strokeWidth={6} opacity={0.45} />
              </g>
            ))}
            {m.t - book < 32 ? <rect x={6} y={-166} width={230 * (1 - flip)} height={312} fill="#f0e2c4" stroke={INK} strokeWidth={3} /> : null}
          </g>
        ) : null}
      </View>
      <SourceLine p={p} />
    </Stage>
  );
};
export default Survey;
