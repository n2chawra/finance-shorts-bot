// High: "तब रास्ता पूरा डूब जाता है, दरगाह समुद्र में अकेली रह जाती है।"
// High tide: "रास्ता": the camera glides low over the water where the path was, its stones faint under it; "डूब": a wave
// rolls over and the sea stands higher; "दरगाह": the camera turns to the white dargah, waves at its rock; "अकेली": it pulls
// back and the dargah stands alone in open sea.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Surge } from "../../three/daylight/hajiali";
import { HA, SeaSet, bump, camFlow, k01 } from "./props";

const High: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const path = m.at("रास्ता", 8);
  const sink = m.at("डूब", 30);
  const dargah = m.at("दरगाह", 56);
  const alone = m.at("अकेली", 88);
  // over the path itself, the sea level with its kerbs: on "डूब" a wave runs across the stones and the sea closes over
  // them (still faint under the water); on "दरगाह" the lens closes in on the dargah far ahead, waves at its rock; on
  // "अकेली" the camera rises and pulls back until it stands alone in open sea
  const pose = camFlow(f, [
    { at: 0, pos: [300, 4.2, 1.2], look: [345, 0.6, 0], fov: 44 },
    { at: path, pos: [302, 4.0, 1.2], look: [345, 0.6, 0], fov: 44, glide: 40 },
    { at: dargah, pos: [302, 4.0, 1.2], look: [520, 10, -3], fov: 20, glide: 30 },
    { at: alone, pos: [320, 34, 95], look: [505, 6, -8], fov: 42, glide: 36 },
  ], 26, 0.1);
  const level = HA.pathY - 0.1 + 0.45 * k01(f, sink, 22) + (HA.high - HA.pathY - 0.35) * k01(f, sink + 22, Math.max(30, alone - sink - 10)) + 0.2 * bump(f, sink, 30);
  return (
    <SeaSet f={f} pose={pose} level={level} wet={1} chop={1.3} sea={0.8} at={f < dargah ? [320, 0, 0] : [480, 0, 0]} hit={sink}>
      <Surge f={f} at={sink - 4} x0={303} x1={345} len={18} side={-1} />
    </SeaSet>
  );
};
export default High;
