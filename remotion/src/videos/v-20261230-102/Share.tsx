// Share: "So whoever in your family won't ride a helicopter can know its pilot trained for this exact landing."
// A back yard at dusk seen from the porch over a family on the lawn (their backs to us, the fence and the tree line
// beyond): on "family" they turn their faces up, one after another; on "helicopter" the camera tilts up with them as the
// R44 comes in over the trees from the left, side-on, rotor turning, and crosses slowly; on "pilot" the father points up at
// it and the child leans in; on "trained" its rotor flattens and it sinks a little, gliding down as if to practice; on
// "landing" the camera eases wider, the family still in the bottom of the frame, the helicopter flying on over the trees.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, type CamKey } from "../../three/index";
import { Visitor } from "../../three/daylight/blackbirdramp";
import { Heli, k01, lerp, spinAt, YardStage } from "./props";

const Share: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const family = m.at("family", 6);
  const helicopter = m.at("helicopter", 30);
  const pilot = m.at("pilot", 50);
  const trained = m.at("trained", 64);
  const landing = m.at("landing", 90);
  const end = Math.max(landing + 30, p.beat.frames ?? landing + 30);
  // the camera: medium on the family, tilts up to the sky on "helicopter", eases wider on "landing" (fov), never a jump
  const keys: CamKey[] = [
    { f: 0, pos: [2.4, 2.0, -3.2], look: [0, 2.3, 9], fov: 36 },
    { f: helicopter, pos: [2.4, 1.95, -3.25], look: [-0.2, 2.6, 9], fov: 36 },
    { f: helicopter + 26, pos: [2.6, 1.75, -3.6], look: [-1, 8.5, 40], fov: 40 },
    { f: landing, pos: [2.65, 1.75, -3.65], look: [0, 8.6, 40], fov: 40 },
    { f: landing + 28, pos: [2.8, 1.85, -3.3], look: [1.0, 8.0, 40], fov: 46 },
  ];
  // the helicopter comes in from the left over the trees and crosses slowly, side-on, dipping on "trained"
  const u = k01(f, helicopter - 18, end - (helicopter - 18), (x) => x);
  const hx = lerp(-21, 9, 1 - Math.pow(1 - u, 1.6));
  const hy = 18.5 - 2.2 * k01(f, trained, 22) + 0.6 * k01(f, landing, 30);
  const turn = Math.max(-0.45, Math.min(0.45, (hx / 20) * 0.45)) * k01(f, helicopter - 10, 20);
  const people: [number, number, string, boolean][] = [[-1.5, 8.2, "#5a6e8c", false], [0.2, 7.6, "#d0a030", true], [1.6, 8.4, "#8c5a5a", false]];
  return (
    <YardStage f={f}>
      <Camera3D keys={keys} seed="v102-share" />
      <Focus at={[0, 2, 8]} range={40} />
      {/* the family on the lawn, backs to the porch: they look up one after another and follow it across */}
      {people.map(([x, z, c, kid], i) => (
        <group key={i} position={[x, 0, z]} rotation-y={-Math.PI / 2 + turn * (0.8 + 0.1 * i)}>
          <group rotation-z={0.13 * k01(f, family + i * 4, 12)}>
            <Visitor coat={c} kid={kid} point={i === 2 ? k01(f, pilot, 10) * (1 - 0.3 * k01(f, landing + 10, 20)) : 0} />
          </group>
        </group>
      ))}
      {/* the tree line beyond the fence, under the helicopter's path */}
      {Array.from({ length: 14 }, (_, i) => <mesh key={`tl${i}`} position={[-45 + i * 7 + ((i * 37) % 5), 6 + (i % 3), 66 + ((i * 13) % 9)]} scale={[1, 0.9, 1]}><sphereGeometry args={[5 + (i % 3), 14, 10]} /><meshStandardMaterial color="#3e5b2d" roughness={1} /></mesh>)}
      <Heli f={f + 1200} at={[hx, hy, 45]} yaw={0} roll={0} nose={-0.08 - 0.08 * k01(f, trained, 12) * (1 - k01(f, landing, 20))} spin={spinAt(f + 1200)} blur={0.7}
        pitch={0.6 - 0.5 * k01(f, trained, 10) * (1 - 0.6 * k01(f, landing, 20))} hit={[helicopter, trained]} />
    </YardStage>
  );
};
export default Share;
