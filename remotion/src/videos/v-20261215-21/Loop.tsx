// Loop: "Droid on a line or a drone on your lawn: which would you trust with your order?"
// Back over the street at dusk (medium on "hero"). "Droid": the droid climbs its line to the drone; "drone": a ghost
// drone appears on the front lawn; "lawn" (wide): it lights, rotors still; "trust": it fades and the droid reaches
// the belly; "order" (medium): the droid drops away again on its line, as in the first frame.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, ZipDrone, type CamAnchor } from "../../three/index";
import { camKeys, IllTag, k01, pulse, Rig, Street } from "./props";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const droid = m.at("droid", 2);
  const line = m.at("line", 8);
  const drone = m.at("drone", 14);
  const which = m.at("which", 30);
  const lawn = m.at("lawn", 24);
  const trust = m.at("trust", 36);
  const order = trust;
  const len = 7 - 6.6 * k01(f, droid, Math.max(14, trust - droid - 4)) + 1.6 * k01(f, order + 6, Math.max(12, m.end - order - 6));
  const ghost = k01(f, drone, 8) * (1 - k01(f, trust, 12));
  const A: Record<string, CamAnchor> = {
    hero: { look: [0.2, 13.0, 3], dir: [0.55, 0.42, 1], d: 12.5 },
    street: { look: [1.5, 9.2, 5], dir: [0.55, 0.7, 1], d: 14 },
  };
  return (
    <Freeze frame={f}>
      <Street f={f} lights={0.6} overlay={<IllTag />}>
        <Camera3D keys={camKeys(p, m.at, A)} seed="v1521-loop" />
        <Focus at={[0, 15, 3]} range={12} />
        <Rig f={f} len={len} sway={0.3} hit={[droid, order]} lineLit={pulse(f, line + 6, 16)} winchLit={k01(f, which, 6) * (1 - k01(f, order + 10, 10))} />
        {ghost > 0.02 && <group position={[3.4, 0.55, 5.4]}><ZipDrone f={0} hit={lawn} lift={0} ghost={ghost * (0.75 + 0.25 * k01(f, lawn, 8))} /></group>}
      </Street>
    </Freeze>
  );
};
export default Loop;
