// Skirt: "But air leaks out the sides. So a rubber skirt wraps the hull and traps it."
// Animator (2026-12-11): the whole x-rayed craft 3/4 from the front and side, a little above the water (medium on
// "side3q": no low grazing angle, so no sun glare on the sea). "But": the skirt goes slack and the air dots spill out
// the sides; "leaks": the craft sinks; "sides": escaping spray fans out low; "rubber": the bag lights; "skirt" (close
// on "skirtNear", the front half of the craft still in frame): it swells; "wraps": the fingers stretch down and the
// craft rises; "traps": the dots stay packed under the hull.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, CushionAir, Focus, HOVER, Label3D, Stage3D, TECH } from "../../three/index";
import { camKeys, Craft, k01, OpenSea, SKY, RecTag } from "./props";

const Skirt: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const but = m.at("but", 1);
  const leaks = m.at("leaks", 8);
  const sides = m.at("sides", 18);
  const rubber = m.at("rubber", 34);
  const skirt = m.at("skirt", 42);
  const wraps = m.at("wraps", 50);
  const traps = m.at("traps", 60);
  const slack = k01(f, but, 10) * (1 - k01(f, skirt, 12));
  const lift = 1 - 0.55 * k01(f, leaks, 14) + 0.55 * k01(f, wraps, 16);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={SKY} floor={false} bloom={0.7} dof={0.6} blur={1} light={0.9} threshold={0.92} overlay={<RecTag />}>
        <Camera3D keys={camKeys(p, m.at)} seed="v1122-skirt" />
        <Focus at={f < skirt ? [0.2, 0.35, 0.3] : [0.9, 0.3, HOVER.W / 2]} range={4} />
        <directionalLight position={[5, 9, 6]} intensity={1.4} color="#fff6e6" />
        <OpenSea f={f} travel={0.02 * f} />
        <Craft f={f} hit={[skirt, traps]} lift={Math.min(1, lift)} skirt={1 - 0.75 * slack} see={0.6} fan={f * 1.1} props={f * 0.3} skirtLit={k01(f, rubber, 6) * (1 - k01(f, traps + 10, 10))} spray={0.3 + 0.7 * k01(f, sides, 8) * (1 - k01(f, traps, 10))} air={1} />
        <CushionAir k={1} t={f} lift={Math.min(1, lift)} escape={2.4 * slack + 0.15} seed="sk" n={100} />
        <Label3D at={[0.9, 0.2, HOVER.W / 2 + 0.2]} offset={[0.4, 0.7, 0.4]} text="rubber skirt" start={rubber + 2} px={56} color={TECH.amber} />
      </Stage3D>
    </Freeze>
  );
};
export default Skirt;
