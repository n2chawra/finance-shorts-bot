// Feed: "Your heart muscle feeds on blood from its own small arteries,"
// The big glass heart beating on deep blue. "muscle": it squeezes, its muscle glowing pink. "blood": bright blood pulses
// into the arteries on its surface. "arteries" (close): the camera slides to the front artery as blood runs down it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, GlassHeart, glow } from "../../three/index";
import { along, BlueStage, camKeys, HEART, HEARTA, IllTag, k01, Label3D, q } from "./props";

const Feed: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const muscle = m.at("muscle", 10), blood = m.at("flow", 40), arteries = m.at("arteries", 80), own = m.at("own", 64);
  const run = k01(f, blood, 40);
  return (
    <BlueStage f={f} overlay={<IllTag />} motes={[0, 0.1, 0]} spread={1.4} warm={[0.4, 0.6, 1.2]}>
      <Camera3D keys={camKeys(p, HEARTA)} seed="feed" drift={0.004} />
      <Focus at={f < arteries ? HEARTA.heart!.look : HEARTA.coronary!.look} range={0.8} />
      <GlassHeart f={f + 3} hit={muscle} narrow={0.25} lit={0.2 + 0.8 * run} />
      {/* bright beads of blood running down the front artery */}
      {f >= blood && Array.from({ length: 8 }, (_, i) => {
        const u = ((f - blood) * 0.012 + i / 8) % 1;
        return <mesh key={i} position={along(HEART.lad, u)} material={glow("#ff5a5a", q(0.9 * run, 20))} userData={{ noClip: true }}><sphereGeometry args={[0.018, 12, 10]} /></mesh>;
      })}
      <Label3D at={[0.25, -0.15, 0.32]} offset={[0.25, -0.2, 0.1]} text="HEART MUSCLE" start={muscle + 4} end={own + 4} px={58} color="#ffb0b8" dot={0.05} />
      <Label3D at={along(HEART.lad, 0.45)} offset={[0.16, 0.14, 0.1]} text="ITS OWN ARTERIES" start={own} px={60} color="#ff8a7a" dot={0.05} />
    </BlueStage>
  );
};
export default Feed;
