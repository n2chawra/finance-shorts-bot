// Hook: "New US cars hide a small charge in the wheel."
// The driver's seat in the dark (medium on the wheel). "small": the hub cover turns to glass; "charge" (close on the
// hub): the inflator's core flashes; "US": the hands settle on the rim; "steering": the wheel's label; "wheel": the
// folded bag's pleats lift and settle.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { BAG, Camera3D, Label3D, Stage3D, SteeringWheel, TECH } from "../../three/index";
import { BACK, camKeys, Dash, Driver, k01 } from "./props";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const small = m.at("hide", 10);
  const pleat = small + 8;
  const charge = m.at("charge", 14);
  const us = m.at("us", 2);
  const steer = m.at("wheel", 50);
  const wheel = pleat;
  const flash = f >= charge ? 0.4 + 0.6 * Math.max(0, Math.sin((f - charge) * 0.5)) : 0.15 * (1 + Math.sin(f * 0.4));
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={BACK} floor={false} bloom={1.1} dof={0} blur={1} shadowBox={5}>
        <Camera3D keys={camKeys(p, m.at)} drift={0.12} seed="v0922-hook" />
        <Dash drive={f * 0.12} f={f} />
        <SteeringWheel f={f} hit={[charge, wheel]} ghost={k01(f, small, 10)} spark={flash} folded={1 + 0.15 * m.pulse(wheel + 6, 8)} />
        <Driver grip={0.4 + 0.6 * k01(f, us, 12)} />
        <Label3D at={[0, BAG.wheel[1] + 0.05, 0.1]} offset={[0.45, 0.6, 0.3]} text="charge" start={charge} end={steer} px={60} color={TECH.amber} />
        <Label3D at={[0.9, BAG.wheel[1] - 0.3, -0.1]} offset={[0.5, -0.6, 0.3]} text="steering wheel" start={steer} px={58} color={TECH.white} />
      </Stage3D>
    </Freeze>
  );
};
export default Hook;
