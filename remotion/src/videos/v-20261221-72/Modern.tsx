// Modern: "आज का स्टील बनाते वक़्त ये फ़ॉस्फ़ोरस निकाल फेंका जाता है।"
// Two whole slices on the bench, the pillar model behind the left one: "आज": a modern steel slice slides in on the
// right; "स्टील": its few big specks light; "फ़ॉस्फ़ोरस": they shake; "निकाल": they are flung out on arcs with trails and
// fly off, leaving it plain grey, while the pillar's slice keeps all of its own glowing.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { CutFrom, IronSlice } from "../../three/daylight/pillar";
import { Punch } from "../../three/daylight/howrah";
import { Bench, Cam, camAt, k01 } from "./props";

const W = 0.95, D = 0.8, H = 1.4, GAP = 0.3;
const XL = -(W + GAP) / 2, XR = (W + GAP) / 2;

const Modern: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const aaj = m.at("आज", 2);
  const steel = m.at("स्टील", 20);
  const phos = m.at("फ़ॉस्फ़ोरस", 50);
  const nikal = m.at("निकाल", 75);
  const slide = k01(f, aaj - 6, 18);
  const fling = k01(f, nikal - 2, 34);
  const xr = XR + 2.2 * (1 - slide);
  const pose = camAt(f, [
    { at: 0, pos: [0.1, 1.85, 5.6], look: [0, 1.25, 0], fov: 40 },
    { at: phos - 10, pos: [0.2, 1.8, 5.2], look: [0.12, 1.3, 0], fov: 40 },
  ], 40);
  return (
    <Bench f={f} look={pose.look}>
      <Cam pose={pose} />
      <CutFrom kind="pillar" at={[XL, 1.25, -1.2]} s={0.3} to={[[XL - W / 2, H, -D / 2], [XL + W / 2, H, -D / 2]]} k={1} t={f} />
      <IronSlice at={[XL, 0, 0]} w={W} h={H} d={D} specks={30} speck={1.7} lit={1} t={f} seed="pillar" slag={22} />
      <Punch f={f} hit={nikal} at={[xr, 0.7, 0]} amt={0.06}>
        <IronSlice at={[xr, 0, 0]} w={W} h={H} d={D} specks={0} t={f} seed="modern" slag={0} />
      </Punch>
      {fling < 0.99 && Array.from({ length: 7 }, (_, i) => {
        const lit = k01(f, steel, 10);
        const shake = k01(f, phos, 6) * (1 - fling) * Math.sin(f * 2.1 + i * 1.3) * 0.025;
        const x0 = xr + shake + ((i * 0.37) % 1 - 0.5) * (W - 0.25);
        const y0 = 0.25 + ((i * 0.53) % 1) * (H - 0.5);
        const dir = i % 2 ? 1 : 0.35;
        const arc = (u: number): [number, number, number] => [x0 + dir * 0.55 * u, y0 + 1.5 * u - 0.5 * u * u, D / 2 + 0.02 + 0.5 * u];
        const sc = 0.06 * (0.6 + 0.4 * lit) * (1 - 0.4 * fling);
        return (
          <group key={i}>
            <mesh position={arc(fling)} scale={sc} material={undefined}><sphereGeometry args={[1, 12, 10]} /><meshBasicMaterial color="#6dff7a" toneMapped={false} /></mesh>
            <mesh position={arc(fling)} scale={sc * 2.3}><sphereGeometry args={[1, 10, 8]} /><meshBasicMaterial color="#7dff8a" toneMapped={false} transparent opacity={0.22 * lit} depthWrite={false} /></mesh>
            {fling > 0.02 && [0.15, 0.3, 0.45, 0.6].map((d, j) => <mesh key={j} position={arc(Math.max(0, fling - d * 0.25))} scale={sc * (0.8 - j * 0.2)}><sphereGeometry args={[1, 8, 6]} /><meshBasicMaterial color="#7dff8a" toneMapped={false} transparent opacity={0.5 - j * 0.11} depthWrite={false} /></mesh>)}
          </group>
        );
      })}
    </Bench>
  );
};
export default Modern;
