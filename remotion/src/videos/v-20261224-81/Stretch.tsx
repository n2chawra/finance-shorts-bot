// Stretch: "It starts below. Eat too fast or gulp a fizzy drink, and your stomach stretches"
// The camera slides down past the diaphragm to the stomach. "fast": bites drop quickly down the food pipe. "fizzy": a
// stream of bubbles pours after them. "stomach": it fills, bubbles rising inside. "stretches" (close): it balloons and
// presses up on the diaphragm.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, GUT, Label3D, mat, nervePoint, rnd, type V3 } from "../../three/index";
import { BODY, BODYA, BlueStage, BodyInside, camKeys, IllTag, k01 } from "./props";

const Stretch: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fast = m.at("fast", 30), fizzy = m.at("fizzy", 55), stomach = m.at("stomach", 75), stretches = m.at("stretches", 90);
  const fill = 0.3 * k01(f, fast + 10, 20) + 0.4 * k01(f, fizzy, 20) + 0.3 * k01(f, stomach, 12) + 0.1 * k01(f, stretches, 8);
  const path = [...GUT.esophagus.slice(2), GUT.stomach[2]!] as V3[];
  const bites = [0, 1, 2].map((i) => { const u = (f - fast - i * 7) / 20; return u > 0 && u < 1 ? nervePoint(path, u) : null; });
  const bubbles = Array.from({ length: 22 }, (_, i) => {
    const u = ((f - fizzy) * 0.03 + rnd("fizz", i)) % 1;
    if (f < fizzy) return null;
    const inStomach = f > stomach && rnd("fizz", i + 40) > 0.4;
    const pt: V3 = inStomach ? [BODY.stomach[0] + (rnd("fz", i) - 0.5) * 0.05, 0.96 + 0.07 * u, BODY.stomach[2] + (rnd("fz", i + 9) - 0.5) * 0.02] : nervePoint(path, u);
    return pt;
  });
  return (
    <BlueStage f={f} overlay={<IllTag />}>
      <Camera3D keys={camKeys(p, BODYA, [{ sec: 0, size: "medium", on: "chest" }, { at: "below", size: "medium", on: "stomach" }])} seed="stretch" drift={0.003} />
      <Focus at={BODY.stomach} range={0.25} />
      <BodyInside f={f} hit={stretches} s={{ stomach: fill, stomachLit: 0.4 * k01(f, stretches, 10), kick: 0.08 * k01(f, stretches, 12), brain: false, body: 0.5 }} />
      {bites.map((b, i) => b && <mesh key={i} position={b} material={mat("clay", "#e2b27a", { roughness: 0.7 })}><dodecahedronGeometry args={[0.006, 0]} /></mesh>)}
      {bubbles.map((b, i) => b && <mesh key={`b${i}`} position={b} material={mat("glass", "#cfefff", { transparent: true, opacity: 0.7 })}><sphereGeometry args={[0.0022 + 0.0016 * rnd("fzr", i), 10, 8]} /></mesh>)}
      <Label3D at={[BODY.stomach[0] + 0.03, BODY.stomach[1], 0.03]} offset={[0.07, -0.05, 0.04]} text="STOMACH" start={stomach} px={62} color="#ffb0b6" />
      <Label3D at={[0.025, 1.08, -0.02]} offset={[-0.07, 0.03, 0.05]} text="FIZZY DRINK" start={fizzy} end={stomach + 10} px={54} color="#cfefff" />
    </BlueStage>
  );
};
export default Stretch;
