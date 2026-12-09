// Loop: "So next time you grip the wheel, remember what's waiting inside."
// The driver's seat in the dark (medium on the wheel, as the first frame). "next": a new wheel, cover shut; "grip":
// the hands close on the rim; "wheel": its label; "remember" (orbit): the camera turns toward the hub; "waiting": the
// cover turns to glass; "inside": the folded bag and the can show.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { BAG, Camera3D, Label3D, Stage3D, SteeringWheel, TECH } from "../../three/index";
import { BACK, camKeys, Dash, Driver, k01 } from "./props";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const next = m.at("next", 4);
  const grip = m.at("grip", 16);
  const wheel = m.at("wheel", 28);
  const waiting = m.at("waiting", 50);
  const inside = m.at("inside", 60);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={BACK} floor={false} bloom={1.1} dof={0} blur={1} shadowBox={5}>
        <Camera3D keys={camKeys(p, m.at)} drift={0.12} seed="v0922-loop" />
        <Dash drive={f * 0.12} f={f} />
        <SteeringWheel f={f} hit={[next, inside]} ghost={k01(f, waiting, 10)} spark={f >= inside ? 0.3 : 0} />
        <Driver grip={0.3 + 0.7 * k01(f, grip, 10)} />
        <Label3D at={[0.9, BAG.wheel[1] - 0.3, -0.1]} offset={[0.5, -0.6, 0.3]} text="steering wheel" start={wheel} end={waiting} px={58} color={TECH.white} />
      </Stage3D>
    </Freeze>
  );
};
export default Loop;
