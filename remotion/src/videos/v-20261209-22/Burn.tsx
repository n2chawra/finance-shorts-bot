// Burn: "It fires the charge, which burns a propellant into a rush of gas."
// Inside the hub (close). "fires": the signal arrives down the column; "charge": the igniter flashes white; "burns":
// the flash spreads through the can; "propellant": its label; "rush" (close from the side): gas spills out of the can;
// "gas": it fills the hub under the folded bag.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { BAG, Camera3D, GlowLine, Label3D, Stage3D, SteeringWheel, TECH } from "../../three/index";
import { BACK, camKeys, Dash, k01 } from "./props";

const Burn: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fires = m.at("fires", 4);
  const charge = m.at("charge", 16);
  const burns = m.at("burns", 28);
  const prop = m.at("propellant", 38);
  const rush = m.at("rush", 56);
  const gas = m.at("gas", 66);
  const [wx, wy, wz] = BAG.wheel;
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={BACK} floor={false} bloom={1.2} dof={0} blur={1} shadowBox={4}>
        <Camera3D keys={camKeys(p, m.at)} drift={0.12} seed="v0922-burn" />
        <Dash f={f} />
        <SteeringWheel f={f} hit={[charge, rush]} ghost={1} spark={f >= charge ? (f < burns ? 1 : 0.6) : 0} gas={0.25 * k01(f, burns, 10) + 0.75 * k01(f, rush, 14)} folded={1 + 0.4 * k01(f, gas, 12)} />
        <GlowLine points={[[wx, wy - 0.25, wz - 1.6], [wx, wy - 0.12, wz - 0.9], [wx, wy - 0.02, wz - 0.25]]} color={TECH.amber} width={6} k={k01(f, fires, 10)} opacity={f > charge + 10 ? 0.4 : 1} />
        <Label3D at={[wx, wy, wz]} offset={[0.5, 0.55, 0.3]} text="igniter" start={charge} end={prop} px={58} color="#fff1b0" />
        <Label3D at={[wx + 0.15, wy - 0.1, wz]} offset={[0.45, -0.55, 0.3]} text="propellant" sub="burns into gas" start={prop} px={58} color={TECH.amber} />
      </Stage3D>
    </Freeze>
  );
};
export default Burn;
