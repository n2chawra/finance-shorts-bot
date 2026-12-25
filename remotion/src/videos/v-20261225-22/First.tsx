// First: "Two small fires light high in the engine, one getting nearly all the methane,"
// On the hook's engine and framing. "Two": both preburner flames pulse, the brightest things in frame. "fires": the cut
// opens wider over both preburners (the casings dissolve to show the flames whole) and both light amber. "high" (close
// on the methane side's preburner): the oxygen side dims. "engine": the methane pump under it spins up. "nearly": its flame roars up inside its chamber. "methane": a
// thick blue stream of methane pours up into it, a thin trickle of oxygen beside it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D, TECH } from "../../three/index";
import { raptorPoint } from "../../three/Raptor";
import { A, camKeys, IllTag, k01, pulse, RaptorStage, spin, W } from "./props";
import { HOOK0 } from "./Hook";

const First: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const two = m.at("two", 10);
  const fires = m.at("fires", 29);
  const high = m.at("high", 49);
  const engine = m.at("engine", 77);
  const nearly = m.at("nearly", 106);
  const methane = m.at("methane", 135);
  const base = HOOK0.fire - 0.07; // the close shot keeps the flame orange, never a white glare
  const fuelFire = Math.min(0.7, base + 0.2 * pulse(f, two + 3, 7) + 0.05 * k01(f, engine, 10) + (0.7 - base) * k01(f, nearly, 8));
  const oxFire = Math.min(0.7, base + 0.2 * pulse(f, two + 3, 7) - 0.3 * k01(f, high, 14));
  const s = spin(f + 200, 0.42, 0.75, engine, 16);
  const so = spin(f + 200, 0.42);
  const flowK = k01(f, methane, 10);
  return (
    <RaptorStage f={f} hit={[two, engine, nearly, methane]} overlay={<IllTag />} bloom={f < high ? 0.5 : 0.3}
      engine={{
        cut: HOOK0.cut + (1 - HOOK0.cut) * k01(f, fires, 10), fuelFire, oxFire, fuelSpin: s, oxSpin: -so, mainFire: 0,
        highlight: f >= fires && f < high + 10 ? ["fuelPreburner", "oxPreburner"] : undefined, highlightColor: "#9a5416",
        flow: f / 45, flowK, streams: ["methaneCool", "oxToFuelPreburner"],
        seed: "v2522",
      }}>
      <Camera3D keys={camKeys(p)} seed="v2522-first" />
      <Focus at={f < high ? A.engine!.look : A.fuelBurner!.look} range={f < high ? 6 : 3} />
      <Label3D at={W(raptorPoint("fuelPreburner"))} offset={[-0.1, 0.16, 0.06]} text="FUEL-RICH PREBURNER" sub="nearly all the methane" start={high + 4} px={50} color={TECH.amber} />
      <Label3D at={W(raptorPoint("oxPreburner"))} offset={[0.12, 0.3, 0.1]} text="PREBURNERS" start={fires + 2} end={high} px={52} color={TECH.amber} />
    </RaptorStage>
  );
};
export default First;
