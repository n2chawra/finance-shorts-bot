// Mexico: "New Mexico slides into Mexico, which ruled it until a war with the US." The US south-west and northern Mexico:
// New Mexico's box traces gold and rocks loose on "New Mexico"; on "slides" it slides south over the border (dust behind
// it), lands inside Mexico with a thud and the Mexican flag pours across it; on "ruled" Mexico's land pulses and its
// label bounces, the piece now Mexico's; on "war" two sabres swing in and clash over the old border with a spark; on
// "US" the United States' flag is driven into the hole the piece left.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { Alive, ImpactRing } from "../../flat/life";
import { SlideRing, ringAt } from "../../flat/slidering";
import { Debris, Hole, NEW_MEXICO, On, PinFlag, SEA, TO, Wipe, World, type Frame, mixF } from "./props";

const Sabre: React.FC<{ x: number; y: number; a: number; flip?: boolean }> = ({ x, y, a, flip }) => (
  <g transform={`translate(${x} ${y}) rotate(${a}) scale(${flip ? -1.05 : 1.05} 1.05)`}>
    <path d="M4,0 Q70,-150 34,-330 L10,-322 Q40,-160 -16,0 Z" fill="#e8eef0" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <rect x={-40} y={-4} width={70} height={16} rx={6} fill="#c9a23a" stroke={INK} strokeWidth={5} />
    <rect x={-14} y={10} width={18} height={70} rx={7} fill="#6b3f22" stroke={INK} strokeWidth={5} />
  </g>
);

const SW: Frame = { center: [-105.2, 30.6], scale: 2900 };
const WIDE: Frame = { center: [-104.2, 29.4], scale: 2350 };

const MexicoBeat: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ne = m.at("new", 9), sl = m.at("slides", 25), ru = m.at("ruled", 58), wa = m.at("war", 90), us = m.at("us", 115);
  const land = sl + 24;
  const f = mixF(SW, WIDE, m.lerp([sl - 4, land + 6], [0, 1], (q) => q));
  const rock = m.t < sl ? Math.sin(m.t / 2.4) * 0.012 * m.lerp([ne, sl], [0.3, 1]) : 0;
  const k = Math.max(0, m.lerp([sl, land], [0, 1], (q) => q * q * (3 - 2 * q)) + rock * 0.5);
  const lift = m.t < land ? 0.4 + 1.3 * m.lerp([ne, ne + 10], [0, 1]) : 0.4 + 1.3 * (1 - m.lerp([land, land + 6], [0, 1]));
  const here = ringAt(NEW_MEXICO, TO.newMexico, k);
  const flag = m.lerp([land, land + 12], [0, 1]);
  const swing = m.lerp([wa - 4, wa + 6], [0, 1], (q) => 1 - Math.pow(1 - q, 3));
  const clash = m.lerp([wa + 6, wa + 22], [0, 1], (q) => q);
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <View zoom={1.02 + m.wave(90, 0.008) + 0.03 * m.pulse(land + 2, 6) + 0.02 * m.pulse(wa + 7, 6)}>
        <World f={f} colors={{
          Mexico: { fill: m.t >= ru ? "#46a865" : "#3f9a5b", k: 1, trace: m.lerp([ne + 4, ne + 22], [0, 1]) },
          "United States of America": { fill: "#e9dcc1", k: 1 },
        }}>
          <Hole ring={NEW_MEXICO} k={m.lerp([sl, sl + 10], [0, 1])} />
          <On at={here} draw={(x, y) => <Debris x={x} y={y - 120} p={m.lerp([sl + 2, sl + 26], [0, 1], (q) => q)} n={10} spread={180} seed={5} />} />
          <On at={TO.newMexico} draw={(x, y) => <ImpactRing x={x} y={y} r={180} p={m.lerp([land, land + 16], [0, 1], (q) => q)} color="#ffffff" flat={0.5} width={8} />} />
          <SlideRing ring={NEW_MEXICO} to={TO.newMexico} k={k} lift={lift} fill="#f2cf86" ghost={0} />
          <On at={here} draw={(x, y) => (
            <Wipe x={x} y={y} r={420} k={flag}>
              <SlideRing ring={NEW_MEXICO} to={TO.newMexico} k={k} lift={lift} fill="#006847" flag="Mexico" ghost={0} />
            </Wipe>
          )} />
          <On at={here} draw={(x, y) => (m.t < land ? <rect x={x - 230} y={y - 230 - lift * 26} width={460} height={460} fill="none" stroke="#ffd84a" strokeWidth={10}
            opacity={m.lerp([ne, ne + 6], [0, 1]) * (1 - m.lerp([sl, sl + 8], [0, 1]))} rx={8} /> : null)} />
          <SlideRing ring={NEW_MEXICO} to={TO.newMexico} k={k} lift={lift} fill="none" opacity={0} ghost={0} label="NEW MEXICO" labelSize={56} />
          <MapLabel at={[-109.8, 28.2]} text="MEXICO" size={66} hit={ru} />
          <PinFlag at={[-106.1, 34.0]} flag="United States of America" k={m.pop(us)} t={m.t} w={150} />
          <MapLabel at={[-101.0, 36.2]} text="USA" size={58} k={m.lerp([us - 4, us + 6], [0, 1])} hit={us} />
          <On at={[-99.0, 29.2]} draw={(x, y) => (swing > 0 ? (
            <Alive x={x} y={y} k={Math.min(1, swing * 1.2)} hit={wa + 6} ring="#ffd84a" ringR={90}>
              <ImpactRing x={x} y={y - 300} r={80} p={clash} color="#ffd84a" width={10} />
              <Sabre x={x - 130} y={y + 60} a={-50 + 65 * swing} />
              <Sabre x={x + 130} y={y + 60} a={50 - 65 * swing} flip />
            </Alive>
          ) : null)} />
        </World>
      </View>
    </Stage>
  );
};
export default MexicoBeat;
