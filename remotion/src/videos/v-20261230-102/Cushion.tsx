// Cushion: "then at about {fact3} feet, lower than a basketball hoop, the lever comes up and spends it all on one cushion of air."
// Just above the grass by the pole: on "feet" the pole's lower mark lights with the figure; on "hoop" the helicopter rocks
// level just over the grass; on "lever" the pilot's left hand lifts the collective (close); on "spends" the blades bite and
// the orange ring drains fast; on "cushion" air blasts down, the grass flattens in a ring and it hangs, slowing its fall.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, FigLabel3D, Focus } from "../../three/index";
import { EnergyRing, GrassRing, HeightPole } from "../../three/daylight/r44";
import { A, camKeys, FieldStage, Heli, IllTag, k01, lerp, spinAt } from "./props";

type P = { fig?: { level?: string } };
const LOW = 2.45; // about eight feet, in metres

const Cushion: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const feet = m.at("feet", 10);
  const hoop = m.at("hoop", 26);
  const lever = m.at("lever", 46);
  const spends = m.at("spends", 60);
  const cushion = m.at("cushion", 84);
  const fig = (p.beat.params as P).fig ?? {};
  const level = k01(f, hoop, 14);
  const lift = k01(f, lever, 14);
  const alt = Math.max(0.6, lerp(LOW + 1.2, LOW, k01(f, 0, feet + 6)) - 0.02 * Math.max(0, f - feet) * (1 - 0.8 * lift) - 0.4 * k01(f, cushion, 30));
  return (
    <FieldStage f={f} alt={alt} slide={f * 0.12 * (1 - lift)} overlay={<IllTag />}>
      <Camera3D keys={camKeys(p, A)} seed="v102-cushion" />
      <Focus at={[1.4, 1.2, 0.3]} range={10} />
      <group position={[8 - f * 0.12 * (1 - lift), -alt, -7]}>
        <HeightPole h={14} mark={12.2} lit={0.3} mark2={LOW} lit2={k01(f, feet, 8)} />
        <FigLabel3D fig={fig.level ?? ""} caption="feet" at={[0, LOW + 1.3, 0]} start={feet} count={18} px={84} />
      </group>
      <group position={[0, -alt, 0]}><GrassRing f={f} k={0.3 * k01(f, spends, 10) + 0.7 * k01(f, cushion, 12)} r={6} /></group>
      <Heli f={f + 900} spin={spinAt(f + 900) - 0.2 * Math.max(0, f - spends) * k01(f, spends, 30)} blur={0.75 - 0.2 * k01(f, spends, 40)} nose={0.26 * (1 - level)} roll={0.03 * Math.sin((f - hoop) / 5) * (1 - k01(f, hoop + 12, 16)) * level}
        collective={lift} leverSwing={1.1} leverLit={k01(f, lever - 4, 8) * (1 - 0.7 * k01(f, cushion, 20))} pitch={0.15 + 0.85 * lift} airDown={k01(f, spends, 10)} hit={[hoop, lever, cushion]}>
        <EnergyRing k={1 - 0.95 * k01(f, spends, 30)} lit={0.9} />
      </Heli>
    </FieldStage>
  );
};
export default Cushion;
