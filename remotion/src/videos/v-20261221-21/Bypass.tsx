// Bypass: "Doors open, and tubes along the engine carry it around the core, straight into the afterburner and the nozzle."
// "Doors": the louvres swing open; "open": cyan dots peel off through them; "tubes" (close): the six tubes along the core
// light; "around": the cyan stream runs round the core; "core": the core dims, a thin stream left in it; "afterburner": the
// flame roars; "nozzle" (wide): the whole pod, the flow bursting out of the flared nozzle.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D, mat, POD, rnd, TECH } from "../../three/index";
import { glideKeys, IllTag, k01, PodStage, UP2, up, UP } from "./props";

/** the bypass tubes facing the camera (the kit skips the ones cut away), at their angles round the pod */
const TUBES = Array.from({ length: 6 }, (_, i) => (i / 6) * Math.PI * 2 + Math.PI / 6).filter((a) => Math.cos(a) <= 0.55);

const Bypass: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const doors = m.at("doors", 2);
  const open = m.at("open", 8);
  const tubes = m.at("tubes", 20);
  const around = m.at("around", 32);
  const core = m.at("core", 40);
  const ab = m.at("afterburner", 56);
  const nozzle = m.at("nozzle", 72);
  const flow = k01(f, around - 4, 12);
  return (
    <Freeze frame={f}>
      <PodStage f={f}
        pod={{ soft: true, spike: 1, shock: 1, doors: k01(f, doors, 10), doorLit: 0.5 * (1 - k01(f, tubes, 10)), tubes: k01(f, tubes, 8), dim: k01(f, core, 12), burn: 0.4 + 0.6 * k01(f, ab, 10), spin: f * 0.6 }} hit={[doors, ab]}
        air={{ f, slow: 1, hot: 1, bypass: 0.85 * k01(f, open, 14), x0: -3, size: 0.12, n: 300, dimCore: k01(f, core, 10), speed: 0.012 + 0.006 * k01(f, nozzle, 12) }}
        overlay={<IllTag />}>
        <Camera3D keys={glideKeys(p, (w: string, fb: number) => m.at(w === "nozzle" ? "afterburner" : w, fb), { ...UP2, tubes: { ...UP2.tubes, d: 13 } } as never, m.end, 44)} seed="v2121-bypass" />
        <Focus at={f < ab ? up(4.2) : up(5.5)} range={7} />
        {/* the bypass air, big enough to follow: cyan beads running down every visible tube, round the core, and on
            into the afterburner where they meet the flame */}
        {flow > 0.02 && TUBES.map((a, ti) => Array.from({ length: 9 }, (_, j) => {
          const u = (rnd("v2121-by", ti * 20 + j) + f * 0.018) % 1;
          const x = POD.tubeX[0] - 0.4 + u * (POD.abX[0] + 0.9 - POD.tubeX[0] + 0.4);
          const r = x < POD.tubeX[1] ? POD.tubeR : POD.tubeR * (1 - 0.6 * Math.min(1, (x - POD.tubeX[1]) / 1.0));
          const fade = Math.min(1, u * 6, (1 - u) * 6) * flow;
          return (
            <mesh key={`${ti}-${j}`} position={[Math.sin(a) * r, up(x)[1], Math.cos(a) * r]} scale={0.11 * fade}
              material={mat("white", "#5fe6ff", { emissive: "#22c8f0", emissiveIntensity: 0.8 })}>
              <sphereGeometry args={[1, 12, 8]} />
            </mesh>
          );
        }))}
        <Label3D at={up(4.2, POD.tubeR, 0.3)} offset={[1.1, 0.4, 0.3]} text="BYPASS TUBES" start={tubes} end={nozzle} px={50} color={TECH.cyan} />
        <Label3D at={up(6.0, 0.4, 0.3)} offset={[1.1, -0.2, 0.3]} text="AFTERBURNER" start={ab} px={50} color={TECH.amber} />
      </PodStage>
    </Freeze>
  );
};
export default Bypass;
