// Shared bits for v-20261201-21 (the Dyson brushless motor): the backdrop, an eased 0..1 cue and the old motor's
// workbench.
import React from "react";
import { Easing } from "remotion";
import { Block, cue } from "../../three/index";

export const BACK = { top: "#10152a", bottom: "#030409", glow: "rgba(120,140,255,0.10)" };
export const k01 = (f: number, a: number, d: number, e = Easing.inOut(Easing.cubic)) => cue(f, a, Math.max(1, d), e);
/** The old motor's spin: slow enough that the ring's segments read. */
export const OLD_SPIN = 0.16;

export const Bench: React.FC<{ y?: number }> = ({ y = -1.25 }) => (
  <group>
    <Block size={[8, 0.25, 4.5]} preset="clay" color="#3b3027" position={[-0.5, y, 0]} />
    <Block size={[0.4, 0.9, 0.9]} preset="brushed" color="#3d434d" position={[0.9, y + 0.55, 0]} />
    <Block size={[0.4, 0.9, 0.9]} preset="brushed" color="#3d434d" position={[-0.9, y + 0.55, 0]} />
  </group>
);

/** The shared look of this video (the default export the code check asks of a props file). */
export default { BACK, OLD_SPIN };
