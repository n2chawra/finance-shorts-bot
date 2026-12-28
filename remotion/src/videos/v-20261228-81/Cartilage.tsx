// Cartilage: "Cells from the bone's lining lay down cartilage, the bendy stuff in your ears," The lining cells swell and pour glossy bluish cartilage into the gap, which bends and springs back and spreads across it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D } from "../../three/index";
import { AT, B, BA, Bone, camKeys, Cast, Flash, k01, lerp, pulse, shake, SkyStage, Weight, Bridge } from "./props";
const Cartilage: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const cells = m.at("cells", 2), lining = m.at("lining", 20), cart = m.at("cartilage", 45), bendy = m.at("bendy", 70), ears = m.at("ears", 90);
  return (
    <SkyStage f={f}>
      <Camera3D keys={camKeys(p, undefined, [{ sec: 0, size: "medium", on: "break" }, { at: "cartilage", size: "close", on: "callus" }])} seed="cart" drift={0.003} />
      <Focus at={B.break} range={1} />
      <Bone f={f * 3} hit={[cells, cart, bendy]} gap={0.5} bleed={0.5} clot={1 - 0.45 * k01(f, cart, 30) - 0.25 * k01(f, bendy, 30)} callus={0.3 + 0.3 * k01(f, cart, 30) + 0.17 * k01(f, bendy, 30)} wob={pulse(f, bendy, 24)}
        cells={{ build: 0.15 + 0.4 * k01(f, cells, 30), n: 0.7 }} />
      <Bridge k={0.35 + 0.3 * k01(f, cart, 30) + 0.2 * k01(f, bendy, 30)} f={f} wob={pulse(f, bendy, 24)} />
      <Label3D at={AT.lining} offset={[-0.16, -0.05, 0.1]} text="LINING" start={lining} px={56} color="#ffffff" dot={0.005} />
    </SkyStage>
  );
};
export default Cartilage;
