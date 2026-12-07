// Loop: "Hair dryer or toothbrush: which should we cut open next? Either way, remember this."
// The dark studio stage (wide): a hair dryer glows in on "Hair", a toothbrush on "toothbrush"; "cut": both split open
// on a glowing line; "Either" (medium): they fade as the camera glides to the old motor between them; "remember": its
// armature starts to spin; "this" (close): its brushes throw the first sparks, framed as the first frame.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { BrushedMotor, Camera3D, direct, HairDryer, Label3D, Stage3D, TECH, Toothbrush } from "../../three/index";
import { BACK, OLD_SPIN, k01 } from "./props";
import { HOOK_DIR, HOOK_LOOK } from "./Hook";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const hair = m.at("hair", 2);
  const tooth = m.at("toothbrush", 18);
  const cut = m.at("next", 30);
  const either = m.at("either", 60);
  const remember = m.at("remember", 74);
  const thisW = m.at("this", 86);
  const end = Math.max(m.end, thisW + 12);
  const fade = 1 - k01(f, either, 14);
  const keys = direct({}, [
    { at: 0, move: "push", look: [0.1, 1.0, 0], dir: [0, 0.15, 0.99], from: 11.6, to: 11.0, dur: Math.max(10, either), fov: 40 },
    { at: either, move: "push", look: HOOK_LOOK, dir: HOOK_DIR, to: 4.4, dur: 14 },
    { at: either + 15, move: "push", look: HOOK_LOOK, dir: HOOK_DIR, to: 3.6, dur: Math.max(8, end - either - 15) },
  ]);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={BACK} floor="reflect" bloom={1.1} dof={0} blur={1} shadowBox={7} fog={{ color: "#05070f", near: 12, far: 30 }}>
        <Camera3D keys={keys} seed="v120121-loop" />
        {fade > 0.02 && f >= hair && (
          <group scale={k01(f, hair, 8) * fade}>
            <HairDryer position={[-0.9, 3.4, 0]} rotation-y={0.4} scale={0.8} open={k01(f, cut, 12)} lit={0.3} />
          </group>
        )}
        {fade > 0.02 && f >= tooth && (
          <group scale={k01(f, tooth, 8) * fade}>
            <Toothbrush position={[1.35, 0.05, 0.4]} rotation-z={-0.08} scale={0.85} open={k01(f, cut, 12)} lit={0.3} />
          </group>
        )}
        {fade > 0.5 && <Label3D at={[-0.9, 3.8, 0]} offset={[0, 0.7, 0.2]} text="hair dryer" start={hair + 2} px={56} color={TECH.white} align="center" />}
        {fade > 0.5 && <Label3D at={[1.35, 2.5, 0.4]} offset={[0, 0.5, 0.2]} text="toothbrush" start={tooth + 2} px={56} color={TECH.white} align="center" />}
        <group position={[0, 0.2, 0]} scale={0.8 + 0.2 * k01(f, either, 10)}>
          <BrushedMotor spin={Math.max(0, f - remember) * OLD_SPIN} coils={0.5} current={0.7 * k01(f, remember, 8)} sparks={0.55 * k01(f, thisW - 4, 6)} f={f} see={0.5} hot={0.5 * k01(f, remember, 8)} seed="hook" />
        </group>
      </Stage3D>
    </Freeze>
  );
};
export default Loop;
