// Hold: "Its nose swings right, its left wing dips, and Captain Bob Pearson holds it there, aiming at a runway that isn't empty."
// The hook's shot goes on: on "nose" the nose swings further right; on "wing" the left wing dips; on "Pearson" close on
// the cockpit, the captain's hands holding the wheel turned; on "holds" the jet stays crooked, sinking; on "aiming" it
// sinks on its crooked line; on "runway" the camera rises behind and above the jet: the crooked jet big in the lower
// frame, the runway far ahead and below it, lined up, the drag strip's cars on it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, type CamAnchor } from "../../three/index";
import { B767 } from "../../three/daylight/b767";
import { A, aim, camKeys, IllTag, Jet, jetPt, k01, PrairieStage, ROLL, YAW } from "./props";

const Hold: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const nose = m.at("nose", 2);
  const wing = m.at("wing", 14);
  const holds = m.at("holds", 56);
  const runway = m.at("runway", 90);
  const swing = k01(f, nose, 16), dip = k01(f, wing, 16);
  const alt = 330 - f * 0.6;
  // the runway's threshold lies about 1.5 km ahead (the ground slides back under the jet)
  const slide = -1300 + f * 2;
  const cams: Record<string, CamAnchor> = {
    ...A,
    jet: { look: [0, B767.bodyY - 3, 0], dir: [0.74, 0.3, -0.6], d: 100 },
    // the flight deck from ahead and to the left, the whole nose in frame (the jet is turned 1.2 slips here)
    cockpit: { look: jetPt([B767.cockpit[0] - 3, B767.cockpit[1] - 0.8, 0], 1.2), dir: [0.7, 0.28, -0.66], d: 44 },
    // behind and above the jet: it sits low in the frame, the runway far ahead and below it near the top
    runway: aim([-125, 72, -10], [350, -100, -6], 2.1),
  };
  return (
    <PrairieStage f={f} alt={alt} slide={slide} overlay={<IllTag />}>
      <Camera3D keys={camKeys(p, cams)} seed="v102-hold" />
      <Focus at={[2, 4.7, 0]} range={f < runway ? 60 : 3000} />
      <group rotation={[ROLL * 0.25 * dip, YAW * 0.2 * swing, 0]}>
        <Jet f={f + 160} slip={1} hit={[nose, wing, holds, runway]} />
      </group>
    </PrairieStage>
  );
};
export default Hold;
