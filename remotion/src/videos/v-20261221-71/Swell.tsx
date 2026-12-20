// Swell: "और एक दूसरी पट्टी, जो पानी छूते ही फूल जाती है।"
// Looking straight down into the clamped joint, cut through: the black rubber squashed in the gap, the clay behind;
// "दूसरी": a bright yellow second strip lights in its groove inboard of the black one; "पानी": blue beads seep past
// the black strip and touch it; "फूल": the yellow strip swells (a bounce as it lands) and fills the gap.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { JointBlocks } from "../../three/daylight/metro";
import { Punch } from "../../three/daylight/howrah";
import { Cam, camAt, k01, STRIP, Under } from "./props";

const Swell: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const doosri = m.at("दूसरी", 19);
  const pani = m.at("पानी", 52);
  const phool = m.at("फूल", 75);
  const pose = camAt(f, [
    { at: 0, pos: [0.5, 2.1, 1.0], look: [0, 1.0, -0.3], fov: 40 },
    { at: 1, pos: [0.08, 1.95, 0.42], look: [0, 1.08, -0.2], fov: 38 },
  ], Math.max(30, doosri + 10));
  const gap = 0.07;
  // the swell eases in on "फूल"; the punch after it gives the settle
  const swell = k01(f, phool, 14);
  return (
    <Under f={f} look={pose.look}>
      <Cam pose={pose} />
      <pointLight position={[0.2, 2.4, 0.8]} intensity={12} distance={10} color="#ffe6c0" />
      <Punch f={f} hit={phool + 8} at={[0, 1, -0.1]} amt={0.03}>
        <JointBlocks f={f} gap={gap} swell={swell} swellFill={1} bolt={1} wet={1} through={0.3 + 0.7 * k01(f, pani, 12)} beadsBack={0.25 * k01(f, phool + 6, 16)}
          litStrip={k01(f, doosri, 10)} stripColor={STRIP} beadScale={1.5} beadColor="#3fb2ff" clayAlpha={0.55} litGasket={0.15} />
      </Punch>
    </Under>
  );
};
export default Swell;
