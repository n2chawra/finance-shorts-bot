// Water: "None of them did. Its bow doors were open, and the sea poured onto its car deck."
// At sea level by the open bow: the three rings blink out one by one ("None"); the bow wave climbs the open sill as it
// speeds up ("open"); push in on the open bow, the lit deck inside ("sea"); water pours over the sill into the opening
// in a foaming sheet ("poured") and runs on into the lit deck ("deck"). The camera never leaves the ferry.
import React from "react";
import { random } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, direct, Focus, glow } from "../../three/index";
import { BOW, Ferry, Sea, Shot3D } from "./World";

const Water: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const none = m.at("none", 2), sped = m.at("open", 25), sea = m.at("sea", 40), poured = m.at("poured", 55), deck = m.at("deck", 75);
  const wave = m.lerp([sped, sea + 10], [0, 1]);
  const pour = m.lerp([poured - 4, deck + 20], [0, 1]);
  const keys = direct({}, [
    { at: 0, move: "push", look: [BOW[0] - 0.5, 0.4, 0], dir: [0.9, 0.18, 0.45], from: 5.2, to: 4.4, dur: Math.max(10, sea), fov: 42 },
    { at: sea, move: "push", look: [BOW[0] - 0.2, 0.32, 0], dir: [0.95, 0.16, 0.28], from: 3.4, to: 2.2, dur: Math.max(10, m.end - sea) },
  ]);
  const rings = [0, 1, 2].map((i) => 1 - m.lerp([none + i * 5, none + i * 5 + 4], [0, 1]));
  return (
    <Shot3D f={f}>
      <Camera3D keys={keys} seed="hfe-water" drift={0.01} />
      <Focus at={BOW} range={2} />
      <Sea f={f} />
      <Ferry f={f} rings={rings} bowLight={1} />
      {/* the bow wave climbing the open sill */}
      {Array.from({ length: 40 }, (_, i) => {
        const a = (i / 40) * Math.PI;
        const r = 0.35 + 0.25 * wave;
        return (
          <mesh key={i} position={[BOW[0] + 0.15 + 0.1 * Math.sin(a), 0.05 + wave * 0.32 * Math.sin(a) + 0.03 * Math.sin(f * 0.4 + i), Math.cos(a) * r]}
            material={glow("#eaf4ff", 0.55 + 0.3 * wave)}>
            <sphereGeometry args={[0.025 + 0.02 * wave, 8, 6]} />
          </mesh>
        );
      })}
      {/* the sea pouring over the sill into the lit deck: a foaming sheet running in, droplets streaming after it */}
      {pour > 0 ? (
        <>
          <mesh position={[BOW[0] - 0.35 * pour, 0.2, 0]} rotation={[0, 0, -0.12]} material={glow("#7fb8e8", 0.75)}>
            <boxGeometry args={[0.2 + 0.7 * pour, 0.05, 0.62]} />
          </mesh>
          {Array.from({ length: 30 }, (_, i) => {
            const u = ((f * 0.04 + random(`pw${i}`)) % 1);
            return (
              <mesh key={`d${i}`} position={[BOW[0] + 0.35 - u * (0.5 + 0.9 * pour), 0.08 + 0.18 * u + 0.04 * Math.sin(i), (random(`pz${i}`) - 0.5) * 0.6]} material={glow("#ffffff", 0.75)}>
                <sphereGeometry args={[0.025 + 0.03 * random(`ps${i}`), 6, 6]} />
              </mesh>
            );
          })}
        </>
      ) : null}
    </Shot3D>
  );
};
export default Water;
