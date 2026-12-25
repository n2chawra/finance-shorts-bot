// Why: "Why two fires? Each pump is driven by gas rich in its own liquid,"
// The cut-open powerhead in the stand, a see-through ghost of a one-fire design beside it. "Why": the ghost fades in:
// one fuel-rich fire on one shaft driving both pumps. "two": Raptor's two small flames flare, one orange, one pale, and
// the ghost's seal between its fuel-rich turbine gas and its oxygen pump glows red and shakes. "pump" (close on
// Raptor's oxygen pump): the ghost fades. "driven": pale oxygen-rich gas pours into its turbine and spins it. "rich":
// the turbine and the pump below it light the same pale colour. "liquid": the pale oxygen flows through the pump and
// past the shaft: oxygen-rich gas on one end, oxygen on the other, nothing to keep apart.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D, TECH, type CamAnchor } from "../../three/index";
import { raptorPoint } from "../../three/Raptor";
import { A, camKeys, GhostPump, HotDots, IllTag, k01, pulse, RaptorStage, spin, TURB_U, W } from "./props";

// the ghost stands forward of the engine on the right, half again as big, so it reads beside Raptor's two fires (it was a
// small strip cut by the frame's right edge)
const GHOST_AT = W([1.02, 1.55, 0.55]);
const GHOST_S = 1.5;
/** This beat's "pair": the two turbopumps with the ghost beside them on the right. */
const WA: Record<string, CamAnchor> = { ...A, pair: { look: W([0.3, 2.45, 0.2]), dir: [0.05, 0.1, 1], d: 5.6 } };

const Why: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const why = m.at("why", 9);
  const two = m.at("two", 16);
  const pump = m.at("pump", 57);
  const driven = m.at("driven", 68);
  const rich = m.at("rich", 94);
  const liquid = m.at("liquid", 114);
  const ghost = k01(f, why - 6, 10) * (1 - k01(f, pump, 12));
  const seal = k01(f, two + 4, 10);
  const shake = seal * 0.012 * Math.sin(f * 2.1) * (1 - k01(f, pump, 8));
  const flare = 0.25 * pulse(f, two + 3, 8);
  const s = spin(f + 690, 0.9);
  return (
    <RaptorStage f={f} hit={[two, driven, rich, liquid]} overlay={<IllTag />}
      engine={{
        cut: 1, fuelFire: Math.min(0.75, 0.55 + flare), oxFire: Math.min(0.75, 0.55 + flare), fuelSpin: s, oxSpin: -s, mainFire: 0,
        highlight: f >= rich ? ["oxTurbine", "oxPump"] : undefined, highlightColor: "#3d6f8f",
        flow: f / 40, flowK: k01(f, liquid, 10), streams: ["oxIn", "oxMain"],
        seed: "v2522",
      }}>
      <Camera3D keys={camKeys(p, WA)} seed="v2522-why" />
      <group position={[GHOST_AT[0] + shake, GHOST_AT[1], GHOST_AT[2]]} scale={GHOST_S}>
        <GhostPump at={[0, 0, 0]} k={ghost} seal={seal} f={f} />
      </group>
      <HotDots side="ox" f={f} k={0.4 + 0.6 * k01(f, driven, 8)} reach={TURB_U} n={40} speed={1 / 28} />
      <Focus at={f < pump ? WA.pair!.look : A.oxPump!.look} range={f < pump ? 5 : 2.5} />
      <Label3D at={[GHOST_AT[0], GHOST_AT[1] + 0.52 * GHOST_S, GHOST_AT[2]]} offset={[-0.2, 0.75, 0.1]} text="ONE FIRE?" sub="needs a seal" start={two + 6} end={pump + 4} px={52} color="#ff6a4a" />
      <Label3D at={W(raptorPoint("oxTurbine"))} offset={[-0.1, 0.14, 0.06]} text="OXYGEN-RICH GAS" sub="drives the oxygen pump" start={rich + 2} px={50} color={TECH.cyan} />
    </RaptorStage>
  );
};
export default Why;
