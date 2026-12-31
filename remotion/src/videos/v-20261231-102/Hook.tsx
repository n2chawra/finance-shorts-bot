// Hook: "This Air Canada jet has no engines, and flies sideways."
// Frame 0 flashes forward (first_ten.flash_from = turn) for about half a second: the crooked jet low over the runway,
// the drag strip's cars and people ahead of it. Then beside it over the Manitoba fields on a summer evening: on "Air"
// the name tag writes on by the nose; on "jet" the jet swings further crooked, its red tail turning into view; on
// "engines" close on the near engine, its fan barely turning, no exhaust; on
// "flies" the captain's head and hands show in the cockpit windows; on "sideways" the camera falls back wide: the whole
// jet crabbed across its path, left wing low, the nose swinging a little further right.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D } from "../../three/index";
import { A, camKeys, IllTag, Jet, jetPt, k01, PrairieStage, RUNWAY_X } from "./props";
import { B767 } from "../../three/daylight/b767";
import type { CamAnchor } from "../../three/index";

const FLASH = 16;

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const air = m.at("air", 4);
  const engines = m.at("engines", 30);
  const seven = m.at("jet", 12);
  const sideways = m.at("sideways", 70);
  const flies = m.at("flies", 50);
  if (f < FLASH) {
    return (
      <PrairieStage f={f} alt={16} slide={RUNWAY_X + 860 + f * 1.8} overlay={<IllTag />}>
        {/* from behind and above: the whole crooked jet big in the lower frame, the runway and the drag strip's cars ahead */}
        <Camera3D keys={[{ f: 0, pos: [-132, 38, -16], look: [80, -12, 8], fov: 40 }, { f: FLASH, pos: [-118, 33, -12], look: [80, -12, 8], fov: 40 }]} seed="v102-flash" />
        <Jet f={f + 800} slip={1} hit={0} />
      </PrairieStage>
    );
  }
  // the whole jet in frame at medium (front-left quarter, far enough that nose and tail stay in), the near (left) engine
  // seen from ahead so its still fan shows
  const H: Record<string, CamAnchor> = {
    ...A,
    jet: { look: [0, B767.bodyY - 3, 0], dir: [0.74, 0.3, -0.6], d: 100 },
    // the fall back on "sideways": higher and nearer than the medium's line doubled, so the crab across the field lines reads
    jetw: { look: [0, B767.bodyY - 3, 0], dir: [0.5, 0.5, -0.71], d: 72 },
    engine: { look: jetPt([B767.engine[0] + 1, B767.engine[1], -B767.engine[2]], 0.9), dir: [0.86, 0.12, -0.5], d: 26 },
  };
  return (
    <PrairieStage f={f} alt={380 - f * 0.6} slide={f * 2} overlay={<IllTag />}>
      <Camera3D keys={camKeys(p, H)} seed="v102-hook" />
      <Focus at={[2, 4.7, 0]} range={60} />
      <Jet f={f} slip={0.75 + 0.1 * k01(f, seven, 14) + 0.15 * k01(f, sideways, 20)} hit={[seven, engines, flies, sideways]} />
      <Label3D at={[20, 6, -2.5]} offset={[4, 6, -3]} text="AIR CANADA" sub="Boeing seven sixty-seven, both engines stopped" start={air} px={56} dot={0.25} />
    </PrairieStage>
  );
};
export default Hook;
