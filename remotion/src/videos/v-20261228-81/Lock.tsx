// Lock: "Then hard bone forms outside, the ends lock into one, and the bump is carved back down." A hard shell creeps along the callus, the ends join into one wall and the bulge slims back to the bone outline.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D } from "../../three/index";
import { AT, B, BA, Bone, camKeys, Cast, Flash, k01, lerp, pulse, shake, SkyStage, Weight, Bridge } from "./props";
const Lock: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const w_forms = m.at("forms", 20), w_bump = m.at("bump", 35);
  const hard = m.at("hard", 2), lock = m.at("lock", 40), carved = m.at("carved", 80), down = m.at("down", 100);
  return (
    <SkyStage f={f}>
      <Camera3D keys={camKeys(p, undefined, [{ sec: 0, size: "medium", on: "break" }, { at: "carved", size: "wide", on: "bone" }])} seed="lock" drift={0.003} />
      <Focus at={B.break} range={1.2} />
      <Bone f={f * 3} gap={0.46 * (1 - k01(f, lock, 30))} clot={0.1} callus={0.77} spongy={0.85 + 0.15 * k01(f, lock, 30)} hard={k01(f, hard, 40)}
        remodel={0.15 * k01(f, w_bump, 20) + 0.45 * k01(f, carved, 40) + 0.3 * k01(f, down, 30)} hit={[lock, w_forms, w_bump]} cells={{ build: 0.6 * (1 - k01(f, carved, 30)), n: 0.5 }} />
      <Bridge k={1} f={f} bone={1} slim={0.3 * k01(f, w_bump, 20) + 0.6 * k01(f, carved, 40)} />
    </SkyStage>
  );
};
export default Lock;
