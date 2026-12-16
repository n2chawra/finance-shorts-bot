// Base: "तो पहली परत, पसीने को त्वचा से दूर खींचती है।"
// A giant cut-open arm (mitten at its far end) at the post: "पहली": a thin blue base layer slides on round the skin;
// "पसीने": push in as sweat beads rise on the skin, held on "त्वचा"; "खींचती": ease back as the beads are pulled out.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Sleeve } from "../../three/daylight/siachen";
import { flowCam, k01, MID, SLEEVE_AT, threeQ, World } from "./props";

const Base: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const first = m.at("पहली", 12);
  const sweat = m.at("पसीने", 27);
  const pull = m.at("खींचती", 68);
  const [x, y, z] = SLEEVE_AT;
  // three-quarter on the giant arm (the mitten at its far end) as the blue base layer slides on; one push in on
  // "पसीने" to the top of the cut where the sweat beads rise, held through "त्वचा"; on "खींचती" an ease back so the
  // whole cut face shows the beads drawn out all round
  const pose = flowCam(f, [
    threeQ(x, y, z),
    { at: sweat - 6, pos: [x + 0.95, y + 0.85, z + 2.7], look: [x + 0.05, y + 0.25, z], fov: 40, glide: 44 },
    { at: pull - 6, ...MID(x, y, z), glide: 44 },
  ]);
  return (
    <World f={f} pose={pose} focus={[x, y, z]} wind={0.45}>
      <group position={SLEEVE_AT}>
        <Sleeve t={f} base={k01(f, first, 22)} fleece={0} shell={0} sweat={k01(f, sweat, 16)} wick={k01(f, pull, 26)} hit={k01(f, first, 10)} hand />
      </group>
    </World>
  );
};
export default Base;
