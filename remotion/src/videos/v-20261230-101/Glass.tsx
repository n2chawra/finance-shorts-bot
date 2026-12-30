// Glass: "Because the skin over its belly was the wall of the fuel tank, and cold, its panels shrank apart, gaps that
// would open again in the sky."
// The same parked jet: on "skin" the belly skin clears like glass from the middle outward; on "wall" the fuel inside lights
// orange right against the panels; on "cold" frost-blue light washes over them and the camera goes close on the forward
// seam; on "shrank" its two panel edges pull apart, lit orange by the fuel, and a drop swells out; on "sky" the camera
// glides back out to the whole belly as every joint down it opens the same way (animator, round 1).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import type { WordCam } from "../../three/index";
import { motion } from "../../flat/kit";
import { Camera3D, Focus } from "../../three/index";
import { BBR } from "../../three/daylight/blackbirdramp";
import { BB } from "../../three/Blackbird";
import { camKeys, Jet, k01, onRamp, RAMP, RampStage, S, slow } from "./props";

/** the animator's camera (round 1), the same as params.camera */
const CAMS: WordCam[] = [{ sec: 0, size: "medium", on: "belly2" }, { at: "cold", size: "close", on: "belly2" }, { at: "gaps", size: "medium", on: "belly2" }];

const Glass: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const skin = m.at("skin", 6);
  const belly = m.at("belly", 18);
  const open = m.at("open", 96);
  const wall = m.at("wall", 30);
  const cold = m.at("cold", 50);
  const shrank = m.at("shrank", 66);
  const gaps = m.at("gaps", 84);
  const see = 0.45 * k01(f, skin, 10) + 0.55 * k01(f, belly, 14);
  const lit = 0.3 + 0.7 * k01(f, wall, 12);
  const frost = k01(f, cold, 14) * (1 - 0.6 * k01(f, shrank + 40, 30));
  return (
    <RampStage f={f}>
      <Camera3D keys={slow(camKeys(p, RAMP, CAMS), 36)} seed="v101-glass" />
      <Focus at={onRamp([BBR.seams[0]![0], -0.3, BBR.seams[0]![2]])} range={12} />
      <Jet f={f + 160} at={[0, onRamp([0, 0, 0])[1], 0]} gear see={see} wall={k01(f, wall - 4, 14)} lit={lit} cold={frost} drips={0.5 + 0.5 * k01(f, shrank, 10)} puddle={0.76} hit={[wall, shrank]} />
      {/* "cold": a frost-blue sheen over the belly skin, fading as the gaps open */}
      {frost > 0.02 && (
        <mesh position={onRamp([(BBR.tank[0] + BBR.tank[1]) / 2, 0.05, 0])} rotation-z={Math.PI / 2}>
          <cylinderGeometry args={[(BB.r + 0.03) * S, (BB.r * 0.92 + 0.03) * S, (BBR.tank[1] - BBR.tank[0]) * S, 40, 1, true]} />
          <meshBasicMaterial color="#a9d2ff" transparent opacity={0.3 * frost} depthWrite={false} />
        </mesh>
      )}
      {/* the panel joints round the tank, each a crack lit orange by the fuel behind it: on "shrank" the panels pull apart
          (two glowing edges sliding away from each other, the drop swelling out between), on "gaps" every joint down the
          body opens the same way, front to back */}
      {f > shrank - 4 && BBR.seams.slice(0, 5).map((q, i) => {
        const k = i === 0 ? k01(f, shrank, 20) : k01(f, gaps + i * 4, 14);
        if (k < 0.01) return null;
        const w = (0.004 + 0.03 * k + 0.012 * k01(f, open, 14)) * S;
        return (
          <group key={i} position={onRamp([q[0], 0.05, 0])}>
            {[1, -1].map((sg) => (
              <mesh key={sg} position={[sg * w, 0, 0]} rotation={[0, Math.PI / 2, Math.PI]}>
                <torusGeometry args={[(BB.r + 0.014) * S, 0.005 * S * (0.5 + 0.5 * k), 6, 40, Math.PI]} />
                <meshBasicMaterial color="#ff7a1a" toneMapped={false} transparent opacity={0.95 * k} />
              </mesh>
            ))}
          </group>
        );
      })}
    </RampStage>
  );
};
export default Glass;
