// Again: "Raptor dumps none: both gases pour into the main chamber and burn a second time,"
// "Raptor": back on the cut-open powerhead in the night stand, the "?" over the ducts' closed ends still lit. "none":
// the "?" gives way to "NOTHING DUMPED": no pipe leads overboard. "both": the ends of both ducts open. "pour" (close on
// the injector): the orange and the pale gas pour down through it into the main chamber. "chamber": the two streams
// meet inside it. "burn": they light: the main chamber blazes. "second" (medium on the chamber): the fire drives down
// into the bell, which glows from the throat, and the flame grows out of the nozzle.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D, TECH } from "../../three/index";
import { raptorPoint } from "../../three/Raptor";
import { A, camKeys, DUCT_U, HotDots, IllTag, k01, RaptorStage, spin, W } from "./props";

const Again: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const raptor = m.at("raptor", 10);
  const none = m.at("none", 29);
  const both = m.at("both", 50);
  const pour = m.at("pour", 70);
  const chamber = m.at("chamber", 95);
  const burn = m.at("burn", 111);
  const second = m.at("second", 122);
  const s = spin(f + 1100, 0.9);
  const open = k01(f, both, 14);
  const reach = DUCT_U + (1 - DUCT_U) * open;
  const fire = k01(f, burn, 10);
  return (
    <RaptorStage f={f} hit={[raptor, both, burn, second]} overlay={<IllTag />} bloom={f < pour ? 0.5 : 0.3}
      engine={{
        cut: 1, fuelFire: 0.62, oxFire: 0.62, fuelSpin: s, oxSpin: -s, mainFire: 0.15 * k01(f, chamber, 10) + 0.85 * fire,
        highlight: f >= chamber && f < burn ? ["injector", "chamber"] : f < both ? ["fuelDuct", "oxDuct"] : undefined, highlightColor: "#9a5416",
        plume: f >= second - 4, plumeLen: 0.6 + 3.6 * k01(f, second, 24),
        seed: "v2522",
      }}
      stand={{ fire: k01(f, second, 20) }}>
      <Camera3D keys={camKeys(p)} seed="v2522-again" />
      <HotDots side="fuel" f={f} k={1} reach={reach} press={1 - open} n={44} speed={1 / 34} />
      <HotDots side="ox" f={f} k={1} reach={reach} press={1 - open} n={44} speed={1 / 34} />
      <Focus at={f < pour ? A.powerhead!.look : f < second ? A.injector!.look : A.chamber!.look} range={3.5} />
      <Label3D at={W(raptorPoint("dome"))} offset={[0.02, -0.7, 0.35]} text="?" sub="where does it go" start={0} end={none + 4} px={84} color={TECH.amber} />
      <Label3D at={W(raptorPoint("dome"))} offset={[0.02, -0.7, 0.35]} text="NOTHING DUMPED" sub="it all goes in" start={none + 2} end={pour + 6} px={52} color={TECH.lime} />
      <Label3D at={W(raptorPoint("chamber"))} offset={[0.12, -0.05, 0.1]} text="SECOND BURN" start={burn + 2} px={60} color={TECH.amber} />
    </RaptorStage>
  );
};
export default Again;
