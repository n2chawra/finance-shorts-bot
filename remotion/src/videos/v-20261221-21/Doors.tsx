// Doors: "Even squeezed, it's more air than the engine can swallow. So where does the rest go?"
// Close on the compressor face of the upright pod. "squeezed": packed amber dots stream up to it; "engine": the face
// lights and spins; "swallow" (close): the dots pile up ahead of it and a red back-pressure band grows; "air": the band
// bulges toward the inlet; "rest" (medium): a "?" lands on the closed bypass doors; "go": their seams glow.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D, POD, TECH, xray, type CamAnchor } from "../../three/index";
import { glideKeys, IllTag, k01, PodStage, up, UP } from "./props";

/** the compressor face, seen from the side a little above it, the spike's centre body out of the way at the top */
const FACE: CamAnchor = { look: up(2.0, 0.1), dir: [0.55, 0.12, 1], d: 8 };

const Doors: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const engine = m.at("engine", 16);
  const swallow = m.at("swallow", 26);
  const air = m.at("air", 14);
  const rest = m.at("rest", 50);
  const go = m.at("go", 60);
  const pile = k01(f, swallow, 14) * (0.7 + 0.3 * k01(f, air > swallow ? air : swallow + 10, 12));
  return (
    <Freeze frame={f}>
      <PodStage f={f}
        pod={{ spike: 1, shock: 1, compLit: 0.3 + 0.6 * k01(f, engine, 8), pile: 0, doorLit: Math.max(0.6 * k01(f, rest, 8), k01(f, go, 8) * (0.7 + 0.3 * Math.sin(f / 3))), burn: 0.5, spin: f * 0.8 }} hit={[engine, rest]}
        air={{ f, slow: 1, hot: 1, bypass: 0, pile, x0: -3, size: 0.1, n: 200 }}
        overlay={<IllTag />}>
        <Camera3D keys={glideKeys(p, m.at, { face: FACE }, m.end, 36)} seed="v2121-doors" />
        {/* back pressure: a red pressure front ahead of the blades that thickens and creeps up toward the inlet */}
        {pile > 0.03 && [0, 1, 2].map((i) => (
          <mesh key={i} position={up(POD.compX[0] - 0.25 - 0.35 * i * pile - 0.3 * pile)} rotation-x={Math.PI / 2}
            material={xray("#ff4a3a", (0.35 + 0.5 * pile) * (1 - i * 0.28) * (0.85 + 0.15 * Math.sin(f / 4 + i)))}>
            <torusGeometry args={[0.5 + 0.06 * i, 0.06 + 0.1 * pile, 12, 48]} />
          </mesh>
        ))}
        <Focus at={up(1.9)} range={5} />
        <Label3D at={up(POD.doorX, 0.7, 0.5)} offset={[0.45, 0.55, 0.3]} text="?" start={rest} px={130} color={TECH.amber} />
        <Label3D at={up(POD.doorX, -0.7, 0.5)} offset={[-0.35, -0.45, 0.3]} text="DOORS" start={rest + 6} px={56} color={TECH.cyan} />
      </PodStage>
    </Freeze>
  );
};
export default Doors;
