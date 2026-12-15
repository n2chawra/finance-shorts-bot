// Payoff: "It slides sideways onto the doormat, sets your bag down, and rides the line back up."
// The front step, the droid off to one side above it (medium on "step"). "slides": its side fan pushes and it slides
// across; "sideways": it drifts over the doormat, the line leaning; "doormat": it lands with a bump, the mat's ring
// lights; "bag" (close on the mat): its belly door opens and the bag drops onto the mat; "rides" (medium, higher): the
// line pulls taut and it lifts off; "up": it rises away, the bag left on the mat.
import React from "react";
import { Easing, Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, ParcelBag, type CamAnchor } from "../../three/index";
import { camKeys, DRONE, IllTag, k01, MAT, pulse, Rig, Street } from "./props";

const LAND = DRONE[1] - 0.36 - (MAT[1] + 0.82);

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const slides = m.at("slides", 2);
  const sideways = m.at("sideways", 10);
  const doormat = m.at("doormat", 22);
  const bag = m.at("bag", 34);
  const rides = m.at("rides", 52);
  const up = m.at("up", 66);
  const off = 1.5 * (1 - k01(f, slides, Math.max(14, doormat - slides), Easing.inOut(Easing.cubic)));
  const len = LAND - 2.2 * (1 - k01(f, sideways, Math.max(10, doormat - sideways + 2))) - 5.5 * k01(f, rides, Math.max(20, up - rides + 20));
  const door = k01(f, bag - 2, 8) * (1 - k01(f, rides, 10));
  const fall = k01(f, bag + 2, 8);
  const A: Record<string, CamAnchor> = {
    step: { look: [0.6, 2.2, 3.2], dir: [0.55, 0.3, 1], d: 9 },
    mat: { look: [0, 0.8, 3.2], dir: [0.5, 0.35, 1], d: 7 },
    stepHigh: { look: [0, 3.4, 3.2], dir: [0.5, 0.25, 1], d: 11 },
  };
  return (
    <Freeze frame={f}>
      <Street f={f} lights={1} matLit={k01(f, doormat, 6) * (1 - k01(f, up, 14))} matHit={doormat} overlay={<IllTag />} dof={0.3}>
        <Camera3D keys={camKeys(p, m.at, A)} seed="v1521-payoff" />
        <Focus at={[0, 1, 3.2]} range={4} />
        <Rig f={f} len={len} off={[off, 0, 0]} sway={0} hit={[doormat, rides]} fans={1.4} thrust={f < doormat ? -k01(f, slides, 6) : 0} door={door} bag={fall > 0.05 ? 0 : 1} droidLit={pulse(f, slides + 4, 14)} lineLit={pulse(f, rides + 4, 16)} />
        {fall > 0.05 && <group position={[MAT[0], MAT[1] + 0.15 + 0.35 * (1 - fall), MAT[2]]}><ParcelBag s={1.25} /></group>}
      </Street>
    </Freeze>
  );
};
export default Payoff;
