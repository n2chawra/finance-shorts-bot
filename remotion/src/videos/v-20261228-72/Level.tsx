// Level: "पर अब रुकेगी कहाँ?"
// Deeper, in blue-green water. "रुकेगी": the boat keeps sinking past the camera, its nose dipping (turn). "कहाँ": the
// camera turns down after it: the dark below, no floor in sight.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { boatPt, Bubbles, camPath, k01, Kalvari, SeaWorld, SK, ventPts, type BoatPose } from "./seaset";

const Level: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const t = f / 30;
  const ruk = m.at("रुकेगी", 19);
  const kahan = Math.max(m.at("कहाँ", 27), ruk + 6);
  const sink = f / Math.max(1, m.end);
  const boat: BoatPose = { dive: 1, deep: 18 + 9 * sink + 3 * k01(f, ruk, 20), pitch: 0.06 + 0.2 * k01(f, ruk - 4, 24) };
  const nose = boatPt([30, 3.1, 0], { dive: 1, deep: 22, pitch: 0.1 });
  const cam = camPath(f, [
    SK(0, [26, -22, 34], [4, -30, 0], 40),
    SK(ruk, [nose[0] + 16, nose[1] - 4, 22], [nose[0] - 8, nose[1] + 0.5, 0], 40, 10),
    // looking down after it: the whole boat sinking nose-first into the dark, no floor below
    SK(kahan, [42, -23, 31], [15, -44, 0], 44, 14),
  ], 20, 0, m.end);
  return (
    <SeaWorld f={f} pose={cam} depth={-cam.look[1] + 25 * k01(f, kahan - 4, 12)}>
      <Kalvari pose={boat} f={f} hit={ruk} ballast={1} planes={-0.05} prop={t * 3} t={t}>
        {/* the last air trapped under the casing trickles out of the vents as it goes down */}
        <Bubbles from={ventPts()} t={t + 3} dur={20} push={[0, 0.4, 0]} rise={1.4} rate={18} size={0.16} seed={71} top={40} max={700} />
      </Kalvari>
    </SeaWorld>
  );
};
export default Level;
