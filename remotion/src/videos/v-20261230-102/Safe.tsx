// Safe: "The skids touch the grass, and two people step out under slowing blades."
// On the field, the helicopter down: on "skids" they settle onto the grass with a little slide; on "grass" it flattens
// round them as the weight settles; on "people" the doors open and the pilot and a passenger climb down (wide); on "step"
// both walk clear, ducking; on "slowing" the blades slow and droop over them in the low evening light.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus } from "../../three/index";
import { Visitor } from "../../three/daylight/blackbirdramp";
import { GrassRing } from "../../three/daylight/r44";
import { A, camKeys, FieldStage, Heli, IllTag, k01, lerp } from "./props";

const Safe: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const skids = m.at("skids", 4);
  const grass = m.at("grass", 14);
  const people = m.at("people", 26);
  const step = m.at("step", 34);
  const slowing = m.at("slowing", 46);
  const settle = k01(f, skids - 6, 12);
  const slide = 0.6 * k01(f, skids, 14);
  const rate = lerp(0.6, 0.12, k01(f, slowing, 50));
  const spin = f * rate;
  const walk = k01(f, step, 40);
  return (
    <FieldStage f={f} alt={lerp(0.5, 0, settle)} overlay={<IllTag />}>
      <Camera3D keys={camKeys(p, A)} seed="v102-safe" />
      <Focus at={[0.8, 1, 1]} range={14} />
      <GrassRing f={f} k={0.5 * (1 - k01(f, slowing, 40)) + 0.3 * k01(f, grass, 10)} r={5} />
      <Heli f={f + 1000} at={[slide, 0, 0]} spin={spin} blur={0.6 * (1 - k01(f, slowing, 40))} droop={0.25 * k01(f, slowing, 50)} collective={0} pitch={0.2}
        doors={k01(f, people, 12)} crew={f < people + 6} hit={[skids, grass]} />
      {f >= people + 6 && (
        <>
          {/* they climb down out of the front doors and walk clear, heads ducked under the blades, then straighten */}
          <group position={[lerp(1.7, 4.6, walk), 0, lerp(1.15, 6.6, walk)]} rotation-y={-1.05}>
            <group rotation-z={-0.22 * (1 - k01(f, step + 26, 14))}><Visitor coat="#2f4a6e" walk={walk < 1 ? f * 0.28 : 0} /></group>
          </group>
          <group position={[lerp(2.75, 3.4, walk), 0, lerp(-1.0, 7.6, walk)]} rotation-y={-1.45}>
            <group rotation-z={-0.22 * (1 - k01(f, step + 30, 14))}><Visitor coat="#7a5a3a" walk={walk < 1 ? f * 0.3 + 1 : 0} /></group>
          </group>
        </>
      )}
    </FieldStage>
  );
};
export default Safe;
