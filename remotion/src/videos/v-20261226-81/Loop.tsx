// Loop: "It has to be new, because"
// The camera rushes into the cut-open stomach, acid churning; "new": the wall glows fresh pink; "because": acid surges up
// and splashes against the wall, the hook's opening frame.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, GlassStomach, STOMACH } from "../../three/index";
import { BlueStage, camKeys, IllTag, k01, pulse, STA } from "./props";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const nw = m.at("new", 15), because = m.at("because", 30);
  return (
    <BlueStage f={f} dof={0.15} overlay={<IllTag />}>
      <Camera3D keys={camKeys(p, { ...STA,
        wall: { look: [STOMACH.splash[0] + 0.05, STOMACH.splash[1] - 0.05, STOMACH.splash[2]], dir: [0.18, 0.12, 1], d: 1.7 },
        bag: { look: [0.02, -0.04, -0.05], dir: [0.16, 0.14, 1], d: 2.5 } },
        [{ sec: 0, size: "medium", on: "wall" }, { at: "because", size: "medium", on: "bag" }])} seed="loop" drift={0.004} />
      <Focus at={STOMACH.splash} range={1.2} />
      <GlassStomach f={f} hit={[because]} open={1} churn={1} acid={1} splash={because - 2} lit={0.25 + 0.4 * k01(f, nw, 10) * (1 - k01(f, because, 10)) + 0.2 * pulse(f, nw + 4, 10)} food={0.1} />
    </BlueStage>
  );
};
export default Loop;
