// Weight: "Heavy boxes ride at the bottom, so the stack never gets top-heavy." A deck stack beside the cargo office's
// loading-plan screen (medium). "heavy": dark red heavy boxes swing down to the base; "boxes": each shows a weight bar;
// "ride": pale light boxes settle on top; "bottom" (close): the heavy base; "stack": a glowing balance point sinks low;
// "never": the stack rocks and the point stays low; "top-heavy" (medium): the whole stack, steady.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Block, BOX, Camera3D, direct, glow, Label3D, mat, Stage3D, TECH } from "../../three/index";
import { NIGHT, Stack, k01 } from "./props";

const TIER = BOX.h + 0.015;
const N = 6;
const HEAVY = ["#5a1414", "#6b1a1a", "#7a2222"];
const LIGHT = ["#e9d9b0", "#f1e4c4", "#f6edd6"];
const weightOf = (t: number) => 1 - t / (N - 1);

const Weight: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const boxes = m.at("boxes", 12);
  const ride = m.at("ride", 20);
  const bottom = m.at("bottom", 30);
  const stack = m.at("stack", 40);
  const never = m.at("never", 50);
  const top = m.at("top-heavy", 64);
  const end = Math.max(m.end, top + 16);
  const drop = (t: number) => (t < 3 ? 5 * (1 - k01(f, t * 3, 9)) : 6 * (1 - k01(f, ride + (t - 3) * 3, 9)));
  const rock = f >= never ? 0.05 * Math.sin((f - never) / 5) : 0;
  const cog = 1.2 * TIER + (2.6 * TIER) * (1 - k01(f, stack, 12));
  const keys = direct({}, [
    { at: 0, move: "push", look: [0, 3, 0], dir: [0.45, 0.15, 0.88], from: 11, to: 10, dur: Math.max(10, bottom), fov: 40 },
    { at: bottom, move: "push", look: [0, 1.2, 0], dir: [0.45, 0.1, 0.89], to: 5.2, dur: Math.max(10, top - bottom) },
    { at: top, move: "pullback", look: [0, 3, 0], dir: [0.5, 0.2, 0.84], to: 11.5, dur: Math.max(10, end - top) },
  ]);
  const bars = k01(f, boxes, 8);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={NIGHT} floor="reflect" bloom={1} dof={0} blur={1} shadowBox={7} fog={{ color: "#04070f", near: 12, far: 32 }}>
        <Camera3D keys={keys} seed="v120221-weight" />
        <Block size={[7, 0.25, 4]} preset="clay" color="#2f5d7c" position={[0, -0.13, 0]} />
        {/* the loading-plan screen behind: one cell per box, tinted like the box */}
        <group position={[-4.2, 3.2, -2.2]} rotation-y={0.5}>
          <mesh material={mat("blackPlastic", "#0b0e16")}><boxGeometry args={[2.6, 4.6, 0.1]} /></mesh>
          {Array.from({ length: N }, (_, t) => (
            <mesh key={t} position={[0, -1.9 + t * 0.72, 0.06]} material={glow(t < 3 ? "#d84a3a" : "#f1e4c4", 0.35 + 0.6 * (f > (t < 3 ? t * 3 + 8 : ride + (t - 3) * 3 + 8) ? 1 : 0))}>
              <boxGeometry args={[1.9, 0.5, 0.02]} />
            </mesh>
          ))}
        </group>
        <group rotation-x={rock}>
          <Stack n={N} rows={1} drop={drop} tint={(t) => (t < 3 ? HEAVY[t] : LIGHT[t - 3])} />
          {/* the weight bars on the boxes' sides */}
          {Array.from({ length: N }, (_, t) => (
            <mesh key={t} position={[-BOX.l / 2 + 0.25 + (BOX.l * 0.8 * weightOf(t) * bars) / 2, t * TIER + BOX.h / 2 + drop(t), BOX.w / 2 + 0.02]} material={glow(TECH.amber, 0.9)}>
              <boxGeometry args={[Math.max(0.02, BOX.l * 0.8 * (0.12 + 0.88 * weightOf(t)) * bars), 0.14, 0.01]} />
            </mesh>
          ))}
          {/* the balance point */}
          {f >= stack - 2 && (
            <group position={[0, cog, BOX.w / 2 + 0.1]}>
              <mesh material={glow(TECH.cyan, 1)}><sphereGeometry args={[0.16, 20, 14]} /></mesh>
              <mesh material={glow(TECH.cyan, 0.6)}><torusGeometry args={[0.32, 0.02, 8, 40]} /></mesh>
            </group>
          )}
        </group>
        <Label3D at={[BOX.l / 2, 0.5 * TIER, BOX.w / 2]} offset={[0.5, -0.5, 0.5]} text="heavy" start={bottom} end={end + 10} px={60} color="#ff8a7a" align="center" />
        <Label3D at={[BOX.l / 2, 4.6 * TIER, BOX.w / 2]} offset={[0.5, 0.6, 0.5]} text="light" start={ride + 6} end={bottom} px={60} color={TECH.white} align="center" />
        <Label3D at={[0, cog, BOX.w / 2 + 0.1]} offset={[-1.1, 0.9, 0.4]} text="balance point" start={stack + 4} end={end + 10} px={56} color={TECH.cyan} align="center" />
      </Stage3D>
    </Freeze>
  );
};
export default Weight;
