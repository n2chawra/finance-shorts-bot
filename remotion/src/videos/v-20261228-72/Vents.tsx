// Vents: "ऊपर के वाल्व खुलते ही हवा फव्वारा बनकर भागती है,"
// On the boat's back at the surface off Mumbai, looking down on the casing. "वाल्व": close on the vent grilles over the
// bow tank, the sea lapping just below. "खुलते": the vent valves swing open. "फव्वारा": air bursts out in tall white
// spray plumes fore and aft, the camera pulling back to see them both.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { boatPt, camPath, k01, Kalvari, KV, SeaWorld, SK, toBoat, VentPlume, ventPts, type BoatPose } from "./seaset";

const Vents: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const t = f / 30;
  const valv = m.at("वाल्व", 25);
  const khul = Math.max(m.at("खुलते", 33), valv + 6);
  const faw = Math.max(m.at("फव्वारा", 57), khul + 10);
  const boat: BoatPose = { dive: 0.02 * k01(f, faw, 30) };
  const vent = boatPt([KV.vents[1]!, 6.9, KV.ventZ], boat);
  const cam = camPath(f, [
    SK(0, [vent[0] + 6.5, vent[1] + 4.2, 9.5], [vent[0] - 0.5, vent[1] - 0.4, vent[2]], 38),
    SK(valv, [vent[0] + 3.6, vent[1] + 2.6, 5.6], [vent[0], vent[1] - 0.2, vent[2]], 36, 14),
    SK(faw, [58, 20, 31], [11, 2.5, 0], 42, 22),
  ], 20, 0, m.end);
  const open = k01(f, khul, 8);
  const blast = k01(f, faw - 4, 8);
  return (
    <SeaWorld f={f} pose={cam} foamAt={[[30, 0, 3], [-24, 0, 3]]}>
      <Kalvari pose={boat} f={f} hit={faw} vents={open} ballast={0.12 * k01(f, khul, 40)} t={t}>
        <VentPlume at={ventPts()} t={(f - khul) / 30} k={0.25 * open + 0.75 * blast} height={3 + 7 * blast} bold={0.4 + 0.6 * blast} perVent={120} eye={toBoat(cam.pos, boat)} seed={9} />
      </Kalvari>
    </SeaWorld>
  );
};
export default Vents;
