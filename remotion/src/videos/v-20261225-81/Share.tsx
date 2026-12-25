// Share: "So when someone in your family gets a stent, you'll know a little mesh climbed all the way to their heart."
// The glass figure standing on deep blue. "family": a second glass figure walks in beside it. "stent": a gold glint lights
// on its heart. "know" (medium on the arm): the camera moves to the first figure's arm. "climbed": a tiny gold mesh climbs
// the arm artery. "heart": it reaches the heart and lights gold.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Catheter, Focus, GlassBody, GlassHeart, glow } from "../../three/index";
import { along, BlueStage, BODYA, camKeys, HP, HS, IllTag, k01, pulse, q, StandingBody, WAY } from "./props";

const Share: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const someone = m.at("someone", 6), gets = m.at("gets", 30), way = m.at("way", 95), mesh = m.at("mesh", 70), family = m.at("family", 20), stent = m.at("stent", 40), climbed = m.at("climbed", 80), heart = m.at("heart", 110);
  const walk = 0.6 * k01(f, someone, 16) + 0.4 * k01(f, family, 12);
  const u = 0.5 * k01(f, climbed, Math.max(8, way - climbed)) + 0.48 * k01(f, way, Math.max(8, heart - way + 4));
  const dot = along(WAY, u);
  return (
    <BlueStage f={f} overlay={<IllTag />} motes={[0, 1.1, 0]} spread={1.3}>
      <Camera3D keys={camKeys(p, BODYA)} seed="share" drift={0.003} />
      <Focus at={f < climbed ? BODYA.body!.look : BODYA.arm!.look} range={0.8} />
      <StandingBody f={f} hit={heart} id="share" s={{ heart: { stent: k01(f, heart, 10) } }} />
      {/* the family member: a second glass figure, a little smaller, walking in from the right */}
      <group position={[-0.36 - 0.3 * (1 - walk), 0, -0.22]} scale={0.88}>
        <GlassBody f={f + 13} k={walk} color="#ffd0c0" />
        <GlassHeart position={HP} scale={HS} f={f + 13} lit={k01(f, gets, 10)} stent={k01(f, stent, 8) * (0.6 + 0.4 * pulse(f, stent + 6, 10))} />
        {f >= stent && <mesh position={[HP[0], HP[1], HP[2] + 0.04]} material={glow("#ffc24a", q(0.7 * k01(f, stent, 8), 20))} userData={{ noClip: true }}><sphereGeometry args={[0.018, 12, 10]} /></mesh>}
      </group>
      {f >= climbed && u > 0.01 && <Catheter id="share-trail" points={WAY} draw={u} r={0.0022} trail={1} />}
      {f >= mesh && (
        <mesh position={dot} material={glow("#ffc24a", 1)} userData={{ noClip: true }}>
          <sphereGeometry args={[(0.011 + 0.012 * pulse(f, heart + 4, 14)) * k01(f, mesh, 8), 14, 10]} />
        </mesh>
      )}
      {/* the heart lights gold when the mesh gets there */}
      {f >= heart && <mesh position={[HP[0], HP[1], HP[2] + 0.03]} material={glow("#ffc24a", q(0.65 * k01(f, heart, 8) * (0.7 + 0.3 * Math.sin((f - heart) * 0.3)), 20))} userData={{ noClip: true }}><sphereGeometry args={[0.03, 16, 12]} /></mesh>}
    </BlueStage>
  );
};
export default Share;
