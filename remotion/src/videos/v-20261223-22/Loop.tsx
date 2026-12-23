// Loop: "A nicked hot dog, a ruined blade and brake, no lost finger. Fit new ones, and it spins up for the next hot dog."
// Back in the woodshop, the whole saw, its blade down under the table. "nicked": the nicked hot dog on the table beside
// the spent cartridge. "blade": the chewed blade drops onto the wing beside them. "brake": the spent block's teeth
// marks light up. "finger": a ghost hand above the table flexes, whole. "Fit" (medium): the table goes see-through and a
// new yellow cartridge slides into place behind the blade. "spins": the blade rises through the slot and spins up to a
// blur. "next" (close on the blade, the hook's frame): a new hot dog slides toward the teeth.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Blade, BrakeCartridge, Camera3D, Focus, glow, HotDog, Label3D, TableSaw, TECH } from "../../three/index";
import { camKeys, GhostHand, HOTDOG_Y, keys, k01, q, RecTag, SHOP, ShopStage, START_X, TOP } from "./props";

const SPENT: [number, number, number] = [0.22, TOP + 0.036, 0.13];
const OLD: [number, number, number] = [0.0, TOP + 0.004, 0.38];

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const nicked = m.at("nicked", 18);
  const bladeAt = m.at("blade", 57);
  const brake = m.at("brake", 73);
  const finger = m.at("finger", 96);
  const fit = m.at("fit", 104);
  const spins = m.at("spins", 144);
  const next = m.at("next", 175);
  const slide = 1 - k01(f, fit, 22);
  const see = k01(f, fit - 4, 10) * (1 - k01(f, spins + 6, 12));
  const drop = 1 - k01(f, spins, 22);
  const spin = k01(f, spins + 10, 20);
  const fall = k01(f, bladeAt, 10, (x) => x * x);
  const marks = k01(f, brake, 6);
  const dogX = keys(f, [[next, START_X + 0.06], [p.beat.frames, 0.2]], (x) => 1 - (1 - x) * (1 - x));
  return (
    <ShopStage f={f} overlay={<RecTag />}>
      <Camera3D keys={camKeys(p, SHOP)} seed="v2322-loop" drift={0.004} />
      <Focus at={f < fit ? [0.12, TOP + 0.02, 0.2] : f < next ? [-0.1, 0.8, 0] : [0.05, 0.9, 0]} range={0.5} />
      <TableSaw drop={drop} blade={f * 0.9 * spin} blur={spin} see={see} cartridge={f >= fit} cartridgeSlide={slide} latch={0} f={f} hit={[fit + 22, spins]} />
      {/* the spent cartridge, the nicked hot dog and the chewed blade on the table */}
      <BrakeCartridge position={SPENT} rotation={[0, 0.5, 0]} brake={1} marks={1} spring={1} wire={1} open={0.0} />
      {marks > 0.02 && <mesh position={[SPENT[0] + 0.03, SPENT[1], SPENT[2] - 0.02]} material={glow(TECH.amber, q(0.6 * marks * (1 - k01(f, finger, 10))))} userData={{ noClip: true }}><sphereGeometry args={[0.02, 12, 8]} /></mesh>}
      <HotDog position={[0.13, HOTDOG_Y, 0.08 + 0.08 * (1 - k01(f, nicked, 10))]} rotation-y={0.4 + 1.2 * (1 - k01(f, nicked, 10))} nick={1} />
      {fall > 0.01 && <Blade position={[OLD[0], OLD[1] + 0.35 * (1 - fall), OLD[2]]} rotation-x={-Math.PI / 2} angle={0.3} />}
      <GhostHand at={[0.24, TOP + 0.09, 0.02]} k={k01(f, finger, 8) * (1 - k01(f, fit + 10, 10))} flex={0.5 + 0.5 * Math.sin((f - finger) * 0.25)} />
      {f >= next && <HotDog position={[dogX, HOTDOG_Y, 0]} rotation-y={Math.PI / 2} f={f} hit={[next]} />}
      <Label3D at={[0.13, HOTDOG_Y + 0.02, 0.08]} offset={[0.08, 0.06, -0.04]} text="NICKED" start={nicked + 4} end={bladeAt} px={54} color={TECH.amber} />
      <Label3D at={OLD} offset={[-0.08, 0.1, -0.05]} text="RUINED BLADE" start={bladeAt + 8} end={fit} px={54} color={TECH.amber} />
      <Label3D at={SPENT} offset={[0.06, 0.12, -0.05]} text="SPENT BRAKE" start={brake} end={fit} px={54} color={TECH.amber} />
      <Label3D at={[-0.12, TOP - 0.06, 0]} offset={[0.04, 0.16, -0.04]} text="NEW CARTRIDGE" start={fit + 8} end={next} px={54} color={TECH.cyan} />
    </ShopStage>
  );
};
export default Loop;
