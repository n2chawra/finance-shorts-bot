// Soft: "Its back has holes. As your head sinks in, gas rushes out, so the bag is already going soft."
// Behind the bag (close on a vent). "holes": the two holes light, labelled; "head" (medium, side): the head moves
// in; "sinks": the bag dents; "rushes": gas puffs out of the holes; "bag": it sags; "already": the head slows and
// stops; "soft": the bag hangs soft.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { AirbagBag, Camera3D, Label3D, Stage3D, SteeringWheel, TECH } from "../../three/index";
import { BACK, camKeys, Dash, Driver, k01 } from "./props";

const Soft: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const holes = m.at("holes", 8);
  const head = m.at("head", 24);
  const sinks = m.at("sinks", 34);
  const rushes = m.at("rushes", 48);
  const bag = m.at("bag", 64);
  const already = m.at("already", 74);
  const soft = m.at("soft", 90);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={BACK} floor={false} bloom={1.1} dof={0} blur={1} shadowBox={5}>
        <Camera3D keys={camKeys(p, m.at)} drift={0.12} seed="v0922-soft" />
        <Dash f={f} />
        <SteeringWheel f={f} hit={[rushes]} open={1} folded={0} />
        <AirbagBag fill={1} press={k01(f, sinks, 14)} soft={0.4 * k01(f, rushes, 20) + 0.6 * k01(f, bag, 24)} vent={f >= rushes ? 1 - 0.6 * k01(f, soft, 20) : 0} ventLit={f >= holes ? 1 : 0} f={f} />
        <Driver lean={0.25 + 0.45 * k01(f, head, 20) + 0.2 * k01(f, bag, 20) * (1 - k01(f, already, 10) * 0.5)} eyes={0.1} grip={1} />
        <Label3D at={[0.62, 2.35, 0.3]} offset={[0.5, 0.6, -0.2]} text="vent holes" start={holes} end={head + 10} px={60} color={TECH.amber} />
        <Label3D at={[0.4, 2.0, 0.8]} offset={[0.5, -0.7, 0.3]} text="going soft" start={already} px={60} color={TECH.lime} />
      </Stage3D>
    </Freeze>
  );
};
export default Soft;
