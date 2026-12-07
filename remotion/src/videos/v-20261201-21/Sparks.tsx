// Sparks: "Every turn, that rubbing wears the brushes down and throws off sparks. So how do you feed spinning coils
// with no brushes?" Extreme close on one brush on the copper ring. "Every": the segments whip past; "rubbing": the
// brush's face glows hot; "wears" (close): the brush shrinks in its holder; "down": a worn-down label; "sparks"
// (medium): a shower of sparks; "feed": the ring keeps spinning as the camera pulls back over the motor.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { BRUSHED, BrushedMotor, Camera3D, direct, Label3D, Stage3D, TECH } from "../../three/index";
import { BACK, Bench, k01 } from "./props";

const Sparks: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const every = m.at("that", 2);
  const rubbing = m.at("rubbing", 14);
  const wears = m.at("wears", 26);
  const down = m.at("down", 40);
  const sparks = m.at("sparks", 54);
  const feed = m.at("feed", 80);
  const end = Math.max(m.end, feed + 30);
  const c = BRUSHED.commX;
  const keys = direct({}, [
    { at: 0, move: "push", look: [c, BRUSHED.commR + 0.15, 0], dir: [-0.2, 0.15, 0.97], from: 1.9, to: 1.6, dur: Math.max(8, wears), fov: 40 },
    { at: wears, move: "pullback", look: [c, 0.35, 0], dir: [-0.25, 0.2, 0.95], to: 2.4, dur: Math.max(10, sparks - wears) },
    { at: sparks, move: "pullback", look: [c + 0.4, 0.2, 0], dir: [-0.3, 0.3, 0.9], to: 3.8, dur: Math.max(10, feed - sparks) },
    { at: feed, move: "pullback", look: [-0.4, 0, 0], dir: [-0.15, 0.35, 0.92], to: 5.6, dur: Math.max(12, end - feed) },
  ]);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={BACK} floor={false} bloom={1.2} dof={0} blur={1} shadowBox={5} fog={{ color: "#05070f", near: 8, far: 24 }}>
        <Camera3D keys={keys} seed="v120121-sparks" />
        <Bench />
        <BrushedMotor spin={f * (0.2 + 0.1 * k01(f, every, 6))} coils={0.5} current={0.4 + 0.5 * k01(f, rubbing, 8)} wear={k01(f, wears, Math.max(14, down - wears + 8))}
          sparks={0.15 + 0.85 * k01(f, sparks, 4)} hot={k01(f, rubbing, 8)} f={f} see={0.3} seed="sparks" />
        <Label3D at={[c, BRUSHED.commR + 0.3, 0.1]} offset={[0.6, 0.35, 0.3]} text="worn down" start={down} end={feed + 6} px={56} color={TECH.amber} align="left" />
        <Label3D at={[c, -BRUSHED.commR - 0.1, 0.1]} offset={[0.6, -0.45, 0.3]} text="sparks" start={sparks + 2} end={feed + 6} px={56} color={TECH.white} align="left" />
      </Stage3D>
    </Freeze>
  );
};
export default Sparks;
