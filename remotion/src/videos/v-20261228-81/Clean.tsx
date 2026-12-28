// Clean: "Big clean-up cells, osteoclasts, eat away the broken, jagged edges," Big ruffled purple cells crawl onto the broken edge and bite pits into it while the jagged edge wears down.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D } from "../../three/index";
import { AT, B, BA, Bone, camKeys, Cast, Flash, k01, lerp, pulse, shake, SkyStage, Weight, Bridge } from "./props";
const Clean: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const cl = m.at("clean-up", 2), oc = m.at("osteoclasts", 25), eat = m.at("eat", 55), jag = m.at("jagged", 80);
  return (
    <SkyStage f={f} dof={0.1}>
      <Camera3D keys={camKeys(p, undefined, [{ sec: 0, size: "medium", on: "edge" }, { at: "eat", size: "close", on: "edge" }])} seed="clean" drift={0.002} />
      <Focus at={AT.edge} range={0.4} />
      <Bone f={f * 3} hit={[cl, eat, jag]} gap={0.5 - 0.06 * k01(f, jag, 40)} clot={0.1} callus={0.77} spongy={0.05} muscle={false} remodel={0.45 * k01(f, eat, 30) + 0.45 * k01(f, jag, 30)} lit={0.35 * pulse(f, eat, 20) + 0.35 * pulse(f, jag, 20)}
        cells={{ eat: 0.1 + 0.6 * k01(f, eat, 40) + 0.3 * k01(f, jag, 30), build: 0.1, n: 0.4 + 0.6 * k01(f, cl, 30) }} />
      <Bridge k={1} f={f} />
      <Label3D at={AT.edge} offset={[0.05, 0.04, 0.05]} text="OSTEOCLAST" start={oc} px={52} color="#ffffff" dot={0.003} />
    </SkyStage>
  );
};
export default Clean;
