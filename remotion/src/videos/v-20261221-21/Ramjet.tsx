// Ramjet: "There, fuel burns in squeezed air that skipped the engine's core. A ramjet, an engine with no spinning parts at
// all, wrapped around a jet engine."
// Close in the afterburner. "fuel": the spray rings mist; "burns": the long flame fills the pipe; "squeezed": the cyan
// bypass dots pour in from the tubes; "skipped" (medium): the core's blades grey out; "ramjet": a cyan sleeve draws round
// the bypass path and RAMJET writes on; "spinning": the blades in the core slow to a stop under it; "wrapped" (wide): the
// whole pod, the bright sleeve wrapping the small dark engine.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D, POD, TECH, xray } from "../../three/index";
import { glideKeys, IllTag, k01, POD_R, PodStage, UP2, POD_TOP, up, UP } from "./props";

const Ramjet: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fuel = m.at("fuel", 4);
  const burns = m.at("burns", 12);
  const skipped = m.at("skipped", 40);
  const coreW = m.at("core", 50);
  const ramjet = m.at("ramjet", 60);
  const spinning = m.at("spinning", 80);
  const wrapped = m.at("wrapped", 100);
  const sleeve = k01(f, ramjet, 16);
  // the core's spin slows after "spinning", the angle integrating a falling speed
  const slow = k01(f, spinning, 20);
  const spin = f * 0.6 - slow * Math.max(0, f - spinning) * 0.45;
  return (
    <Freeze frame={f}>
      <PodStage f={f}
        pod={{ soft: true, spike: 1, shock: 1, doors: 1, tubes: 1, dim: 0.3 + 0.4 * k01(f, skipped, 10) + 0.3 * k01(f, coreW, 8), fuel: k01(f, fuel, 8), burn: 0.25 + 0.75 * k01(f, burns, 10), spin }} hit={[burns, coreW, wrapped]}
        air={{ f, slow: 1, hot: 1, bypass: 0.85, x0: -3, size: 0.09, n: 300, dimCore: k01(f, skipped, 10) }}
        overlay={<IllTag />}>
        <Camera3D keys={glideKeys(p, m.at, UP2 as never, m.end, 40)} seed="v2121-ramjet" />
        <Focus at={f < skipped ? up(6.0) : up(3.6)} range={8} />
        {sleeve > 0.02 && (
          <mesh position={[0, POD_TOP - (POD.doorX + POD.L) / 2, 0]} scale={[1, sleeve, 1]} material={xray(TECH.cyan, 0.4 + 0.5 * sleeve)}>
            <cylinderGeometry args={[1.12 * POD_R, 1.12 * POD_R, POD.L - POD.doorX, 48, 1, true]} />
          </mesh>
        )}
        <Label3D at={up(3.2, -0.4, 0.3)} offset={[-1.3, 0.3, 0.3]} text="CORE" start={coreW} end={ramjet + 4} px={50} color={TECH.white} />
        <Label3D at={up(5.0, 1.1, 0.3)} offset={[0.9, 0.6, 0.3]} text="RAMJET" start={ramjet} px={70} color={TECH.cyan} />
        <Label3D at={up(3.6, 0, 0.3)} offset={[-1.3, 0.2, 0.3]} text="JET ENGINE" start={wrapped} px={50} color={TECH.white} />
      </PodStage>
    </Freeze>
  );
};
export default Ramjet;
