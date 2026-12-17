// Heat: "उबालते नहीं, बस कुछ सेकंड गरम, फिर तुरंत ठंडा, नुकसानदेह कीटाणु खत्म।"
// "उबालते": a home pan of milk boils over on its stove at the hall's side table and a red cross stamps over it; "गरम": the
// camera swings to the plate pasteuriser, opened up, its hot plates glowing red and the milk beads between them warm
// orange; "तुरंत": the milk runs straight on; "ठंडा": the cold plates glow blue, the beads turn cool white; "कीटाणु": close on
// the hot section, most green germ dots pop and the few left slow in the cold plates.
import React from "react";
import { AbsoluteFill } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { HomePan, PlatePack } from "../../three/daylight/dairy";
import { camAt, HallWorld, k01 } from "./props";

const Heat: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const boil = m.at("उबालते", 2);
  const hot = m.at("गरम", 40);
  const now = m.at("तुरंत", 62);
  const cold = m.at("ठंडा", 78);
  const germ = m.at("कीटाणु", 105);
  const pose = camAt(f, [
    { at: 0, pos: [-2.99, 2.11, 3.98], look: [-3.6, 1.1, 0.6], fov: 40 },
    { at: hot, pos: [-0.35, 1.6, 3.6], look: [-0.35, 1.25, 0], fov: 42 },
    { at: cold, pos: [0.4, 1.6, 3.6], look: [0.4, 1.25, 0], fov: 42 },
    { at: germ, pos: [-0.45, 1.45, 2.6], look: [-0.45, 1.25, 0], fov: 38 },
  ], 24);
  const cross = k01(f, boil + 14, 6) * (1 - k01(f, hot - 4, 6));
  return (
    <HallWorld f={f} pose={pose} focus={f < hot ? [-3.6, 1.1, 0.6] : [0, 1.25, 0.04]}
      overlay={cross > 0.01 ? (
        <AbsoluteFill style={{ pointerEvents: "none" }}>
          <svg width={1080} height={1920} viewBox="0 0 1080 1920">
            <g opacity={cross} stroke="#e23b2e" strokeWidth={34} strokeLinecap="round">
              <line x1={330} y1={700 + 30 * (1 - cross)} x2={750} y2={1120} />
              <line x1={750} y1={700 + 30 * (1 - cross)} x2={330} y2={1120} />
            </g>
          </svg>
        </AbsoluteFill>
      ) : undefined}>
      <mesh position={[-3.6, 0.42, 0.6]} castShadow><boxGeometry args={[1.2, 0.84, 0.7]} /><meshStandardMaterial color="#8a6a4e" roughness={0.8} /></mesh>
      <HomePan at={[-3.6, 0.84, 0.6]} f={f} boil={k01(f, boil, 16)} s={1.3} />
      <PlatePack f={f} n={8} open={0.35 + 0.3 * k01(f, hot, 14)} hot={k01(f, hot, 10)} cold={k01(f, cold, 10)} run={0.15 + 0.45 * k01(f, hot, 20) + 0.4 * k01(f, now, 30)} kill={0.9 * k01(f, germ, 24)} hit={hot} />
    </HallWorld>
  );
};
export default Heat;
