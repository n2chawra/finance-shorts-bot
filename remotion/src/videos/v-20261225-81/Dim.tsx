// Dim: "so the muscle past it starves. How do you get there without opening the chest?"
// The big heart again: "muscle": the patch past the lump turns dull grey-blue; "starves" (close on the patch): it
// flickers weaker with each beat while the rest glows pink; "chest": the camera eases back as the closed rib cage glows
// faintly over the heart, untouched.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Catheter, Focus, GlassHeart, xray } from "../../three/index";
import { BlueStage, camKeys, HEART, HEARTA, IllTag, k01, Label3D, q } from "./props";
import { Ask } from "./Ask";

const Dim: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const muscle = m.at("muscle", 4), starves = m.at("starves", 30), how = m.at("how", 50), without = m.at("without", 80), chest = m.at("chest", 100), there = m.at("there", 70);
  const ribs = 0.6 * k01(f, without, 14) + 0.4 * k01(f, chest, 10);
  const flick = f > starves ? 0.25 * Math.max(0, Math.sin((f - starves) * 0.21)) : 0;
  return (
    <BlueStage f={f} overlay={<IllTag />} motes={[0, 0.1, 0]} spread={1.4} warm={[0.4, 0.6, 1.2]}>
      <Camera3D keys={camKeys(p, HEARTA, [{ sec: 0, size: "medium", on: "heart" }, { at: "starves", size: "close", on: "patch" }, { at: "chest", size: "wide", on: "heart" }])} seed="dim" drift={0.004} />
      <Focus at={f < chest ? HEART.patch : HEARTA.heart!.look} range={0.9} />
      <GlassHeart f={f + 7} hit={starves} narrow={1} dim={Math.min(1, 0.15 + 0.85 * k01(f, muscle, 30) - flick)} />
      {f >= there && <Catheter id="dim-way" points={[...HEART.path].reverse()} draw={0.75 * k01(f, there, 24)} r={0.006} trail={0.5} />}
      {/* the rib cage over it: glass bars that stay closed */}
      {/* the breastbone the ribs meet at, closed */}
      {ribs > 0.02 && <mesh position={[0, -0.02, 0.87]} material={xray("#bfe6ff", q(0.9 * ribs, 10))} userData={{ noClip: true }}><boxGeometry args={[0.08, 1.2, 0.03]} /></mesh>}
      {ribs > 0.02 && Array.from({ length: 6 }, (_, i) => (
        <mesh key={i} position={[0, 0.55 - i * 0.22, 0.55]} rotation={[Math.PI / 2, 0, 0]} scale={[1.25 - 0.04 * i, 0.55, 1]} material={xray("#bfe6ff", q(0.7 * ribs, 10))} userData={{ noClip: true }}>
          <torusGeometry args={[0.6, 0.025, 8, 48, Math.PI]} />
        </mesh>
      ))}
      {f >= how && <Ask at={HEART.plaque} start={how} />}
      <Label3D at={HEART.patch} offset={[-0.2, -0.3, 0.1]} align="right" text="STARVED MUSCLE" start={starves} end={chest + 6} px={58} color="#9db3d6" dot={0.05} />
    </BlueStage>
  );
};
export default Dim;
