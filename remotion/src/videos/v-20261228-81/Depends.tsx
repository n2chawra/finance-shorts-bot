// Depends: "as it turns to bone over the {fact4} to {fact5} weeks a cast usually stays on, though some breaks take far longer." The bridge turns into an ivory lattice inside the cast, a calendar tag flips to the weeks, then on past it as the lattice hardens.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D } from "../../three/index";
import { AT, B, BA, Bone, camKeys, Cast, Flash, k01, lerp, pulse, shake, SkyStage, Weight, Bridge } from "./props";
type Params = { fig?: { low?: string; high?: string } };
const Depends: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const w_over = m.at("over", 20), w_stays = m.at("stays", 35);
  const fig = (p.beat.params as Params).fig ?? {};
  const bn = m.at("bone", 20), cs = m.at("cast", 80), turns = m.at("turns", 2), wk = m.at("weeks", 60), brk = m.at("breaks", 100), lng = m.at("longer", 130);
  return (
    <SkyStage f={f}>
      <Camera3D keys={camKeys(p)} seed="depends" drift={0.003} />
      <Focus at={B.break} range={1.2} />
      <Bone f={f * 3} hit={[turns, wk, lng, w_over, w_stays]} gap={0.48 - 0.2 * k01(f, lng, 40)} clot={0.05} callus={0.77} spongy={0.1 + 0.25 * k01(f, turns, 20) + 0.35 * k01(f, bn, 30) + 0.3 * k01(f, brk, 40)} hard={0.6 * k01(f, lng, 40)} />
      <Bridge k={1} f={f} bone={0.25 * k01(f, turns, 20) + 0.35 * k01(f, bn, 30) + 0.3 * k01(f, brk, 40)} />
      <Label3D at={[0.02, 0.1, 0.05]} offset={[0.02, 0.08, 0.1]} text={`${fig.low ?? ""} - ${fig.high ?? ""}`} sub="WEEKS IN A CAST" start={wk} px={90} color="#fff04d" dot={0.006} />
      <Label3D at={[0.02, 0.1, 0.05]} offset={[0.02, 0.0, 0.1]} text="OR MORE" start={brk} px={56} color="#ffffff" dot={0.004} />
    </SkyStage>
  );
};
export default Depends;
