// Share: "So tonight, when you eat dinner, the layer touching it will be only days old."
// The whole glass figure. "tonight": it breathes, the stomach glowing under the ribs. "dinner": a bite slides down the food
// pipe and the stomach swells. "layer": the camera pushes in, the lining lit fresh pink. "old": DAYS OLD writes on.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { BODY, Camera3D, Focus, Label3D, nervePoint, GUT, glow } from "../../three/index";
import { BlueStage, BODYA, BodyInside, camKeys, IllTag, k01 } from "./props";

const Share: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const tonight = m.at("tonight", 0), dinner = m.at("dinner", 30), wall = m.at("layer", 70), old = m.at("old", 110);
  const u = k01(f, dinner, 34);
  const bite = u > 0.01 && u < 0.99 ? nervePoint(GUT.esophagus, u) : null;
  return (
    <BlueStage f={f} overlay={<IllTag />} motes={[0, 1.1, 0]} spread={1.2}>
      <Camera3D keys={camKeys(p, BODYA, [{ sec: 0, size: "medium", on: "body" }, { at: "dinner", size: "medium", on: "torso" }, { at: "layer", size: "medium", on: "stomach" }])} seed="share" drift={0.003} />
      <Focus at={f < wall ? BODY.torso : BODY.stomach} range={0.6} />
      <BodyInside f={f} hit={[dinner + 30, wall]} k={1 - 0.4 * k01(f, wall, 16)} fill={0.3 + 0.5 * k01(f, dinner + 30, 16)} lit={0.3 + 0.6 * k01(f, wall, 14)} />
      {bite && <mesh position={bite} material={glow("#ffcf9a", 0.95)} userData={{ noClip: true }}><sphereGeometry args={[0.016, 14, 10]} /></mesh>}
      <Label3D at={[BODY.stomach[0], BODY.stomach[1] - 0.01, 0.04]} offset={[0.015, 0.06, 0.04]} text="DAYS OLD" start={old} px={62} color="#ffb4c2" dot={0.008} />
    </BlueStage>
  );
};
export default Share;
