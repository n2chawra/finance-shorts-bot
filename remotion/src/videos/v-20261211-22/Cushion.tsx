// Cushion: "That air pushes up, and the whole craft rises on a cushion."
// Animator (2026-12-11): the whole x-rayed craft side-on from a little above (wide on "cutSide"), sitting low.
// "That": the cushion of dots under the hull glows; "pushes" (close on "skirtNear", the front half of the craft in
// frame): pressure arrows press up on the hull's underside; "whole": it shudders; "rises" (wide on "cutSide"): it
// rises, the gap opening, with a small overshoot and settle; "cushion": spray rings out as it settles high.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, CushionAir, Focus, glow, HOVER, hullY, Stage3D } from "../../three/index";
import { camKeys, Craft, k01, OpenSea, SKY, RecTag } from "./props";

const Cushion: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const trapped = m.at("that", 1);
  const pushes = m.at("pushes", 10);
  const whole = m.at("whole", 22);
  const rises = m.at("rises", 32);
  const cushion = m.at("cushion", 44);
  const lift = 0.15 + 0.85 * k01(f, rises, 16);
  const over = 0.06 * k01(f, rises + 8, 8) * (1 - k01(f, rises + 16, 14));
  const shake = f >= whole && f < rises ? 0.015 * Math.sin(f * 2.3) : 0;
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={SKY} floor={false} bloom={0.7} dof={0.5} blur={1} light={0.9} threshold={0.92} overlay={<RecTag />}>
        <Camera3D keys={camKeys(p, m.at)} seed="v1122-cush" />
        <Focus at={f >= pushes && f < rises ? [0.9, 0.3, HOVER.W / 2] : [0, 0.4, 0]} range={5} />
        <directionalLight position={[5, 9, 6]} intensity={1.4} color="#fff6e6" />
        <OpenSea f={f} travel={0.01 * f} />
        <Craft f={f} hit={[pushes, rises]} pos={[0, shake + over, 0]} lift={lift} see={0.5} fan={f * 1.1} props={f * 0.2} spray={0.3 + 0.7 * k01(f, cushion, 8)} air={1} />
        <CushionAir k={k01(f, trapped, 10)} t={f} lift={lift} escape={0.15} seed="cu" />
        {f >= pushes && [-1.6, -0.8, 0, 0.8, 1.6].map((x, i) => {
          const k = k01(f, pushes + i * 2, 8);
          const y = hullY(lift) * 0.35 + 0.1 * Math.sin((f - pushes) / 5 + i);
          return (
            <group key={x} position={[x, y, HOVER.W / 2 + 0.05]} scale={[k, k, k]}>
              <mesh position={[0, 0.1, 0]} material={glow("#ffb23e", 0.95)}><coneGeometry args={[0.08, 0.16, 12]} /></mesh>
              <mesh position={[0, -0.04, 0]} material={glow("#ffb23e", 0.95)}><cylinderGeometry args={[0.025, 0.025, 0.14, 8]} /></mesh>
            </group>
          );
        })}
      </Stage3D>
    </Freeze>
  );
};
export default Cushion;
