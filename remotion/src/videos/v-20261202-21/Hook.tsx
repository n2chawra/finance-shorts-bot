// Hook: "This ship rolls in the waves. Why don't its boxes slide off?"
// Frame 0: a container ship at night heeling in the swell (wide); "rolls": a bigger roll, the deck stacks edge-lit.
// "why" (medium): the camera rises to a tall stack; "boxes" (close): the top outer box lights amber; "slide": a dashed
// arrow points off the edge; "off": the arrow goes out, the box has not moved.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, ContainerShip, direct, glow, Label3D, NightSky, Ocean, oceanHeight, Stage3D, TECH } from "../../three/index";
import { NIGHT, SHIP, k01, roll, topOuter } from "./props";

export const HOOK_LOOK: [number, number, number] = [1, 1.8, 0];
export const HOOK_DIR: [number, number, number] = [0.75, 0.42, 0.5];

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const waves = m.at("waves", 22);
  const tower = m.at("why", 34);
  const boxes = m.at("rolls", 10);
  const one = m.at("boxes", 60);
  const slide = m.at("slide", 88);
  const off = m.at("off", 96);
  const end = Math.max(m.end, off + 16);
  const amp = 0.05 + 0.06 * k01(f, waves, 14);
  const r = roll(f + 10, amp);
  const heave = oceanHeight(0, 0, f, { amp: 0.25, length: 9, speed: 0.04 }) * 0.4;
  const T = topOuter();
  // the box in world space (the ship rolls about x at the waterline)
  const wy = T.p[1] * Math.cos(r) - T.p[2] * Math.sin(r) + heave, wz = T.p[1] * Math.sin(r) + T.p[2] * Math.cos(r);
  const keys = direct({}, [
    { at: 0, move: "push", look: HOOK_LOOK, dir: HOOK_DIR, from: 15, to: 13.5, dur: Math.max(10, tower), fov: 38 },
    { at: tower, move: "crane", look: [T.p[0], wy - 0.6, wz], base: [T.p[0] + 4, wy - 1.2, wz + 7], from: 0, to: 1.6, dur: Math.max(10, one - tower) },
    { at: one, move: "push", look: [T.p[0], wy, wz], dir: [0.45, 0.35, 0.82], to: 3.4, dur: Math.max(10, end - one) },
  ]);
  const hot = k01(f, one, 6);
  const arrow = slide <= f && f < off + 6 ? k01(f, slide, 6) * (1 - k01(f, off, 6)) : 0;
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={NIGHT} floor={false} bloom={1} dof={0} blur={1} shadowBox={14} fog={{ color: "#04070f", near: 22, far: 70 }}>
        <Camera3D keys={keys} seed="v120221-hook" />
        <NightSky cx={0} f={f} />
        <Ocean frame={f} size={140} segments={160} color="#0c2236" waves={{ amp: 0.25, length: 9, speed: 0.04 }} />
        <group position={[0, heave, 0]} rotation-x={r}>
          <ContainerShip length={24} hot={(b, i) => (i === T.i ? hot : 0)} />
          {/* the edge light on the deck stacks */}
          {f >= boxes && (
            <mesh position={[T.p[0], T.p[1] / 2 + 0.7, 0]} material={glow(TECH.cyan, 0.12 * k01(f, boxes, 8) * (1 - k01(f, one, 10)))}>
              <boxGeometry args={[SHIP.box[0] * 1.1, T.p[1] - 1.2, 3.2]} />
            </mesh>
          )}
          {/* the dashed arrow: where the box would slide */}
          {arrow > 0 && Array.from({ length: 5 }, (_, i) => (
            <mesh key={i} position={[T.p[0], T.p[1] - SHIP.box[1] / 2 - i * 0.12, T.p[2] + 0.35 + i * 0.28]} material={glow(TECH.amber, arrow)}>
              <boxGeometry args={[0.08, 0.05, 0.16]} />
            </mesh>
          ))}
        </group>
        <Label3D at={[T.p[0], wy, wz]} offset={[-0.6, 0.8, 0.2]} text="one box" start={one + 2} end={end + 10} px={60} color={TECH.amber} align="center" />
      </Stage3D>
    </Freeze>
  );
};
export default Hook;
