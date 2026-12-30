// Flare: "At about {fact2} feet, the pilot pulls the nose up, and the fall winds the rotor faster still,"
// Low over the field's edge, a tall height pole beside it: on "feet" the pole's mark at that height lights as the
// helicopter passes, the figure on its plate; on "pulls" the cyclic tips back; on "nose" it rears nose-up over the grass;
// on "winds" air rushes up through the tilted disc; on "faster" the blades blur faster and the orange ring brightens.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, FigLabel3D, Focus } from "../../three/index";
import { EnergyRing, HeightPole } from "../../three/daylight/r44";
import { A, camKeys, FieldStage, Heli, IllTag, k01, spinAt } from "./props";

type P = { fig?: { flare?: string } };
const ALT = 12.2; // about forty feet, in metres

const Flare: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const feet = m.at("feet", 10);
  const pulls = m.at("pulls", 26);
  const nose = m.at("nose", 36);
  const winds = m.at("winds", 50);
  const faster = m.at("faster", 66);
  const fig = (p.beat.params as P).fig ?? {};
  const alt = ALT + 2 - 0.08 * f;
  const flareK = k01(f, nose, 16);
  return (
    <FieldStage f={f} alt={alt} slide={f * 0.5 * (1 - 0.6 * flareK)} overlay={<IllTag />}>
      <Camera3D keys={camKeys(p, A)} seed="v102-flare" />
      <Focus at={[0, 1.5, 0]} range={16} />
      <group position={[16 - f * 0.5 * (1 - 0.6 * flareK), -alt, -7]}>
        <HeightPole h={14} mark={ALT} lit={k01(f, feet, 8)} />
        <FigLabel3D fig={fig.flare ?? ""} caption="feet" at={[0, ALT + 1.4, 0]} start={feet} count={18} px={84} />
      </group>
      <Heli f={f + 800} spin={spinAt(f + 800) + 0.25 * Math.max(0, f - faster) * k01(f, faster, 8)} blur={0.7 + 0.25 * k01(f, faster, 10)} nose={-0.12 + 0.5 * flareK} cyclic={k01(f, pulls, 10)}
        collective={0.08} pitch={0.15} airUp={0.4 + 0.6 * k01(f, winds, 10)} hit={[pulls, nose, faster]}>
        <EnergyRing k={0.6 + 0.4 * k01(f, winds, 30)} lit={0.6 + 0.4 * k01(f, faster, 10)} />
      </Heli>
    </FieldStage>
  );
};
export default Flare;
