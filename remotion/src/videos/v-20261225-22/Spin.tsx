// Spin: "so its hot, fuel-rich gas spins the methane pump's turbine, and that gas isn't done burning yet."
// Close on the methane side's preburner. "hot": orange hot gas leaves the preburner downward. "gas": it streams as
// glowing dots into the turbine's blades. "spins": the shaft speeds up and the pump impeller on its other end whirls
// with it. "turbine" (close on the turbine): the wheel spins up to a blur. "done" (medium, the whole turbopump): the
// impeller flings the incoming blue methane on, the stream thickening, and the hot gas runs on into its duct and stops
// at the closed end.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D, TECH } from "../../three/index";
import { raptorPoint } from "../../three/Raptor";
import { A, camKeys, DUCT_U, HotDots, IllTag, k01, RaptorStage, spin, TURB_U, W } from "./props";

const Spin: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const hot = m.at("hot", 19);
  const gas = m.at("gas", 39);
  const spins = m.at("spins", 48);
  const turbine = m.at("turbine", 87);
  const done = m.at("done", 135);
  const s = spin(f + 340, 0.42, 0.9, spins, 20);
  const so = spin(f + 340, 0.42);
  // the hot gas: out of the preburner on "hot", into the blades on "gas", on to the closed duct end on "done"
  const reach = f < done ? TURB_U * (0.45 + 0.55 * k01(f, gas, 10)) : TURB_U + (DUCT_U - TURB_U) * k01(f, done, 16);
  return (
    <RaptorStage f={f} hit={[spins, turbine, done]} overlay={<IllTag />} bloom={0.3}
      engine={{
        cut: 1, fuelFire: 0.62, oxFire: 0.35, fuelSpin: s, oxSpin: -so, mainFire: 0,
        highlight: f >= turbine && f < done ? "fuelTurbine" : f >= done ? "fuelPump" : undefined, highlightColor: "#8a4a14",
        flow: f / 40, flowK: 0.35 + 0.65 * k01(f, done, 12), streams: ["methaneIn"],
        seed: "v2522",
      }}>
      <Camera3D keys={camKeys(p)} seed="v2522-spin" />
      <HotDots side="fuel" f={f} k={k01(f, hot, 10)} reach={reach} n={40} />
      <Focus at={f < turbine ? A.fuelBurner!.look : f < done ? A.fuelTurbine!.look : A.fuelPump!.look} range={2.5} />
      <Label3D at={W(raptorPoint("fuelTurbine"))} offset={[0.14, 0.16, 0.06]} text="TURBINE" start={turbine + 2} end={done} px={54} color={TECH.amber} />
      {/* "burning": the gas that ran on to the duct's closed end is still full of unburned methane */}
      <Label3D at={W(raptorPoint("fuelDuct"))} offset={[0.12, 0.1, 0.08]} text="STILL FUEL-RICH" sub="unburned methane in it" start={m.at("burning", 145) - 2} px={54} color={TECH.amber} />
      <Label3D at={W(raptorPoint("fuelPump"))} offset={[0.14, 0.42, 0.06]} text="METHANE PUMP" sub="same shaft" start={spins + 2} end={turbine} px={50} color={TECH.cyan} />
    </RaptorStage>
  );
};
export default Spin;
