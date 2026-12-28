// Plug: "but a clot only plugs the gap. So what builds the bridge, long before any cast comes off?" The clot fills the gap, buds swell out of both ends and creep toward each other, a cast ghosts in, still closed.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D } from "../../three/index";
import { AT, B, BA, Bone, camKeys, Cast, Flash, k01, lerp, pulse, shake, SkyStage, Weight, Bridge } from "./props";
const Plug: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const clot = m.at("clot", 2), plugs = m.at("plugs", 20), bridge = m.at("bridge", 50), builds = m.at("builds", 40), cast = m.at("cast", 80);
  return (
    <SkyStage f={f}>
      <Camera3D keys={camKeys(p, undefined, [{ sec: 0, size: "close", on: "clot" }, { at: "bridge", size: "medium", on: "break" }])} seed="plug" drift={0.003} />
      <Focus at={B.break} range={1.1} />
      <Bone f={f * 3} hit={[clot, bridge, builds]} gap={0.5} bleed={0.6} clot={0.9 + 0.1 * k01(f, clot, 20)} callus={0.06 + 0.12 * k01(f, bridge, 40) + 0.12 * k01(f, builds, 50)} />
      <Bridge k={0.08 + 0.2 * k01(f, bridge, 40) + 0.15 * k01(f, builds, 50)} f={f} />
      <Cast o={0.16 * k01(f, cast, 25)} />
      <Label3D at={AT.break} offset={[0.14, -0.1, 0.1]} text="PLUG" start={plugs} px={60} color="#ffffff" dot={0.006} />
    </SkyStage>
  );
};
export default Plug;
