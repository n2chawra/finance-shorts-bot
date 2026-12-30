// Snag: "and drags it all the way round the spool's metal case, even though something is gripping that case the whole time."
// Same cut-away, the camera beside the hook. "drags": the hook pulls the red loop on with it, the loop growing longer.
// "round": the camera swings round to the open face (same size) as the loop goes down and under the case. "case": a
// ring of light comes up on the case's rim: it stays dead still while the hook turns round it. "gripping": close on the
// dark shape at the top of the case, in shadow, a "?" on it. "whole": the hook keeps turning, the shadowed grip never
// moves.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, type CamAnchor } from "../../three/index";
import { A_UNDER, Ask, camKeys, CaseRing, FINGER, HC, k01, keys, linear, Machine, poseAtLoop, TableStage } from "./props";

// the grip's close stays far enough out that the whole case is still a round case around the finger, not a slab at two edges
const A: Record<string, CamAnchor> = { hook: A_UNDER.hook!, orbit: A_UNDER.orbit!, shadow: { ...A_UNDER.shadow!, look: [FINGER[0], FINGER[1] - 0.05, FINGER[2]], d: 1.75 } };

const Snag: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const drags = m.at("drags", 8);
  const casew = m.at("case", 77);
  const gripping = m.at("gripping", 116);
  // the loop is carried from just caught (0.33) to most of the way round (0.66); it never reaches the finger here
  const l = keys(f, [[0, 0.33], [p.beat.frames, 0.66]], linear);
  const ring = k01(f, casew - 2, 10);
  return (
    <TableStage f={f}>
      <Camera3D keys={camKeys(p, A, 30, 40)} seed="v3022-snag" drift={0.004} />
      <Focus at={f < gripping ? HC : FINGER} range={0.3} />
      <Machine pose={poseAtLoop(l)} hook={{ finger: 0, bobbinGlow: 0.3 + 0.4 * ring }} f={f} hit={[drags]} />
      <CaseRing k={ring * (0.75 + 0.25 * Math.sin(f / 6))} f={f} hit={[casew]} />
      <Ask at={[FINGER[0] - 0.02, FINGER[1] + 0.05, FINGER[2] + 0.01]} start={gripping + 2} px={110} />
    </TableStage>
  );
};
export default Snag;
