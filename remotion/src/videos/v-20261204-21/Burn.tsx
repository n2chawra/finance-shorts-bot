// Burn: "Fuel burns in it, and the hot gas rushes through a turbine, spinning it."
// The combustion chamber (medium). "fuel": the burner nozzles light; "burns" (close): the chamber glows; "hot": the dots
// turn amber past the fire; "rushes": they race back; "turbine" (medium): the turbine wheels glow, labelled;
// "spinning": the wheels spin faster.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, direct, EngineAir, FAN, Label3D, Stage3D, TECH } from "../../three/index";
import { Apron, EY, FOG, k01, NIGHT, OnWing } from "./props";

const Burn: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fuel = m.at("fuel", 2);
  const burns = m.at("burns", 8);
  const hot = m.at("hot", 26);
  const rushes = m.at("rushes", 32);
  const turbine = m.at("turbine", 44);
  const spinning = m.at("spinning", 54);
  const end = Math.max(m.end, spinning + 24);
  const fast = k01(f, spinning, 10);
  const spin = f * 0.06 + fast * (f - spinning) * 0.14;
  const keys = direct({}, [
    { at: 0, move: "push", look: [1.9, EY, 0], dir: [0.2, 0.3, 0.93], from: 4.4, to: 4.0, dur: Math.max(8, burns), fov: 42 },
    { at: burns, move: "push", look: [1.9, EY, 0], dir: [0.15, 0.25, 0.96], to: 2.9, dur: Math.max(12, turbine - burns) },
    { at: turbine, move: "pullback", look: [2.4, EY, 0], dir: [0.3, 0.28, 0.91], to: 4.2, dur: Math.max(12, end - turbine) },
  ]);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={NIGHT} floor="reflect" bloom={1.3} dof={0} blur={1} shadowBox={10} fog={FOG}>
        <Camera3D keys={keys} seed="v120421-burn" />
        <Apron f={f} seed="burn" />
        <OnWing spin={spin} open={1} openCore={1} squeeze={0.25} fire={k01(f, fuel, 6) * (0.5 + 0.5 * k01(f, burns, 8))} turbine={k01(f, turbine, 10)} f={f} hit={[burns, turbine]} wing={false} />
        <group position={[0, EY, 0]}>
          <EngineAir f={f} speed={0.025 + 0.04 * k01(f, rushes, 10)} n={300} bypass={false} core x0={1.0} x1={4.4} k={1} hot={f >= hot ? 1 : 0} seed="bu" size={0.05} />
        </group>
        <Label3D at={[(FAN.combX[0] + FAN.combX[1]) / 2, EY + 0.3, 0]} offset={[-0.2, 0.9, 0.3]} text="fire" start={burns + 2} end={turbine} px={58} color={TECH.amber} align="center" />
        <Label3D at={[2.6, EY + 0.3, 0]} offset={[0.3, 0.9, 0.3]} text="turbine" start={turbine + 2} px={60} color={TECH.white} align="center" />
      </Stage3D>
    </Freeze>
  );
};
export default Burn;
