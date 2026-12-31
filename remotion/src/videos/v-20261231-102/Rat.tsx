// Rat: "his only power a little propeller dropped from the belly into the wind."
// Under the jet's belly: on "propeller" close on the little two-blade propeller on its strut, lit orange, spinning; on
// "dropped" its hatch stands open above it; on "belly" the long grey belly passes over the camera; on "wind" back to
// medium, air streaks running past it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D } from "../../three/index";
import { Glow } from "../../three/daylight/ejection";
import { B767 } from "../../three/daylight/b767";
import { A, camKeys, IllTag, Jet, jetPt, k01, PrairieStage, Streaks } from "./props";
import type { CamAnchor } from "../../three/index";

const Rat: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const prop = m.at("propeller", 12);
  const dropped = m.at("dropped", 30);
  const wind = m.at("wind", 60);
  // the RAT under the right wing root, far enough out that the belly, the wing root and the engine frame it
  const R: Record<string, CamAnchor> = {
    ...A,
    rat: { look: jetPt(B767.ratAt), dir: jetPt([0.5, -0.28, 0.82]), d: 17 },
    belly: { look: jetPt([-2, 1.6, 1.5]), dir: jetPt([0.3, -0.42, 0.86]), d: 34 },
  };
  return (
    <PrairieStage f={f} alt={310 - f * 0.6} slide={1200 + f * 2} overlay={<IllTag />}>
      <Camera3D keys={camKeys(p, R)} seed="v102-rat" />
      {/* sunlight thrown back up off the fields onto the grey belly, so it reads as a belly, not a black shape */}
      <directionalLight position={[10, -60, 30]} intensity={0.55} color="#f3e2c4" />
      <Focus at={B767.ratAt} range={8} />
      <Jet f={f + 420} slip={1} rat={0.75 + 0.25 * k01(f, dropped, 14)} hit={[prop, dropped]}>
        {f >= prop && <Glow at={B767.ratAt} s={2.2 * k01(f, prop, 10)} color="#ff7a1a" o={0.7} />}
        <Label3D at={B767.ratAt} offset={[2.5, -2.4, -1.5]} text="RAM AIR TURBINE" sub="turned by the wind" start={prop} px={50} dot={0.15} />
      </Jet>
      <Streaks f={f} k={0.4 + 0.6 * k01(f, wind, 14)} w={0.12} />
    </PrairieStage>
  );
};
export default Rat;
