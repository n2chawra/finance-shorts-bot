// Arm: "Its arm, hidden in the grip, swings up behind the trigger, and your finger hits it."
// Close on the right grip (the hook's push continues). "arm": the shell turns see-through, the arm lights; "hidden":
// the unit whole; "swings": the arm swings up; "behind": it parks at the tail; "hits": the squeeze stops on it.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, DualSensePad, Focus, Label3D, Stage3D, TECH } from "../../three/index";
import { camKeys, k01, padUnit, PAD_Y } from "./props";

const Arm: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const arm = m.at("arm", 3);
  const swings = m.at("swings", 30);
  const behind = m.at("behind", 42);
  const grip = m.at("grip", 18);
  const fing = m.at("finger", 62);
  const hits = m.at("hits", 70);
  const block = 0.05 + 0.9 * k01(f, swings, Math.max(8, behind - swings + 6));
  const pull = 0.1 + 0.95 * k01(f, fing, Math.max(6, hits - fing));
  return (
    <Freeze frame={f}>
      <Stage3D backdrop="void" floor="reflect" bloom={1} dof={1} blur={1}>
        <Camera3D keys={camKeys(p, m.at)} seed="v1021-arm" />
        <Focus at={padUnit("arm", block)} range={1.5} />
        <DualSensePad position={[0, PAD_Y, 0]} f={f} hit={[hits]} ghost={0.85 + 0.15 * k01(f, arm, 10)} rPull={pull} rMotorLit={f >= grip ? 0.4 : 0} rBlock={block} rFinger rArmLit={f >= arm ? 0.7 : 0} rContact={f >= hits ? 0.8 : 0} />
        <Label3D at={padUnit("arm", block)} offset={[0.2, -0.45, 0.3]} text="arm" start={arm + 6} px={60} color={TECH.amber} />
        <Label3D at={padUnit("tail", block)} offset={[0, -0.45, -0.3]} text="trigger" start={behind} px={56} color={TECH.cyan} />
      </Stage3D>
    </Freeze>
  );
};
export default Arm;
