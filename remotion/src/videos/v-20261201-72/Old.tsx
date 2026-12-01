// Old: "फ़ाउंटेन पेन से धब्बे पड़ते थे, और लिखा फैल जाता था।"
// Frame 0 (medium): on an old editor's desk a fountain pen with a gold nib writes a line on a sheet; "धब्बे" (close):
// it stops and a fat blot swells under the nib; "लिखा": it writes on, the camera following the wet line; "फैल": a
// jacket sleeve slides across the wet line and smears it into a streak.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { camAt } from "../../three/daylight/rack";
import { Blot, FountainPen, InkBottle, InkLine, Letter, Sleeve } from "../../three/daylight/pen";
import { OldDesk, k01, drift } from "./props";

const X0 = -9;
const Old: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const dhabbe = m.at("धब्बे", 24);
  const likha = m.at("लिखा", 50);
  const phail = m.at("फैल", 70);
  const v = 0.16;
  const px = X0 + v * Math.min(f, dhabbe) + v * Math.max(0, f - likha);
  const bx = X0 + v * dhabbe;
  const blot = k01(f, dhabbe, 14);
  const sweep = k01(f, phail - 4, 16);
  const smear = k01(f, phail + 2, 14);
  const lift = k01(f, phail - 8, 8);
  const pose = drift(camAt(f, [
    { at: 0, pos: [-3, 18, 28], look: [-3, 1, 1], fov: 36 },
    { at: dhabbe, pos: [bx + 3, 6.5, 12], look: [bx, 0.6, 0.5], fov: 34 },
    { at: likha, pos: [px + 2, 9, 16], look: [px - 1, 0.6, 0.5], fov: 34 },
    { at: phail, pos: [0, 13, 24], look: [-2, 1, 1], fov: 36 },
  ], 16), f);
  return (
    <Freeze frame={f}>
      <OldDesk pose={pose}>
        <Letter at={[-2, 0, 6]} />
        <InkBottle at={[-20, 0, -8]} />
        <InkLine from={[X0, 0.04, 0]} len={px - X0} w={0.14} wet smear={smear} />
        <Blot at={[bx, 0.03, 0]} k={blot} />
        <group position={[px, lift * 4, 0]} rotation-y={-0.4} rotation-z={-0.5}>
          <FountainPen />
        </group>
        <Sleeve at={[2 + (1 - sweep) * 40, 0, 2.5]} yaw={-0.15} />
      </OldDesk>
    </Freeze>
  );
};
export default Old;
