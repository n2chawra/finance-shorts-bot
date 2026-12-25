// Cool: "so no seal is needed between fuel and oxygen, and turbines run cooler, on an engine built to fly again."
// Close on Raptor's cut-open oxygen turbopump, the ghost's red seal still glowing on its shaft. "seal": the red seal
// shrinks away and the shaft runs clean. "fuel": the methane side's flow lights blue on its own shaft. "oxygen": the
// oxygen side's flow lights pale on this shaft: the two colours never meet. "turbines" (medium, both pumps): both
// turbine wheels glow hot red. "cooler": their glow drops from red to a dull orange as they keep spinning. "fly": the
// actuators swing the engine as if steering. "again": it swings back, the wheels still turning, steady.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, glow, Label3D, TECH } from "../../three/index";
import { raptorPoint } from "../../three/Raptor";
import { A, camKeys, HotDots, IllTag, k01, RaptorStage, spin, TURB_U, W } from "./props";

const HOT = ["#ff2a14", "#ff3d18", "#f2501c", "#e05f1f", "#cf6a22", "#b8692a"];

const Cool: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const seal = m.at("seal", 15);
  const fuel = m.at("fuel", 47);
  const apart = m.at("apart", 64);
  const turbines = m.at("turbines", 92);
  const cooler = m.at("cooler", 116);
  const fly = m.at("fly", 167);
  const again = m.at("again", 176);
  const s = spin(f + 820, 0.9);
  const gone = k01(f, seal, 12);
  const step = Math.round(k01(f, cooler, 30) * (HOT.length - 1));
  const turbLit = f >= turbines;
  const sw = 0.5 + 0.35 * k01(f, fly, 10) - 0.35 * k01(f, again, 10);
  const streams = [
    ...(f >= fuel ? ["methaneIn" as const, "methaneCool" as const] : []),
    ...(f >= apart ? ["oxIn" as const, "oxMain" as const] : []),
  ];
  const sealAt = W(raptorPoint("oxShaft"));
  const ring = 1 - gone;
  return (
    <RaptorStage f={f} hit={[seal, turbines, cooler, fly]} overlay={<IllTag />} bloom={0.3}
      engine={{
        cut: 1, fuelFire: 0.55, oxFire: 0.55, fuelSpin: s, oxSpin: -s, mainFire: 0,
        highlight: turbLit ? ["fuelTurbine", "oxTurbine"] : undefined, highlightColor: HOT[step],
        flow: f / 40, flowK: k01(f, fuel, 10), streams, actuate: sw,
        seed: "v2522",
      }}>
      <Camera3D keys={camKeys(p)} seed="v2522-cool" />
      {ring > 0.02 && (
        <mesh position={sealAt} rotation-x={Math.PI / 2} scale={2.6 * (0.15 + 0.85 * ring)} material={glow("#ff2a1a", 0.4 + 1.2 * Math.round(ring * 10) / 10)}>
          <torusGeometry args={[0.05, 0.014, 10, 28]} />
        </mesh>
      )}
      <HotDots side="fuel" f={f} k={k01(f, fuel, 8)} reach={TURB_U} n={30} />
      <HotDots side="ox" f={f} k={k01(f, apart, 8)} reach={TURB_U} n={30} />
      <Focus at={f < turbines ? A.oxPump!.look : A.pair!.look} range={f < turbines ? 2.5 : 4} />
      <Label3D at={sealAt} offset={[0.12, -0.08, 0.06]} text="NO SEAL NEEDED" start={seal + 6} end={turbines} px={58} color={TECH.lime} />
      <Label3D at={W(raptorPoint("oxTurbine"))} offset={[-0.05, 0.3, 0.12]} text="COOLER TURBINES" start={cooler + 2} px={56} color={TECH.amber} />
    </RaptorStage>
  );
};
export default Cool;
