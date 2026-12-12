// Loop: "फिर भी ढीला छोड़ते हैं, ताकि सिकुड़ने की जगह रहे।"
// Back on the street: "ढीला": the wire swings down to its deep orange summer curve; "ठंड": it rises to the shallow blue
// winter curve; "सिकुड़ने": it swings between them, the poles still; "जगह": the band between fills green and the camera
// settles on the first frame's view, sparrows landing.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Punch } from "../../three/daylight/howrah";
import { GhostWire, insulator, Span, SwingBand, Wire } from "../../three/daylight/powerline";
import { Birds, SAG } from "./Hook";
import { camAt, FIRST, k01, MID, Street } from "./props";

const HI = SAG - 0.4, LO = SAG + 0.9;

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const loose = m.at("ढीला", 2);
  const shrink = m.at("सिकुड़ने", 30);
  const cold = shrink - 14;
  const room = m.at("जगह", 56);
  const a = insulator(0, 2), b = insulator(1, 2);
  let sag = SAG + (LO - SAG) * k01(f, loose, 12);
  if (f >= cold) sag = LO + (HI - LO) * k01(f, cold, 12);
  if (f >= shrink) sag = (HI + LO) / 2 + ((LO - HI) / 2) * Math.cos((f - shrink) * 0.18);
  if (f >= room) sag = sag + (SAG - sag) * k01(f, room + 10, 12);
  const pose = camAt(f, [
    { at: 0, pos: [0.6, 4.4, 10], look: [MID[0], MID[1] - 2.2, MID[2]], fov: 48 },
    { at: shrink, pos: [0.5, 5.2, 7.5], look: [MID[0], MID[1] - 1.8, MID[2]], fov: 46 },
    { at: room, pos: FIRST.pos, look: FIRST.look, fov: FIRST.fov },
  ], 18);
  return (
    <Street f={f} pose={pose} weather="winter">
      <Span sag={SAG} skip={[2]} />
      <Punch f={f} hit={cold} at={MID} amt={0.04}><Wire a={a} b={b} sag={sag} ice={f >= cold && f < room ? 0.6 : 0} /></Punch>
      <GhostWire a={a} b={b} sag={LO} color="#ff9a3a" k={k01(f, loose, 12) * (1 - k01(f, room + 20, 10))} dashed />
      <GhostWire a={a} b={b} sag={HI} color="#6fb6ff" k={k01(f, cold, 12) * (1 - k01(f, room + 20, 10))} dashed />
      <SwingBand a={a} b={b} sagHi={HI} sagLo={LO} k={k01(f, room, 10) * (1 - k01(f, room + 22, 10))} />
      {f > room + 10 && <Birds f={f} hop={room + 10} sway={sag - SAG} fly={Math.max(0, 1 - k01(f, room + 10, 16))} />}
    </Street>
  );
};
export default Loop;
