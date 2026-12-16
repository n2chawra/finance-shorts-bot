// Hook: "असली रेंज पर गोली की आवाज़ बाद में क्यों आती है?"
// Frame 0 at the steel plate (the payoff's last view); "रेंज": the bullet strikes, the plate flashes, rings and
// swings; "गोली": the camera swings round behind the plate and looks back up the range: the bang is still out on the lane, a
// glowing curtain of pressed air rolling toward us with dust at its foot; "बाद": it pushes in, the plate on the right, as the curtain
// comes on; "आती": it washes over the plate, dust lifting along its foot. From "गोली" a rangefinder strip over the
// range shows the same: the plate already struck, the bang's blue arcs still crawling toward it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { SoundDome } from "../../three/daylight/range";
import { camAt, FIRST, hitFrame, k01, MUZZLE, PLATE, RaceMap, VB, World } from "./props";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const ring = m.at("रेंज", 24);
  const bullet = m.at("गोली", 38);
  const late = m.at("बाद", 63);
  const come = m.at("आती", 82);
  // the shot was fired so that the bullet strikes on "रेंज"
  const S = ring - (PLATE - MUZZLE[0]) / VB;
  // the dome reaches the plate on "आती": its speed is set so it does
  const vs = (PLATE - MUZZLE[0]) / Math.max(20, come - S);
  const R = Math.max(0, f - S) * vs;
  const pose = camAt(f, [
    { ...FIRST, at: 0 },
    { at: bullet, pos: [PLATE + 9, 2.6, 1.3], look: [PLATE - 40, 0.2, 0.4], fov: 42 },
    { at: late, pos: [PLATE + 6, 1.9, 0.95], look: [PLATE - 40, 0.5, 0.3], fov: 38 },
  ], 20);
  // a slow push on the plate while it hangs still, so the first second is alive
  const push = f < bullet ? Math.min(1, f / Math.max(1, bullet)) * 1.4 : 0;
  const pose2 = { ...pose, pos: [pose.pos[0] + push, pose.pos[1], pose.pos[2] - push * 0.6] as [number, number, number] };
  const hit = f - hitFrame(S);
  return (
    <World f={f} pose={pose2} S={S} hit={hit} focus={null}
      overlay={<RaceMap k={k01(f, bullet - 4, 10)} bullet={1} sound={Math.min(1, R / (PLATE - MUZZLE[0]))} />}>
      <SoundDome at={MUZZLE} r={R} wall={24} wallW={40} t={f} o={1 - Math.max(0, (f - come - 6) / 18)} />
    </World>
  );
};
export default Hook;
