// "हैदराबाद, ताजमहल वाले आगरा से भी ऊपर। और सबसे नीचे? असली झटका वहीं है।" India sits with Delhi on Lisbon's line. "हैदराबाद":
// the moved Hyderabad's pin and tag pop over home Uttar Pradesh. "ताजमहल": a small Taj Mahal sign rises on its post on the
// home map. "आगरा": the camera pushes in, home Agra's pin drops and its white latitude line draws across. "ऊपर।": a gold
// arrow bounces up from Agra's line to the moved Hyderabad. "नीचे?": the camera tilts down the moved India to the big "?"
// over its southern tip; "असली": the "?" punches.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, Stage, Txt, View, motion } from "../../flat/kit";
import { Alive, Ring } from "../../flat/life";
import { AGRA, CityPin, F, GOLD, HYD, LISBON, LatLine, Map, Moved, OnMap, TipQ, VArrow, lerpFrame, moved, smooth } from "./props";

const Taj: React.FC<{ x: number; y: number; k: number }> = ({ x, y, k }) => {
  if (k <= 0) return null;
  const s = Math.min(1, k);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-6} y={0} width={12} height={150} fill="#6b4a2a" stroke={INK} strokeWidth={4} />
      <g transform="translate(0 -20)">
        <rect x={-130} y={-150} width={260} height={170} rx={18} fill="#fff6e6" stroke={INK} strokeWidth={7} />
        <path d="M -70 0 v -50 h 140 v 50 Z" fill="#f2efe8" stroke={INK} strokeWidth={4} />
        <path d="M -40 -50 q 40 -80 80 0 Z" fill="#f2efe8" stroke={INK} strokeWidth={4} />
        <line x1={0} y1={-100} x2={0} y2={-120} stroke={INK} strokeWidth={4} />
        {[-100, 100].map((dx) => <rect key={dx} x={dx - 7} y={-110} width={14} height={110} fill="#f2efe8" stroke={INK} strokeWidth={3} />)}
        <path d="M -14 0 v -24 q 14 -18 28 0 v 24" fill={INK} opacity={0.5} />
        <Txt x={0} y={-128} size={30} fill={INK} weight={800} deco>ताजमहल</Txt>
      </g>
    </g>
  );
};

const Hyderabad: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const hy = m.at("hyd", 2), tj = m.at("taj", 26), ag = m.at("agra", 44), up = m.at("upar", 60), ne = m.at("neeche", 90), as = m.at("asli", 104);
  const close = { center: [78.4, 25.6] as [number, number], scale: 3300 };
  const inK = m.lerp([ag - 6, ag + 20], [0, 1], smooth), outK = m.lerp([ne - 10, ne + 26], [0, 1], smooth);
  const frame = lerpFrame(lerpFrame(F.north, close, inK), F.southWide, outK);
  const qK = 1 - inK + outK;   // the tip's "?" steps aside while the camera is close, back on "नीचे"
  return (
    <Stage p={p} bg="#2f6f9f" vignette={0.3}>
      <View zoom={1.02 + m.wave(90, 0.008) + 0.02 * m.pulse(as + 2, 10)}>
        <Map frame={frame} home={1} homeFill={{ "Uttar Pradesh": "#f7d9a8" }}>
          <LatLine lat={LISBON[1]} k={1} />
          <LatLine lat={AGRA[1]} k={m.lerp([ag, ag + 16], [0, 1])} color="#ffffff" width={9} dash={false} />
          <Moved k={1} ghost={0.9} edge={0.25} o={0.9} />
          <TipQ k={Math.min(1, qK)} t={m.t} r={80 + 20 * m.pulse(as, 14)} />
          <LatLine lat={moved(HYD, 1)[1]} k={m.lerp([up, up + 12], [0, 1])} color={GOLD} width={8} />
          <OnMap at={moved(HYD, 1)}>{(x, y) => <Ring x={x} y={y} r={64} k={m.lerp([up - 2, up + 8], [0, 1])} hit={up + 4} out={ne} color={GOLD} width={10} />}</OnMap>
          <CityPin at={moved(HYD, 1)} k={m.pop(hy, 9)} text="हैदराबाद" color={GOLD} bg={GOLD} dx={-170} dy={-110} />
          <OnMap at={AGRA}>{(x, y) => <Alive x={x + 260} y={y + 200} k={1} idle={0.5}><Taj x={x + 260} y={y + 200} k={m.pop(tj, 10)} /></Alive>}</OnMap>
          <CityPin at={AGRA} k={m.pop(ag, 9)} text="आगरा" dx={-150} dy={120} />
          <OnMap at={[AGRA[0] - 1.6, AGRA[1]]}>{(x, y) => (
            <OnMap at={[AGRA[0] - 1.6, moved(HYD, 1)[1]]}>{(_x2, y2) => <VArrow x={x} y0={y} y1={y2 + 8} k={m.lerp([up, up + 10], [0, 1], (q) => 1 - (1 - q) ** 3)} t={m.t} />}</OnMap>
          )}</OnMap>
        </Map>
      </View>
    </Stage>
  );
};

export default Hyderabad;
