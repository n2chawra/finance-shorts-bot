// Rush: "So air rushes in, a breath you never asked for."
// The windpipe from the mouth down; "air": blue air streams in at the mouth; "rushes" (close on the throat): it races
// down through the open voice box; "breath" (medium on the lungs): it spreads into them and they swell; "asked": held.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D } from "../../three/index";
import { BODY, BODYA, BlueStage, BodyInside, camKeys, IllTag, k01 } from "./props";

const Rush: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const air = m.at("air", 4), rushes = m.at("rushes", 14), breath = m.at("breath", 34), asked = m.at("asked", 50);
  return (
    <BlueStage f={f} overlay={<IllTag />}>
      <Camera3D keys={camKeys(p, BODYA, [{ sec: 0, size: "medium", on: "windpipe" }, { at: "breath", size: "medium", on: "lungs" }])} seed="rush" drift={0.003} />
      <Focus at={f < breath ? BODY.larynx : BODY.lungL} range={0.3} />
      <BodyInside f={f} hit={breath} s={{ body: 0.6, kick: 0.85, air: 0.1 + 0.9 * k01(f, air, Math.max(10, breath - air), (x) => x), lungFill: 0.5 + 0.5 * k01(f, breath, 18), lungLit: 0.4 * k01(f, breath, 18), airwayLit: 0.3, brain: false, breath: 0.6 * k01(f, breath, 18) }} />
      <Label3D at={BODY.lungL} offset={[0.08, 0.06, 0.05]} text="LUNGS" start={breath} px={60} color="#ffb0bf" />
      <Label3D at={[0, 1.56, 0.07]} offset={[0.08, 0.04, 0.04]} text="AIR IN" start={air} end={asked + 10} px={56} color="#8fd8ff" />
    </BlueStage>
  );
};
export default Rush;
