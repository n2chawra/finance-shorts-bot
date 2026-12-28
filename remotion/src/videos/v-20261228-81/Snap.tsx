// Snap: "The bone snaps, torn vessels flood the gap with blood, and within {fact1} to {fact2} hours it sets into a clot," The ends crack apart, the torn vessels pour into the gap, a clock tag runs to the hours and the pool thickens into a clot.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D } from "../../three/index";
import { AT, B, BA, Bone, camKeys, Cast, Flash, k01, lerp, pulse, shake, SkyStage, Weight } from "./props";
type Params = { fig?: { low?: string; high?: string } };
const Snap: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const w_within = m.at("within", 20);
  const fig = (p.beat.params as Params).fig ?? {};
  const bn = m.at("bone", 1), snaps = m.at("snaps", 8), torn = m.at("torn", 25), flood = m.at("flood", 40), hrs = m.at("hours", 90), clot = m.at("clot", 120);
  const gap = 0.08 + 0.42 * k01(f, snaps, 8, (t) => 1 - (1 - t) * (1 - t));
  return (
    <SkyStage f={f} overlay={<Flash f={f} at={snaps} w={5} o={0.3} />}>
      <Camera3D keys={camKeys(p, undefined, [{ sec: 0, size: "medium", on: "break" }, { at: "bone", size: "close", on: "break" }, { at: "flood", size: "medium", on: "break" }])} seed="snap" drift={0.003} />
      <Focus at={B.break} range={1.1} />
      <group position={shake(f, snaps, 0.01, 18)}>
        <Bone f={f * 3} gap={gap} bleed={0.15 * k01(f, torn, 20) + 0.85 * k01(f, flood, 40)} clot={0.9 * k01(f, clot, 40)} lit={0.5 * k01(f, bn, 6) * (1 - k01(f, snaps, 4)) + 0.6 * pulse(f, snaps, 20) + 0.4 * k01(f, torn, 15) * (1 - k01(f, clot, 30))} hit={[bn, snaps, w_within]} />
      </group>
      <Label3D at={[0.03, 0.1, 0.05]} offset={[0.02, 0.07, 0.1]} text={`${fig.low ?? ""} - ${fig.high ?? ""}`} sub="HOURS TO CLOT" start={hrs} px={90} color="#fff04d" dot={0.006} />
    </SkyStage>
  );
};
export default Snap;
