// Nerve: "right against a long nerve beside it, the vagus, and it fires."
// Close on the swollen stomach; "against": its wall bulges into the nerve beside it. "long" (medium): the vagus draws on
// up beside the food pipe. "vagus": its name writes on. "fires" (close): a gold spark bursts at the pressed spot.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, glow, Label3D, nervePoint, VAGUS } from "../../three/index";
import { BODYA, BlueStage, BodyInside, camKeys, IllTag, k01, pulse, q } from "./props";

const NerveBeat: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const against = m.at("against", 4), long = m.at("long", 18), vagus = m.at("vagus", 40), fires = m.at("fires", 60);
  const press = nervePoint(VAGUS, 0.8);
  const burst = pulse(f, fires + 3, 14);
  return (
    <BlueStage f={f} overlay={<IllTag />}>
      <Camera3D keys={camKeys(p, BODYA, [{ sec: 0, size: "medium", on: "stomach" }, { at: "long", size: "medium", on: "vagus" }])} seed="nerve" drift={0.003} />
      <Focus at={f < long ? press : f < fires ? [0.02, 1.25, -0.02] : press} range={0.3} />
      <BodyInside f={f} hit={fires} s={{ stomach: 1 + 0.0 * k01(f, against, 10), stomachLit: 0.4 + 0.3 * pulse(f, against + 6, 12), body: 0.45, brain: false,
        vagus: 0.15 + 0.85 * k01(f, long, 24, (x) => x), vagusLit: 0.2 + 0.8 * k01(f, fires, 6), vagusSpark: f >= fires ? 0.94 - 0.4 * k01(f, fires + 2, 22) : -1 }} />
      {burst > 0.02 && <mesh position={press} material={glow("#ffe9a8", q(burst, 20))} userData={{ noClip: true }}><sphereGeometry args={[0.014 + 0.022 * burst, 16, 12]} /></mesh>}
      {burst > 0.02 && <mesh position={press} rotation-y={Math.PI / 2} material={glow("#ffc24a", q(burst, 20))} userData={{ noClip: true }}><ringGeometry args={[0.02 + 0.05 * (1 - burst), 0.026 + 0.05 * (1 - burst), 40]} /></mesh>}
      <Label3D at={nervePoint(VAGUS, 0.6)} offset={[0.08, 0.03, 0.04]} text="VAGUS NERVE" start={vagus} px={60} color="#ffd36b" />
    </BlueStage>
  );
};
export default NerveBeat;
