// Hook: "Put Russia on a pin at Moscow and it crashes."
// Russia as a plate in its flag already on its pin under Moscow's star over the dim map of Russia; it is let go on
// "Put", the sim tips it east, the camera pushes in and its edge slams down on "crashes" as the gold ring shows its
// balance point far to the east.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Backdrop, Bench, Scene, trackOf } from "./props";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const track = trackOf(p);
  if (!track) return null;
  const pin = m.at("pin", 10), cr = m.at("crashes", 40);
  const zoom = 1.05 + 0.15 * m.lerp([cr - 4, cr + 10], [0, 1]);
  return (
    <Scene p={p} zoom={zoom}>
      <Backdrop name="Russia" scale={700} o={0.55} colors={{ "Russia": { fill: "#0039a6", k: 1, flag: "Russia" } }} />
      <Bench m={m} track={track} c={{ name: "Russia", drop: -10, tipAt: pin - 6, com: cr }} hit={m.at("moscow", 20)} />
    </Scene>
  );
};
export default Hook;
