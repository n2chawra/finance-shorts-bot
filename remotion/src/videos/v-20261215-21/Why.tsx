// Why: "Why not come down? That keeps its spinning rotors high above your yard."
// The front lawn, looking up past the roof at the drone (medium on "lawn"). "Why": a ghost drone starts sinking;
// "come": it drops to just over the roof and the tree beside it shakes in the wash; "down": it hangs low over the
// lawn; "keeps": the ghost lifts away and fades into the real drone; "rotors" (close): the four lift rotors light;
// "yard" (wide): back down to the quiet lawn, the drone a small shape high above.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, WindStreaks, ZipDrone, type CamAnchor } from "../../three/index";
import { camKeys, DRONE, IllTag, k01, pulse, Street } from "./props";

const Why: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const why = m.at("why", 2);
  const come = m.at("come", 10);
  const down = m.at("down", 16);
  const keeps = m.at("keeps", 30);
  const rotors = m.at("rotors", 44);
  const yard = m.at("yard", 60);
  const low = 9.6;
  // the ghost sinks (eased: it starts slow, then settles low over the roof) and climbs back on "keeps"
  const gy = DRONE[1] - (DRONE[1] - low) * k01(f, why, Math.max(14, down - why + 6)) + (DRONE[1] - low) * k01(f, keeps, 22);
  const ghost = f < keeps + 22 ? 1 : 0;
  const wash = k01(f, come, 8) * (1 - k01(f, keeps, 14));
  const A: Record<string, CamAnchor> = {
    lawn: { look: [0.3, 10.6, 3], dir: [0.45, 0.25, 1], d: 22 },
    rotors: { look: [DRONE[0], DRONE[1] + 0.1, DRONE[2]], dir: [0.4, 0.4, 1], d: 17 },
    lawnWide: { look: [0.3, 9.3, 3], dir: [0.5, 0.3, 1], d: 12.5 },
  };
  return (
    <Freeze frame={f}>
      <Street f={f} lights={0.8} overlay={<IllTag />}>
        <Camera3D keys={camKeys(p, m.at, A)} seed="v1521-why" />
        <Focus at={[0, 11, 3]} range={14} />
        <group position={DRONE}><ZipDrone f={f} hit={[rotors]} lift={1} docked={1} lit={pulse(f, rotors + 6, 18)} /></group>
        {ghost > 0 && (
          <group position={[DRONE[0], gy, DRONE[2]]} scale={1.0}>
            <ZipDrone f={f} hit={come} lift={1} ghost={1 - k01(f, keeps + 8, 14)} />
          </group>
        )}
        <WindStreaks at={[0, low - 1.6, 4]} t={f} k={wash} size={[9, 3, 6]} n={30} seed="wash" />
      </Street>
    </Freeze>
  );
};
export default Why;
