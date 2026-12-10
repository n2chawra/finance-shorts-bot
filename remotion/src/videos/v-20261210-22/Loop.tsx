// Loop: "Then the next passenger presses the button, and a Boeing jet's toilet flushes again."
// Back in the lavatory (medium). "next": the light comes on; "passenger": the lid lowers; "presses": the button presses
// in; "button" (close on the bowl): it lights; "toilet": the rinse ring runs; "again": the valve snaps open.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Stage3D } from "../../three/index";
import { camKeys, k01, PlaneSet, T } from "./props";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const next = m.at("next", 4);
  const passenger = m.at("passenger", 14);
  const presses = m.at("presses", 28);
  const button = m.at("button", 36);
  const boeing = m.at("boeing", 46);
  const toilet = m.at("toilet", 52);
  const flushes = m.at("flushes", 58);
  const again = m.at("again", 64);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop="void" floor={false} bloom={1} dof={1} blur={1} light={0.55}>
        <Camera3D keys={camKeys(p, m.at)} seed="v1022-loop" />
        <Focus at={[T[0], 0.4, T[2]]} range={2} />
        <pointLight position={[T[0], 2.0, 0.6]} intensity={0.6 + 1.4 * k01(f, next, 6)} distance={6} color="#fff3dc" />
        <PlaneSet f={f} hit={[presses, again]} lid={0.3 + 0.7 * k01(f, passenger, 10)} press={k01(f, presses, 4) * (1 - k01(f, presses + 10, 6))}
          panelLit={f >= button ? 0.8 : 0} rinse={f >= flushes ? (f - flushes) / 30 : 0} lights={f >= boeing ? 0.9 : 0.6} valve={f >= again ? 1 : 0} waste={k01(f, again, 6)} valveLit={f >= again ? 0.8 : f >= toilet ? 0.5 : 0} />
      </Stage3D>
    </Freeze>
  );
};
export default Loop;
