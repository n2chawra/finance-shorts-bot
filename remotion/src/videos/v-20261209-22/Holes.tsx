// Holes: "But a full, tight bag would push back hard. So why doesn't it hurt?"
// The driver's seat side-on (medium). "tight": the bag puffs up tight; "push": the head bounces back off it; "hard":
// a red cross lands on the bag; "why" (medium, behind the bag): the camera swings round; "hurt": the head comes in again.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { AirbagBag, BAG, Camera3D, Label3D, Stage3D, SteeringWheel } from "../../three/index";
import { BACK, camKeys, Dash, Driver, k01 } from "./props";

const Holes: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const tight = m.at("tight", 10);
  const push = m.at("push", 22);
  const hard = m.at("hard", 34);
  const why = m.at("why", 56);
  const hurt = m.at("hurt", 70);
  const bounce = k01(f, push, 6) * (1 - k01(f, push + 8, 10));
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={BACK} floor={false} bloom={1} dof={0} blur={1} shadowBox={5}>
        <Camera3D keys={camKeys(p, m.at)} drift={0.12} seed="v0922-holes" />
        <Dash f={f} />
        <SteeringWheel f={f} hit={[push]} open={1} folded={0} />
        <AirbagBag fill={1 + 0.06 * k01(f, tight, 8)} press={0.6 * m.pulse(push + 3, 6)} />
        <Driver lean={0.35 * (1 - bounce) * (1 - k01(f, hard, 10)) + 0.25 * k01(f, hurt, 14)} back={1.1 * bounce} eyes={0.5} grip={1} />
        <Label3D at={[0, BAG.wheel[1] + 0.3, 1.2]} offset={[0.3, 0.6, 0.3]} text="✕  too hard" start={hard} end={why} px={64} color="#ff4d5a" />
      </Stage3D>
    </Freeze>
  );
};
export default Holes;
