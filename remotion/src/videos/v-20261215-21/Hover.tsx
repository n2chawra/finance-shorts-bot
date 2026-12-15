// Hover: "Over your house, it stops {fact5} feet up, and just hangs there."
// Close on the drone high over the roof (close on "top"): "Over": it glides in and slows to a stop; "house": the
// windows light; "stops": a height line pops up from the ground to the drone with the height card near its top;
// "feet" (medium on "side"): the camera pulls out to the whole house and the drone far above; "hangs": it holds still,
// rotors spinning, its nav lights blinking.
import React from "react";
import { Easing, Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, DimensionCallout, Focus, TECH, ZipDrone, type CamAnchor } from "../../three/index";
import { camKeys, DRONE, IllTag, k01, pulse, Street } from "./props";

type Params = { fig?: { height?: string } };

const Hover: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const over = m.at("over", 2);
  const house = m.at("house", 12);
  const stops = m.at("stops", 24);
  const feet = m.at("feet", 44);
  const hangs = m.at("hangs", 60);
  // already gliding in at frame 0, it brakes (eased out) to a stop right over the roof on "stops"
  const x = DRONE[0] - 3.6 * (1 - k01(f, over - 8, Math.max(14, stops - over + 8), Easing.out(Easing.cubic)));
  const bob = 0.12 * Math.sin(f / 21) * (1 - 0.6 * k01(f, hangs, 10));
  const A: Record<string, CamAnchor> = {
    top: { look: [-0.5, DRONE[1] - 2.6, DRONE[2]], dir: [0.45, 0.55, 1], d: 30 },
    side: { look: [0, 9.3, 3], dir: [0.35, 0.12, 1], d: 25.5 },
  };
  const rx = -1.5;
  return (
    <Freeze frame={f}>
      <Street f={f} lights={0.3 + 0.7 * k01(f, house, 10)} overlay={<IllTag />}>
        <Camera3D keys={camKeys(p, m.at, A)} seed="v1521-hover" />
        <Focus at={[0, 10, 3]} range={14} />
        <group position={[x, DRONE[1] + bob, DRONE[2]]} rotation-z={0.12 * (1 - k01(f, stops, 12))}>
          <ZipDrone f={f} hit={[stops, hangs]} lift={1} push={1 - k01(f, stops, 14)} docked={1} lit={pulse(f, hangs + 4, 14)} />
        </group>
        {fig.height && <DimensionCallout a={[rx, 0.05, 6]} b={[rx, DRONE[1], 6]} at={stops} text={fig.height} sub="feet up" offset={[0.5, -1.5, 0.6]} color={TECH.cyan} px={96} arrow={0.6} />}
      </Street>
    </Freeze>
  );
};
export default Hover;
