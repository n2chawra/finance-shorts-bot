// Hook: "भारत चला पुर्तगाल की जगह! कन्याकुमारी कहाँ?" Frame 0 (first_ten.frame0): India's official outline
// already in the air over its dashed home ghost, flying north, its southern tip under a big "?", the "काल्पनिक" tag on.
// "भारत", "चला": India lifts higher with its shadow. "पुर्तगाल": the camera swings wide to the north-west, Portugal traces gold
// with its flag and Lisbon's pin drops. "जगह": Lisbon's gold latitude line runs across to India. "कन्याकुमारी": the camera
// drops to the tip, the "?" punches and Kanyakumari's tag pops. "कहाँ": a dotted arrow shoots north from the tip.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapPin } from "../../flat/map";
import { Alive } from "../../flat/life";
import { FlagArt } from "../../flat/flags";
import { INK, STROKE, Txt } from "../../flat/kit";
import { DELHI, GOLD, Hypo, KANYA, LISBON, LatLine, Map, Moved, OnMap, PRT, Tag, TipQ, VArrow, lerpFrame, moved, smooth } from "./props";

export const HOOK_K = 0.5;
/** The hook ends on this wide frame (Portugal and the flying India both in view); the climb starts from it. */
export const HOOK_END = { center: [39, 26] as [number, number], scale: 560 };

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const bh = m.at("bharat", 4), ut = m.at("chala", 14), po = m.at("portugal", 34), ja = m.at("jagah", 52), ka = m.at("kanya", 72), kh = m.at("kahan", 96);
  // one camera move: from "भारत" it eases out until Portugal is in view, then holds wide and creeps in while India flies
  // frame 0 (first_ten.frame0): India already mid-flight, big, Lisbon's gold line across the frame with Portugal's flag chip
  // on it; from "पुर्तगाल" one eased pull-out shows the real Portugal, then it holds wide while India flies on
  const FF = { center: [75, 27] as [number, number], scale: 1650 };
  const wide = m.lerp([po - 6, po + 14], [0, 1], smooth);
  const frame = lerpFrame(lerpFrame(FF, { center: [39, 28], scale: 530 }, wide), HOOK_END, m.lerp([po + 14, m.end], [0, 1]));
  const k = 0.3 + 0.03 * m.lerp([0, bh + 10], [0, 1]) + (HOOK_K - 0.33) * m.lerp([ut, ka + 6], [0, 1], smooth);
  const chip = 1 - m.lerp([po, po + 10], [0, 1]);
  const lift = 0.7 + 0.3 * m.lerp([bh, ut + 8], [0, 1]);
  return (
    <Stage p={p} bg="#2f6f9f" vignette={0.3}>
      <View zoom={1.02 + m.wave(90, 0.008) + 0.015 * m.pulse(ka + 3, 10)}>
        <Map frame={frame} home={1} colors={{ Portugal: { fill: PRT, flag: "Portugal", k: m.lerp([po, po + 10], [0.4, 1]), trace: m.lerp([po, po + 24], [0, 1]), traceColor: GOLD } }}>
          <LatLine lat={LISBON[1]} k={1} width={10 + 6 * m.pulse(ja + 2, 12)} />
          <Moved k={k} lift={lift} ghost={0.9} edge={0.3 + 0.5 * m.pulse(bh + 2, 14)} />
          <MapPin at={LISBON} k={m.pop(po + 4, 9)} hit={ja} color={GOLD} r={22} />
          <OnMap at={LISBON}>{(x, y) => <Alive x={x + 40} y={y - 90} k={m.pop(po + 6, 9)} hit={ja} idle={0.6}><Tag x={x + 40} y={y - 90} k={1} text="पुर्तगाल" bg="#ffffff" size={60} /></Alive>}</OnMap>
          <MapPin at={moved(DELHI, k)} k={1} hit={bh} color="#e8453c" r={22} />
          <OnMap at={moved(DELHI, k)}>{(x, y) => (
            <OnMap at={[DELHI[0], LISBON[1]]}>{(_x2, y2) => <VArrow x={x} y0={y - 30} y1={y2 + 18} k={m.lerp([ja, ja + 12], [0, 1], (q) => 1 - (1 - q) ** 3)} t={m.t} width={12} />}</OnMap>
          )}</OnMap>
          {chip > 0 ? <OnMap at={[60, LISBON[1]]}>{(x, y) => (
            <g opacity={chip} transform={`translate(${Math.max(60, x - 300)} ${y - 70})`}>
              <rect x={6} y={10} width={330} height={120} rx={22} fill={INK} opacity={0.35} />
              <rect x={0} y={0} width={330} height={120} rx={22} fill="#ffffff" stroke={INK} strokeWidth={STROKE} />
              <FlagArt name="Portugal" x={16} y={22} w={114} h={76} />
              <Txt x={232} y={62} size={50} fill={INK} weight={800}>पुर्तगाल</Txt>
            </g>
          )}</OnMap> : null}
          <TipQ k={1} t={m.t} tipK={k} r={62 + 34 * m.pop(ka, 10)} />
          <OnMap at={moved(KANYA, k)}>{(x, y) => (
            <g>
              <Alive x={x + 40} y={y + 120} k={m.pop(ka + 2, 9)} hit={kh} idle={0.6}><Tag x={x + 40} y={y + 120} k={1} text="कन्याकुमारी" size={58} /></Alive>
              <VArrow x={x - 150} y0={y + 10} y1={y - 300} k={m.lerp([kh, kh + 12], [0, 1], (q) => 1 - (1 - q) ** 3)} t={m.t} color="#ffffff" />
            </g>
          )}</OnMap>
        </Map>
      </View>
      <Hypo t={m.t} />
    </Stage>
  );
};

export default Hook;
