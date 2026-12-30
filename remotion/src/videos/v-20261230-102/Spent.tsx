// Spent: "But only that spin can slow it, and only once: too early, and it's gone in mid-air."
// The rotor head close over the cabin: on "spin" the spinning blades light orange; on "slow" a ring of orange light runs
// round the disc, full; on "once" the pilot's hand tightens on the lever (medium on the cabin); on "early" an
// illustration: the ring drains and the blades droop high over the field; on "gone" it snaps back, the ring full, still
// gliding.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus } from "../../three/index";
import { EnergyRing } from "../../three/daylight/r44";
import { A, camKeys, FieldStage, Heli, IllTag, k01, spinAt } from "./props";

const Spent: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const spin = m.at("spin", 4);
  const slow = m.at("slow", 16);
  const once = m.at("once", 34);
  const early = m.at("early", 50);
  const gone = m.at("gone", 66);
  const whatIf = f >= early && f < gone + 2 ? k01(f, early, 14) : 0;
  return (
    <FieldStage f={f} alt={48 - f * 0.2} slide={f * 0.7} overlay={<IllTag />}>
      <Camera3D keys={camKeys(p, A)} seed="v102-spent" />
      <Focus at={[0, 2.8, 0]} range={10} />
      <Heli f={f + 700} at={[0, -9 * Math.pow(whatIf, 1.5), 0]} roll={0.15 * whatIf} spin={spinAt(f + 700) - whatIf * (f - early) * 0.5} blur={0.85 * (1 - 0.7 * whatIf)} nose={-0.12 - 0.25 * whatIf} collective={0.06 + 0.04 * k01(f, once, 8)} pitch={0.1} droop={0.5 * whatIf} hit={[once, gone]}>
        <EnergyRing k={k01(f, slow, 20) * (1 - 0.9 * whatIf)} lit={k01(f, spin, 10) * (1 - 0.5 * whatIf)} />
        {/* the spin itself lit: a faint orange disc under the ring while the rotor still holds its energy */}
        <mesh position={[0.1, 3.02, 0]} rotation-x={-Math.PI / 2}><circleGeometry args={[5.0, 48]} /><meshBasicMaterial color="#ff7a1a" transparent opacity={0.16 * k01(f, spin, 10) * (1 - 0.85 * whatIf)} depthWrite={false} /></mesh>
      </Heli>
    </FieldStage>
  );
};
export default Spent;
