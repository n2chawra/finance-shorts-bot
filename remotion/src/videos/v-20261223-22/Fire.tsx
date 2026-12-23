// Fire: "It burns through that wire, and the spring fires an aluminium block into the spinning teeth."
// Close inside the open cartridge at the blade's edge, in slow motion. "burns": the fuse wire glows orange-hot. "wire":
// it snaps, two ends curling. "spring": the spring uncoils. "fires" (medium on the block): the block swings out toward
// the blade. "block": its face glows as it closes the gap. "spinning": the teeth whirl past, blurred. "teeth" (close):
// the block bites into the teeth in a burst of sparks, the teeth lodge in the aluminium and the blade stops dead.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Blade, BrakeCartridge, Camera3D, CART as CARTSIZE, Focus, glow, Label3D, TECH } from "../../three/index";
import { Arrow, CART, CS, camKeys, cpt, Flash, IllTag, keys, k01, q, StudioStage } from "./props";

const Fire: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const burns = m.at("burns", 13);
  const wireAt = m.at("wire", 37);
  const spring = m.at("spring", 64);
  const fires = m.at("fires", 75);
  const block = m.at("block", 106);
  const spinning = m.at("spinning", 124);
  const teeth = m.at("teeth", 133);
  const wire = f < wireAt ? 0.5 * k01(f, burns, 14) : 1;
  const sp = k01(f, spring, 8, (x) => 1 - (1 - x) * (1 - x));
  // slow motion: the block creeps across the gap from "fires" and bites on "teeth"
  const brake = keys(f, [[fires, 0], [teeth, 0.42], [teeth + 5, 0.62]]);
  const bit = f >= teeth;
  const angle = bit ? teeth * 0.35 + 0.05 * k01(f, teeth, 5) : f * (f < spinning ? 0.2 : 0.35);
  const edge = k01(f, block, 8) * (1 - k01(f, teeth + 10, 12));
  return (
    <StudioStage f={f} motes={cpt(0, 0)} overlay={<><IllTag slow /><Flash f={f} at={teeth} w={6} color="#ffe3b0" /></>}>
      <Camera3D keys={camKeys(p, CART)} seed="v2322-fire" drift={0.003} />
      <Focus at={f < fires ? CART.wire!.look : f < teeth ? CART.block!.look : CART.teeth!.look} range={0.4} />
      <group position={CS.at} scale={CS.s}>
        <BrakeCartridge open={1} wire={wire} spring={sp} brake={brake} spark={bit ? 1 - k01(f, teeth + 4, 18) : 0} marks={bit ? 1 : 0} f={f} hit={[fires, teeth]} />
        <Blade position={[0.177, 0, 0]} angle={angle} blur={bit ? 0 : f < spinning ? 0.35 : 0.85} />
        {/* the block's face glowing as it flies */}
        {edge > 0.02 && (
          <group rotation-z={-CARTSIZE.swing * brake} position={[CARTSIZE.pin[0], CARTSIZE.pin[1], 0]}>
            <mesh position={[CARTSIZE.face - CARTSIZE.pin[0] + 0.0008, 0.027, 0]} material={glow(TECH.amber, q(0.4 + 0.6 * edge))} userData={{ noClip: true }}>
              <boxGeometry args={[0.0015, 0.056, 0.0185]} />
            </mesh>
          </group>
        )}
      </group>
      {/* the released spring's push, racing along it into the block on "fires" */}
      <Arrow at={cpt(-0.034, 0.008, 0.012)} dir={[1, 0]} len={0.24} k={k01(f, fires, 8, (x) => 1 - (1 - x) * (1 - x)) * (1 - k01(f, teeth + 6, 10))} color={TECH.amber} r={0.009} />
      <Label3D at={cpt(-0.013, 0.025, 0)} offset={[-0.1, 0.18, 0.05]} text="WIRE BURNS" start={burns + 2} end={spring} px={56} color="#ffb25a" />
      <Label3D at={cpt(0.05, -0.02, 0)} offset={[0.1, -0.3, 0.1]} text="TEETH BITE IN" start={teeth + 4} px={56} color={TECH.amber} />
    </StudioStage>
  );
};
export default Fire;
