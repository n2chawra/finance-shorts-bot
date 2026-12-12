// Inside: "पर तार धातु का है, और ठंड में धातु सिकुड़ती है।"
// The conductor cut open against the evening sky: "तार": the outer layer of strands peels back; "धातु": the strands
// glint; "ठंड": frost creeps over them as the light turns blue; "सिकुड़ती": the bundle draws in and the cut end pulls back.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Punch } from "../../three/daylight/howrah";
import { Conductor } from "../../three/daylight/powerline";
import { camAt, Cut, k01 } from "./props";

const Inside: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const wire = m.at("तार", 2);
  const metal = m.at("धातु", 16);
  const cold = m.at("ठंड", 34);
  const shrink = m.at("सिकुड़ती", 50);
  const pose = camAt(f, [
    { at: 0, pos: [1.3, 0.35, 1.1], look: [0.3, 0, 0], fov: 34 },
    { at: cold, pos: [0.95, 0.18, 0.5], look: [0.6, 0, 0], fov: 32 },
    { at: shrink, pos: [0.6, 0.45, 1.3], look: [0.2, 0, 0], fov: 34 },
  ], 16);
  const glint = Math.max(0, 1 - Math.abs(f - metal - 8) / 10);
  return (
    <Cut f={f} pose={pose} cold={k01(f, cold, 18)}>
      <Punch f={f} hit={shrink} at={[0.8, 0, 0]} amt={0.05}>
        <group rotation-y={-0.25}>
          <Conductor peel={k01(f, wire, 14)} glint={glint} frost={k01(f, cold, 20)} shrink={k01(f, shrink, 18)} />
        </group>
      </Punch>
    </Cut>
  );
};
export default Inside;
