// Blink: "The whole bag is full faster than you blink."
// The driver's seat side-on (medium). "whole": the bag swells to full; "bag": it settles round; "full": the driver is
// thrown forward; "faster": the eyes start to close; "blink" (close on the face): they shut as the head comes in.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { AirbagBag, Camera3D, Stage3D, SteeringWheel } from "../../three/index";
import { BACK, camKeys, Dash, Driver, k01 } from "./props";

const Blink: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const whole = m.at("whole", 4);
  const bag = m.at("bag", 12);
  const full = m.at("full", 22);
  const faster = m.at("faster", 30);
  const blink = m.at("blink", 44);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={BACK} floor={false} bloom={1} dof={0} blur={1} shadowBox={5}>
        <Camera3D keys={camKeys(p, m.at)} drift={0.12} seed="v0922-blink" />
        <Dash f={f} />
        <SteeringWheel f={f} hit={[whole]} open={1} folded={0} />
        <AirbagBag fill={0.75 + 0.25 * k01(f, whole, 8) + 0.03 * m.pulse(bag + 4, 6)} />
        <Driver lean={0.35 * k01(f, full, 18)} eyes={1 - 0.5 * k01(f, faster, 10) - 0.5 * k01(f, blink, 6)} grip={1} />
      </Stage3D>
    </Freeze>
  );
};
export default Blink;
