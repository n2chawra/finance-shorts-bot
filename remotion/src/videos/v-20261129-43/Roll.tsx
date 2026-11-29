// Roll: "Then it rolled over."
// Just outside the harbour, seen from the sea: silence, the ferry leans hard to one side ("Then"); it goes over onto its
// side with spray and a sub-boom ("rolled"); it settles on its side in the shallow water, its lights flickering ("over").
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, direct, Focus, glow } from "../../three/index";
import { Ferry, Harbour, Sea, Shot3D } from "./World";

export const capsized = (k: number) => ({ roll: -1.45 * k, y: -0.42 * k });

const Roll: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const then = m.at("then", 2), rolled = m.at("rolled", 14), over = m.at("over", 24);
  const k = 0.15 * m.lerp([then, rolled], [0, 1]) + 0.85 * m.lerp([rolled, over + 6], [0, 1]);
  const c = capsized(k);
  const spray = m.lerp([rolled, rolled + 20], [0, 1]);
  const keys = direct({}, [
    { at: 0, move: "push", look: [0, 0.4, 0], dir: [0.35, 0.18, 1], from: 15, to: 14, dur: Math.max(8, rolled), fov: 40 },
    { at: rolled, move: "pullback", look: [0, 0.2, 0], dir: [0.4, 0.3, 1], from: 15, to: 18, dur: Math.max(10, m.end - rolled) },
  ]);
  return (
    <Shot3D f={f}>
      <Camera3D keys={keys} seed="hfe-roll" drift={0.012} />
      <Focus at={[0, 0.3, 0]} range={5} />
      <Sea f={f} />
      <group position={[-14, 0, -6]}><Harbour f={f} /></group>
      <group position={[0, c.y, 0]} rotation-x={c.roll}>
        <Ferry f={f} bowLight={0.6 * (Math.sin(f * 0.9) > -0.2 ? 1 : 0.2)} />
      </group>
      {spray > 0 && spray < 1 ? Array.from({ length: 40 }, (_, i) => {
        const a = (i / 40) * Math.PI * 2, r = 0.6 + 2.5 * spray * (0.5 + 0.5 * Math.sin(i * 1.7));
        return (
          <mesh key={i} position={[(i / 40 - 0.5) * 7, 0.2 + 1.6 * spray * Math.abs(Math.sin(a * 3)) - 1.4 * spray * spray, 0.8 + r * 0.4]} material={glow("#eaf4ff", 0.7 * (1 - spray))}>
            <sphereGeometry args={[0.08, 6, 6]} />
          </mesh>
        );
      }) : null}
    </Shot3D>
  );
};
export default Roll;
