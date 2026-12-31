// Anchor: "इसलिए हर पीपे से तार, तली में गड़े लंगर तक जाते हैं।"
// The river cut open just past the last row, down to its deep sandy bed. "पीपे": the camera follows the last drum's
// upstream nose down below the water's face, its eye and shackle. "तार": a bead of light runs from the eye down the steel
// wire, slanting upstream into the brown water. "तली": wide, the camera follows the wire down to the riverbed. "लंगर":
// close on the heavy anchor dug into the sand at its end, silt puffing round its flukes as the current tugs; the next
// drum's wire lights down to its own anchor beside it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { CableBead, CamNow, camPath, k01, KP, motion, PUL, SangamWorld } from "./props";
import { Sangam, storyT, type View } from "./shots";

const LASTI = PUL.pontoonX.length - 1;
const START: View = { pos: [58, 3.2, 2.5], look: [48.6, 0.2, -4.5], fov: 44 };
const NOSE: View = { pos: [57.4, 2.3, 1.4], look: [48.6, -0.6, -5.4], fov: 44 };
const BED: View = { pos: [57.5, 1.0, -6.5], look: [47.8, -2.9, -12.5], fov: 46 };
const CLOSE: View = { pos: [51.8, -2.35, -12.2], look: [48.6, -3.1, -15.0], fov: 44 };

const Anchor: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const t = storyT(p, f);
  const peepe = m.at("पीपे", 19);
  const taar = Math.max(m.at("तार", 35), peepe + 8);
  const tali = Math.max(m.at("तली", 43), taar + 6);
  const langar = Math.max(m.at("लंगर", 67), tali + 12);
  const pose = camPath(f, [
    KP(0, START.pos, START.look, START.fov),
    KP(Math.max(2, peepe - 8), NOSE.pos, NOSE.look, NOSE.fov, Math.max(20, taar - peepe + 4)),
    KP(taar + 2, BED.pos, BED.look, BED.fov, Math.max(24, langar - taar - 8)),
    KP(langar - 4, CLOSE.pos, CLOSE.look, CLOSE.fov, 24),
  ], 22, 0.02, p.beat.frames);
  const load = 0.7;
  const bead = k01(f, taar - 2, Math.max(20, langar - taar));
  return (
    <SangamWorld f={f} look={pose.look} shadowBox={8}>
      <CamNow pose={pose} />
      <Sangam t={t} mode="anchor" load={load} hit={langar} f={f}>
        <CableBead i={LASTI} k={bead} load={load} on={k01(f, taar - 3, 4) * (1 - k01(f, langar + 6, 8))} />
        <CableBead i={LASTI - 2} k={k01(f, langar + 10, 24)} load={load} on={k01(f, langar + 8, 4) * (1 - k01(f, langar + 36, 8))} />
      </Sangam>
    </SangamWorld>
  );
};
export default Anchor;
