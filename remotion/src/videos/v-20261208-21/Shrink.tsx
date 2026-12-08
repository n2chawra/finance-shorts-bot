// Turn: "As it folds, a shrink link pulls the piston back up, so the leg fits the same wheel well as before."
// The same belly (medium): "folds": the leg swings up; "shrink"/"link" (close): the link at the leg's top lights;
// "pulls": it folds; "piston": the piston slides up into the leg; "fits": the wheels tuck into the well; "same": the
// well glows green; "before" (medium): back out to the belly with the gear stowed.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, direct, JET, Label3D, MaxJet, mountY, Stage3D } from "../../three/index";
import { FOG, k01, Over, SKY } from "./props";
import { AIR } from "./Well";

const Shrink: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const folds = m.at("folds", 2);
  const shrink = m.at("shrink", 14);
  const link = m.at("link", 22);
  const pulls = m.at("pulls", 30);
  const piston = m.at("piston", 40);
  const fits = m.at("fits", 60);
  const same = m.at("same", 70);
  const before = m.at("before", 84);
  const s = k01(f, pulls, Math.max(12, piston - pulls + 10));
  const r = 0.3 * k01(f, folds, 16) + 0.7 * k01(f, piston + 6, Math.max(12, fits - piston));
  const keys = direct({}, [
    { at: 0, move: "push", look: [-0.1, AIR + 0.45, 0.45], dir: [0.4, -0.5, 0.77], from: 3.0, to: 2.8, dur: 20, fov: 40 },
    { at: link, move: "push", look: [0.02, AIR + mountY(1) - 0.05, JET.track - 0.1], dir: [0.45, -0.45, 0.77], from: 2.8, to: 1.5, dur: 18 },
    { at: before, move: "pullback", look: [-0.1, AIR + 0.5, 0.3], dir: [0.35, -0.6, 0.72], from: 1.5, to: 3.2, dur: 18 },
  ]);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={SKY} floor={false} bloom={1} dof={0} blur={1} shadowBox={6} fog={{ ...FOG, color: "#3a3550" }} overlay={<Over p={p} />}>
        <Camera3D keys={keys} seed="v0821-shrink" />
        <group position={[0, AIR, 0]}>
          <MaxJet pitch={0.12} extend={1} shrink={s} retract={r} linkLit={k01(f, shrink, 6)} pistonLit={k01(f, piston, 6) * (1 - k01(f, fits, 10))}
            wellLit={k01(f, same, 6)} wellColor={JET.green} f={f} hit={[shrink, pulls, fits, same]} />
        </group>
        <Label3D at={[0.02, AIR + mountY(1) - 0.05, JET.track]} offset={[0.5, 0.4, 0.3]} text="shrink link" start={link} end={fits} px={56} color={JET.amber} />
        <Label3D at={[-0.13, AIR + 0.6, 0.2]} offset={[0.5, -0.5, 0.4]} text="fits" start={same} px={56} color={JET.green} />
      </Stage3D>
    </Freeze>
  );
};
export default Shrink;
